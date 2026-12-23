"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleHelp, Copy, Clock3, X } from "lucide-react";
import { api, connect, google, type Settings } from "./api";
import { Scene } from "./Scene";
import { Picker } from "./Picker";
import type {
  DailySession,
  Locale,
  PenaltyShotResult,
  PostMatchSummary,
  PublicDailyChallenge,
  UserProfile,
} from "../domain/types";
import { pad } from "../domain/rarity-scoring";
import { FIFA_COUNTRY_MAP as countries } from "../data/countries-fifa-211";
type Match = {
  challenge: PublicDailyChallenge;
  session: DailySession;
  user: UserProfile;
};
const icons = { SAVED_MISS: "🧤", GOAL_COMMON: "⚽", GOAL_RARE: "🎯" };
function Report({
  report: r,
  locale: l,
  challenge,
}: {
  report: PostMatchSummary;
  locale: Locale;
  challenge: PublicDailyChallenge;
}) {
  const es = l === "es";
  const [time, setTime] = useState("");
  useEffect(() => {
    const end = Date.parse(challenge.nextChallengeAtUtc);
    function tick() {
      const left = end - Date.now();
      if (left <= 0) {
        setTime("00:00:00");
        return;
      }
      setTime(new Date(left).toISOString().slice(11, 19));
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [challenge]);
  return (
    <section className="card report">
      <div className="tags">
        <b>{es ? "Acta del partido" : "Match report"}</b>
        <span>#{pad(challenge.editionNumber, 3)}</span>
      </div>
      <h1>
        {pad(r.session.totalScore, 3)}
        <small>/100</small>
      </h1>
      <div className="stats">
        <b>TOP {100 - r.percentile}%</b>
        <b>
          {es ? "Rareza" : "Rarity"} {r.averageRarityPercentage}%
        </b>
        <b>
          🔥 {r.streak.currentDailyStreak} {es ? "días" : "days"}
        </b>
      </div>
      <p className="clock">
        <Clock3 size={18} />
        {es ? "Próxima tanda" : "Next shootout"} <strong>{time}</strong> · 00:00
        UTC
      </p>
      {r.roundReveals.map(
        ({ playerShot: a, roundIndex: i, topRareGems, mostObviousAnswer }) => (
          <details key={i}>
            <summary>
              PEN {pad(i)} {icons[a.outcome]}{" "}
              {countries.get(a.countryCode)?.name[l]} · +{a.pointsAwarded} PTS
            </summary>
            <h3>{challenge.questions[i - 1].prompt[l]}</h3>
            <p>{a.feedbackText[l]}</p>
            <h4>{es ? "3 joyas ocultas" : "3 hidden gems"}</h4>
            {[...topRareGems, mostObviousAnswer].map((v, j) => (
              <div key={j}>
                {j === 3 && <h4>{es ? "Más popular" : "Most popular"}</h4>}
                <strong>
                  {countries.get(v.countryCode)?.name[l]} ·{" "}
                  {v.pickSharePercentage}%
                </strong>
                <p>{v.justification[l]}</p>
              </div>
            ))}
          </details>
        ),
      )}
    </section>
  );
}
export default function Game({ settings }: { settings: Settings }) {
  const [locale, setLocale] = useState<Locale>("es"),
    [match, setMatch] = useState<Match>(),
    [shot, setShot] = useState<PenaltyShotResult>(),
    [report, setReport] = useState<PostMatchSummary>(),
    [choice, choose] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [copied, setCopied] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const es = locale === "es";
  function language(l: Locale) {
    setLocale(l);
    localStorage.setItem("211_locale", l);
    document.documentElement.lang = l;
  }
  async function load() {
    await connect(settings);
    const game: Match = await api("daily/today");
    setMatch(game);
    setReport(
      game.session.status === "COMPLETED"
        ? (await api("daily/summary?dateKey=" + game.session.dateKey)).summary
        : undefined,
    );
    setShot(undefined);
    choose("");
  }
  useEffect(() => {
    language(localStorage.getItem("211_locale") === "en" ? "en" : "es");
    load().catch((e) => setError(e.message));
    // Settings are fixed for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = match?.session,
    c = match?.challenge;
  useEffect(() => {
    if (!c) return;
    const until = Date.parse(c.nextChallengeAtUtc) - Date.parse(c.serverNowUtc);
    const timer = setTimeout(
      () => window.location.reload(),
      Math.max(1000, until + 1500),
    );
    return () => clearTimeout(timer);
  }, [c]);
  const round = shot?.roundIndex ?? s?.currentRound ?? 1;
  const name = countries.get(shot?.countryCode || choice)?.name[locale];
  async function shoot() {
    if (!s || !choice || busy) return;
    setBusy(true);
    try {
      const [result] = await Promise.all([
        api("daily/shoot", {
          dateKey: s.dateKey,
          roundIndex: round,
          countryCode: choice,
          idempotencyKey: s.sessionId + "-" + round,
        }),
        new Promise((resolve) => setTimeout(resolve, 240)),
      ]);
      setMatch((m) => m && { ...m, session: result.session });
      setShot(result.shot);
      window.scrollTo(0, 0);
      if (result.session.status === "COMPLETED")
        setReport((await api("daily/summary?dateKey=" + s.dateKey)).summary);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const login = (
    <button
      className="login"
      disabled={busy}
      onClick={async () => {
        try {
          await google(s!.dateKey);
          await load();
        } catch (e) {
          setError((e as Error).message);
        }
      }}
    >
      <strong>G</strong>
      <em>{es ? "Vincular con Google" : "Link Google"}</em>
    </button>
  );
  return (
    <main>
      <header>
        <div className="brand">
          <strong>211</strong>
          <span>
            ONCE
            <br />
            METROS
          </span>
        </div>
        <div className="progress">
          {[1, 2, 3, 4, 5].map((i) => {
            const a = s?.shots[i - 1];
            return (
              <div
                key={i}
                className={a?.outcome || (round === i ? "current" : "")}
                aria-label={"PEN " + pad(i)}
              >
                {a ? icons[a.outcome] : pad(i)}
              </div>
            );
          })}
        </div>
        <div className="tools">
          <button onClick={() => language(es ? "en" : "es")}>
            {es ? "EN" : "ES"}
          </button>
          <button
            aria-label={es ? "Reglas" : "Rules"}
            onClick={() => modal.current?.showModal()}
          >
            <CircleHelp size={19} />
            <span>{es ? "Reglas" : "Rules"}</span>
          </button>
          {match &&
            (match.user.isAnonymous ? (
              login
            ) : (
              <button disabled>{match.user.displayName || "Google"}</button>
            ))}
        </div>
      </header>
      {error && (
        <aside role="alert">
          {es ? "No se pudo completar la acción" : "Action failed"} · {error}
          <button
            onClick={() => {
              setError("");
              if (
                choice &&
                !shot &&
                !["DAY_EXPIRED", "ROUND_MISMATCH", "COUNTRY_LOCKED"].includes(
                  error,
                )
              )
                void shoot();
              else load().catch((e) => setError(e.message));
            }}
          >
            {es ? "Reintentar" : "Retry"}
          </button>
        </aside>
      )}
      {!match || !s || !c ? (
        <div className="loading" role="status">
          {es ? "Preparando la tanda…" : "Getting ready…"}
          <div className="grid" aria-hidden>
            <div className="card" />
            <div className="card stage" />
          </div>
        </div>
      ) : (
        <>
          <div className="meta">
            <span>
              {es ? "Reto diario" : "Daily challenge"} #
              {pad(c.editionNumber, 3)}
            </span>
            <span>{c.dateKey.split("-").reverse().join(" · ")}</span>
          </div>
          <div className="grid">
            {report ? (
              <Report report={report} challenge={c} locale={locale} />
            ) : (
              <Picker
                key={round}
                q={c.questions[round - 1]}
                locale={locale}
                choice={choice}
                choose={choose}
                locked={s.lockedCountries.slice(0, round - 1)}
                disabled={!!shot || busy}
              />
            )}
            <div className="right">
              <section className="card stage">
                <div className="score" aria-live="polite">
                  <span>PEN {pad(round)}/05</span>
                  <strong>
                    {pad(s.totalScore, 3)}
                    <small>/100</small>
                  </strong>
                </div>
                <div className="stadium">
                  <Scene busy={busy} outcome={shot?.outcome} />
                </div>
                <div
                  className={"feedback " + (shot?.outcome || "")}
                  role="status"
                >
                  {shot ? (
                    <>
                      <strong>
                        {shot.outcome === "SAVED_MISS"
                          ? es
                            ? "¡Paradón!"
                            : "Saved!"
                          : shot.outcome === "GOAL_RARE"
                            ? es
                              ? "¡Gol por la escuadra!"
                              : "Top corner!"
                            : es
                              ? "¡Gol raso al centro!"
                              : "Low goal!"}{" "}
                        +{shot.pointsAwarded} PTS
                      </strong>
                      <p>
                        {name} ·{" "}
                        {shot.pointsAwarded
                          ? shot.rarity.pickSharePercentage +
                            (es ? "% estimado" : "% estimated")
                          : es
                            ? "País bloqueado"
                            : "Country locked"}{" "}
                        · {shot.feedbackText[locale]}
                      </p>
                    </>
                  ) : report ? (
                    <strong>
                      {es ? "Tanda completada" : "Shootout complete"}
                    </strong>
                  ) : (
                    <>
                      <strong>
                        {name ||
                          (es
                            ? "¿A qué país eliges?"
                            : "Which country will you pick?")}
                      </strong>
                      <p>
                        {es
                          ? "Cuanto más rara sea tu respuesta, más puntos."
                          : "Rarer answers score more points."}
                      </p>
                    </>
                  )}
                </div>
                <div className="trim" />
              </section>
              {report ? (
                <>
                  <button
                    className="cta"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          report.shareText[locale],
                        );
                        setCopied(true);
                      } catch {
                        setError("Clipboard");
                      }
                    }}
                  >
                    {copied
                      ? es
                        ? "¡Copiado!"
                        : "Copied!"
                      : es
                        ? "Copiar resultado sin spoilers"
                        : "Copy spoiler-free result"}
                    <Copy />
                  </button>
                  {match.user.isAnonymous && login}
                </>
              ) : (
                <button
                  disabled={busy || !choice}
                  className="cta"
                  onClick={() => {
                    if (shot) {
                      choose("");
                      setShot(undefined);
                      window.scrollTo(0, 0);
                    } else void shoot();
                  }}
                >
                  {busy
                    ? es
                      ? "Chutando…"
                      : "Shooting…"
                    : shot
                      ? (es ? "Siguiente penalti " : "Next penalty ") +
                        pad(round + 1) +
                        "/05"
                      : choice
                        ? (es ? "Chutar penalti · " : "Shoot · ") + choice
                        : es
                          ? "Elige un país"
                          : "Choose a country"}
                  <ArrowRight />
                </button>
              )}
            </div>
          </div>
        </>
      )}
      <dialog ref={modal}>
        <button aria-label="Close" onClick={() => modal.current?.close()}>
          <X />
        </button>
        <h2>{es ? "Cómo jugar" : "How to play"}</h2>
        <p>
          {es
            ? "Piensa más allá de lo evidente desde los once metros."
            : "Think beyond the obvious from the spot."}
        </p>
        <ol>
          {(es
            ? [
                "Cinco penaltis al día. Elige una de las 211 federaciones para cada pregunta. La tanda cambia a las 00:00 UTC.",
                "Un acierto suma de 6 a 20 puntos según su rareza entre las opciones disponibles. Combinamos pesos iniciales y votos acertados. Máximo diario de 100.",
                "Una parada vale cero. Cada país queda bloqueado tras usarlo, incluso si fallas.",
                "Sigue el criterio de cada pregunta. Las sucesiones FIFA incluyen URSS → Rusia, Checoslovaquia → Chequia y RFA → Alemania.",
              ]
            : [
                "Five daily penalties. Choose one of 211 associations per question. A new game starts at 00:00 UTC.",
                "Correct picks earn 6–20 based on rarity among available options. Initial weights and correct votes determine popularity. Daily maximum of 100.",
                "A save earns zero. Every pick is locked even if you miss.",
                "Check the criterion on each question. FIFA successors include USSR → Russia, Czechoslovakia → Czechia and West Germany → Germany.",
              ]
          ).map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ol>
      </dialog>
    </main>
  );
}
