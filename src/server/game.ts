import { FieldValue } from "firebase-admin/firestore";
import type { DecodedIdToken } from "firebase-admin/auth";
import { db, now, today, offset, challenge, ApiError } from "./db";
import {
  calculateRarity,
  computePercentile,
  distribution,
  share,
  type Counts,
} from "../domain/rarity-scoring";
import type {
  DailyChallenge,
  DailySession,
  UserProfile,
  FootballQuestion,
  PenaltyShotResult,
  PostMatchSummary,
} from "../domain/types";
import { FIFA_COUNTRY_MAP } from "../data/countries-fifa-211";
type Stored = DailySession & { keys: string[]; mergedIntoUid?: string };
type Round = DailySession["currentRound"];
const profile = (uid: string) => db.doc("users/" + uid);
const session = (day: string, uid: string) =>
  db.doc("daily_sessions/" + day + "_" + uid);
function visible(s: Stored): DailySession {
  const { keys, mergedIntoUid, ...rest } = s;
  if (mergedIntoUid) throw new ApiError(409, "SESSION_MERGED");
  return {
    ...rest,
    shots: s.shots.map((a) => ({
      ...a,
      rarity: { ...a.rarity, rarestAvailableCodes: [] },
    })),
  };
}
let cache:
  | { daily: DailyChallenge; questions: FootballQuestion[]; expires: number }
  | undefined;
async function edition(day: string) {
  if (cache?.daily.dateKey === day && Date.now() < cache.expires) return cache;
  const daily = (await challenge(day).get()).data() as DailyChallenge;
  if (!daily?.publishedAtUtc)
    throw new ApiError(404, "CHALLENGE_NOT_PUBLISHED");
  const questions = (
    await db.getAll(...daily.questionIds.map((id) => db.doc("questions/" + id)))
  ).map((s) => s.data() as FootballQuestion);
  if (questions.length !== 5 || questions.some((q) => q?.status !== "APPROVED"))
    throw new ApiError(503, "INVALID_EDITION");
  return (cache = { daily, questions, expires: Date.now() + 300000 });
}
function account(token: DecodedIdToken, prior?: UserProfile): UserProfile {
  return {
    currentDailyStreak: 0,
    bestDailyStreak: 0,
    gamesCompleted: 0,
    bestScore: 0,
    cumulativeScore: 0,
    lastCompletedDateKey: null,
    createdAtUtc: now(),
    ...prior,
    uid: token.uid,
    isAnonymous:
      prior?.isAnonymous !== false &&
      token.firebase.sign_in_provider === "anonymous",
    displayName: token.name ?? null,
    updatedAtUtc: now(),
  };
}
function finish(user: UserProfile, s: DailySession) {
  if (user.lastCompletedDateKey === s.dateKey) return user;
  const streak =
    user.lastCompletedDateKey === offset(s.dateKey, -1)
      ? user.currentDailyStreak + 1
      : 1;
  return {
    ...user,
    currentDailyStreak: streak,
    bestDailyStreak: Math.max(user.bestDailyStreak, streak),
    gamesCompleted: user.gamesCompleted + 1,
    lastCompletedDateKey: s.dateKey,
    cumulativeScore: user.cumulativeScore + s.totalScore,
    bestScore: Math.max(user.bestScore, s.totalScore),
    updatedAtUtc: now(),
  };
}
export async function start(token: DecodedIdToken) {
  const dateKey = today(),
    uid = token.uid;
  const { daily, questions } = await edition(dateKey);
  const { editionNumber } = daily;
  const challenge = {
    dateKey,
    editionNumber,
    serverNowUtc: now(),
    nextChallengeAtUtc: new Date(offset(dateKey, 1)).toISOString(),
    questions: questions.map(
      (
        { id, difficulty, category, prompt, editorialRules, validAnswers },
        i,
      ) => ({
        id,
        difficulty,
        category,
        prompt,
        editorialRules,
        roundIndex: i + 1,
        validCountHint: validAnswers.length,
      }),
    ),
  };
  return db.runTransaction(async (tx) => {
    const [u, d] = await tx.getAll(profile(uid), session(dateKey, uid));
    const user = account(token, u.data() as UserProfile);
    const s: Stored = d.exists
      ? { ...(d.data() as Stored), isAnonymous: user.isAnonymous }
      : {
          sessionId: d.id,
          dateKey,
          editionNumber,
          uid,
          isAnonymous: user.isAnonymous,
          currentRound: 1,
          shots: [],
          lockedCountries: [],
          keys: [],
          startedAtUtc: now(),
          totalScore: 0,
          status: "IN_PROGRESS",
          completedAtUtc: null,
        };
    if (!d.exists || d.get("isAnonymous") !== user.isAnonymous)
      tx.set(d.ref, s);
    if (!u.exists || u.get("isAnonymous") !== user.isAnonymous)
      tx.set(u.ref, user);
    return { challenge, user, session: visible(s) };
  });
}
function shard(uid: string) {
  let h = 2166136261;
  for (const c of uid) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 10;
}
function counter(day: string, round: number, id: number) {
  return db.doc(
    "daily_stats/" +
      day +
      "/" +
      (round ? "round_shards/" + round + "_" : "score_shards/") +
      id,
  );
}
async function counts(day: string, round: number) {
  const docs = await db.getAll(
    ...Array.from({ length: 10 }, (_, i) => counter(day, round, i)),
  );
  const result: Counts = {};
  for (const doc of docs) {
    const map: Counts =
      doc.data()?.[round ? "picksByCountry" : "scoreBuckets"] ?? {};
    for (const [k, n] of Object.entries(map)) result[k] = (result[k] || 0) + n;
  }
  return result;
}
async function submitShot(
  uid: string,
  {
    dateKey: day,
    roundIndex: i,
    countryCode: code,
    idempotencyKey: key,
  }: {
    dateKey: string;
    roundIndex: number;
    countryCode: string;
    idempotencyKey: string;
  },
) {
  const country = FIFA_COUNTRY_MAP.get(code);
  if (!country) throw new ApiError(400, "INVALID_COUNTRY_CODE");
  if (day !== today()) throw new ApiError(409, "DAY_EXPIRED");
  const [{ questions }, votes] = await Promise.all([
    edition(day),
    counts(day, i),
  ]);
  const q = questions[i - 1],
    shardId = shard(uid);
  const inc = FieldValue.increment(1);
  return db.runTransaction(async (tx) => {
    const [doc, u] = await tx.getAll(session(day, uid), profile(uid));
    const s = doc.data() as Stored;
    if (!s) throw new ApiError(404, "SESSION_NOT_FOUND");
    if (day !== today()) throw new ApiError(409, "DAY_EXPIRED");
    const safe = visible(s);
    if (s.keys[i - 1] === key && s.shots[i - 1]?.countryCode === code)
      return { shot: safe.shots[i - 1], session: safe };
    if (s.shots.length !== i - 1) throw new ApiError(409, "ROUND_MISMATCH");
    if (s.lockedCountries.includes(code))
      throw new ApiError(409, "COUNTRY_LOCKED");
    const rarity = calculateRarity(q, votes, s.lockedCountries, code);
    const pointsAwarded = rarity.pointsAwarded;
    const miss = (l: "es" | "en") =>
      q.missExplanationTemplate[l]
        .replaceAll("{country}", country.name[l])
        .replaceAll("{cutoff}", q.editorialRules.cutoffDate);
    const shot: PenaltyShotResult = {
      roundIndex: i as Round,
      countryCode: code,
      questionId: q.id,
      shotAtUtc: now(),
      rarity,
      pointsAwarded,
      outcome:
        pointsAwarded >= 15
          ? "GOAL_RARE"
          : pointsAwarded
            ? "GOAL_COMMON"
            : "SAVED_MISS",
      feedbackText: q.validAnswers.find((a) => a.countryCode === code)
        ?.justification ?? { es: miss("es"), en: miss("en") },
    };
    const totalScore = s.totalScore + pointsAwarded;
    const next: Stored = {
      ...s,
      totalScore,
      shots: [...s.shots, shot],
      keys: [...s.keys, key],
      lockedCountries: [...s.lockedCountries, code],
      currentRound: Math.min(i + 1, 5) as Round,
      status: i === 5 ? "COMPLETED" : "IN_PROGRESS",
      completedAtUtc: i === 5 ? now() : null,
    };
    tx.set(doc.ref, next);
    tx.set(
      counter(day, i, shardId),
      {
        roundIndex: i,
        shardId,
        totalShots: inc,
        ...(pointsAwarded
          ? { validShots: inc, picksByCountry: { [code]: inc } }
          : {}),
      },
      { merge: true },
    );
    if (i === 5) {
      tx.set(
        counter(day, 0, shardId),
        { shardId, totalCompleted: inc, scoreBuckets: { [totalScore]: inc } },
        { merge: true },
      );
      tx.set(u.ref, finish(u.data() as UserProfile, next));
    }
    const updated = visible(next);
    return { shot: updated.shots[i - 1], session: updated };
  });
}
export async function summary(
  uid: string,
  day: string,
): Promise<{ summary: PostMatchSummary }> {
  const [d, u] = await db.getAll(session(day, uid), profile(uid));
  if (!d.exists) throw new ApiError(404, "SESSION_NOT_FOUND");
  const s = d.data() as Stored;
  visible(s);
  if (s.status !== "COMPLETED") throw new ApiError(403, "SESSION_INCOMPLETE");
  const { currentDailyStreak, bestDailyStreak, lastCompletedDateKey } =
    u.data()!;
  const { questions } = await edition(day);
  const [scores, ...votes] = await Promise.all(
    [0, 1, 2, 3, 4, 5].map((i) => counts(day, i)),
  );
  const { percentile, totalCompleted } = computePercentile(
    s.totalScore,
    scores,
  );
  const avg = Math.round(
    s.shots.reduce((n, a) => n + a.rarity.rarityPercentage, 0) / 5,
  );
  const roundReveals = s.shots.map((playerShot, i) => {
    const list = distribution(questions[i], votes[i]).map(
      ({ countryCode, justification, pickSharePercentage }) => ({
        countryCode,
        justification,
        pickSharePercentage,
      }),
    );
    return {
      playerShot,
      questionId: playerShot.questionId,
      roundIndex: playerShot.roundIndex,
      topRareGems: list.slice(0, 3),
      mostObviousAnswer: list.at(-1)!,
    };
  });
  return {
    summary: {
      session: { ...visible(s), shots: s.shots },
      maxPossibleScore: 100,
      averageRarityPercentage: avg,
      percentile,
      totalCompletedPlayersToday: totalCompleted,
      streak: { currentDailyStreak, bestDailyStreak, lastCompletedDateKey },
      roundReveals,
      shareText: {
        es: share(s, avg, currentDailyStreak, "es"),
        en: share(s, avg, currentDailyStreak, "en"),
      },
    },
  };
}
export async function merge(
  token: DecodedIdToken,
  guest: DecodedIdToken,
  day: string,
) {
  if (token.uid === guest.uid) throw new ApiError(409, "SAME_UID");
  if (
    token.firebase.sign_in_provider !== "google.com" ||
    guest.firebase.sign_in_provider !== "anonymous"
  )
    throw new ApiError(400, "INVALID_MERGE_TOKENS");
  if (day !== today()) throw new ApiError(409, "DAY_EXPIRED");
  return db.runTransaction(async (tx) => {
    const [from, to, u] = await tx.getAll(
      session(day, guest.uid),
      session(day, token.uid),
      profile(token.uid),
    );
    const source = from.data() as Stored;
    if (!source?.isAnonymous || source.mergedIntoUid)
      throw new ApiError(409, "SESSION_MERGED");
    let user = account(token, u.data() as UserProfile);
    const keep = !!to.data()?.shots.length;
    const s: Stored = keep
      ? (to.data() as Stored)
      : { ...source, sessionId: to.id, uid: token.uid, isAnonymous: false };
    if (!keep) {
      tx.set(to.ref, s);
      if (s.status === "COMPLETED") user = finish(user, s);
    }
    tx.set(u.ref, user);
    tx.update(from.ref, { mergedIntoUid: token.uid });
    return {
      mergeResolution: keep
        ? "KEPT_EXISTING_OFFICIAL_ATTEMPT"
        : "MIGRATED_TO_GOOGLE",
      user,
      session: visible(s),
    };
  });
}
// Serialize retries within one instance. Firestore transactions still arbitrate between instances.
const queued = new Map<string, Promise<void>>();
export async function shoot(
  uid: string,
  body: Parameters<typeof submitShot>[1],
) {
  const previous = queued.get(uid);
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  queued.set(uid, current);
  try {
    await previous;
    return await submitShot(uid, body);
  } finally {
    release();
    if (queued.get(uid) === current) queued.delete(uid);
  }
}
