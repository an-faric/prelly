import type {
  FootballQuestion,
  DailySession,
  RarityCalculation,
  Locale,
} from "./types";
export type Counts = Record<string, number>;
export function distribution(q: FootballQuestion, counts: Counts) {
  const sum = q.validAnswers.reduce((s, a) => s + a.editorialWeight, 0);
  const n = q.validAnswers.reduce(
    (s, a) => s + (counts[a.countryCode] || 0),
    0,
  );
  return q.validAnswers
    .map(({ countryCode, justification, editorialWeight }) => {
      const p =
        ((counts[countryCode] || 0) + (30 * editorialWeight) / sum) / (30 + n);
      return {
        countryCode,
        justification,
        p,
        n,
        pickSharePercentage: Math.round(1000 * p) / 10,
      };
    })
    .sort((a, b) => a.p - b.p);
}
export function calculateRarity(
  q: FootballQuestion,
  counts: Counts,
  locked: readonly string[],
  code: string,
): RarityCalculation {
  const pool = distribution(q, counts).filter(
    (a) => !locked.includes(a.countryCode),
  );
  const pick = pool.find((a) => a.countryCode === code),
    min = pool[0].p,
    max = pool.at(-1)!.p;
  const r = !pick
    ? 0
    : min === max
      ? 1
      : Math.log(max / pick.p) / Math.log(max / min);
  return {
    isCorrect: !!pick,
    pointsAwarded: pick ? Math.round(6 + 14 * r) : 0,
    normalizedRarity: +r.toFixed(4),
    rarityPercentage: Math.round(r * 100),
    smoothedPickShare: pick?.p ?? 0,
    pickSharePercentage: pick?.pickSharePercentage ?? 0,
    empiricalValidShotsBefore: pool[0].n,
    empiricalCountryPicksBefore: counts[code] || 0,
    rarestAvailableCodes: pool
      .filter((a) => a.p === min)
      .map((a) => a.countryCode),
  };
}
export function computePercentile(score: number, buckets: Counts) {
  let totalCompleted = 0,
    below = 0;
  for (const [k, n] of Object.entries(buckets)) {
    totalCompleted += n;
    below += +k < score ? n : +k === score ? n / 2 : 0;
  }
  return {
    totalCompleted,
    percentile:
      totalCompleted <= 1
        ? score >= 75
          ? 99
          : 50
        : Math.min(99, Math.max(1, Math.round((100 * below) / totalCompleted))),
  };
}
export const pad = (n: number, width = 2) => String(n).padStart(width, "0");
export function share(s: DailySession, r: number, streak: number, l: Locale) {
  const es = l === "es";
  return [
    "211 · ONCE METROS #" + pad(s.editionNumber, 3) + " (" + s.dateKey + ")",
    (es ? "PUNTOS" : "SCORE") +
      ": " +
      s.totalScore +
      "/100 · " +
      (es ? "RAREZA" : "RARITY") +
      ": " +
      r +
      "% · " +
      (es ? "RACHA" : "STREAK") +
      ": " +
      streak,
    ...s.shots.map(
      (a) =>
        "PEN " +
        pad(a.roundIndex) +
        ": " +
        { GOAL_COMMON: "⚽", SAVED_MISS: "🧤", GOAL_RARE: "🎯" }[a.outcome] +
        " " +
        a.pointsAwarded +
        "/20",
    ),
  ].join("\n");
}
