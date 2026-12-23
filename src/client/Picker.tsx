import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { Locale, PublicFootballQuestion } from "../domain/types";
import { search } from "../domain/country-search";
import { pad } from "../domain/rarity-scoring";
const labels = {
  PLAYERS_ACTIVE: ["En activo", "Active players"],
  PLAYERS_HISTORICAL: ["Jugadores históricos", "Past players"],
  INTERNATIONAL_TOURNAMENTS: ["Selecciones", "National teams"],
  CLUBS_TOURNAMENTS: ["Clubes", "Clubs"],
  DOMESTIC_LEAGUES: ["Ligas", "Leagues"],
  COACHES_RECORDS: ["Técnicos", "Coaches"],
  CURIOSITIES: ["Curiosidades", "Trivia"],
};
export function Picker({
  locale,
  q,
  locked,
  choice,
  choose,
  disabled,
}: {
  locale: Locale;
  q: PublicFootballQuestion;
  locked: readonly string[];
  choice: string;
  choose: (c: string) => void;
  disabled: boolean;
}) {
  const es = locale === "es";
  const [tab, setTab] = useState(""),
    [input, setInput] = useState(""),
    [cursor, setCursor] = useState("");
  const field = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null);
  const rows = search(input, locale, tab);
  const available = rows.filter((c) => !locked.includes(c.code));
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if (e.key === "/" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        field.current?.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  function filter(s: string, t: string) {
    setCursor("");
    setInput(s);
    setTab(t);
    list.current?.scrollTo(0, 0);
  }
  return (
    <section className="card picker">
      <div className="prompt">
        <span aria-hidden className="round">
          {pad(q.roundIndex)}
        </span>
        <div className="tags">
          <b>{labels[q.category][es ? 0 : 1]}</b>
          <b className={q.difficulty}>
            {q.difficulty === "HIGH"
              ? es
                ? "Difícil"
                : "Hard"
              : es
                ? "Media"
                : "Medium"}
          </b>
          <span>
            {q.validCountHint} {es ? "válidas" : "valid"}
          </span>
        </div>
        <h1>{q.prompt[locale]}</h1>
        <p>{q.editorialRules.scopeNote[locale]}</p>
      </div>
      <nav>
        {["", "UEFA", "CONMEBOL", "CONCACAF", "CAF", "AFC", "OFC"].map((t) => (
          <button
            key={t}
            disabled={disabled}
            onClick={() => filter("", t)}
            aria-pressed={tab === t}
          >
            {t || (es ? "Todos (211)" : "All (211)")}
          </button>
        ))}
      </nav>
      <label>
        <Search size={20} />
        <input
          ref={field}
          disabled={disabled}
          role="combobox"
          aria-controls="countries"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={cursor || undefined}
          placeholder={
            es ? "Busca un país o código FIFA" : "Search country or FIFA code"
          }
          value={input}
          onChange={(e) => filter(e.target.value, tab)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              filter("", "");
              choose("");
            }
            if (e.key === "Enter" && available.length)
              choose(cursor || available[0].code);
            if (["ArrowUp", "ArrowDown"].includes(e.key) && available.length) {
              e.preventDefault();
              const i = available.findIndex((c) => c.code === cursor);
              const next =
                available[
                  (i < 0
                    ? e.key === "ArrowDown"
                      ? 0
                      : available.length - 1
                    : i + (e.key === "ArrowDown" ? 1 : -1) + available.length) %
                    available.length
                ].code;
              setCursor(next);
              document
                .getElementById(next)
                ?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        {input ? (
          <button
            disabled={disabled}
            onClick={() => filter("", tab)}
            aria-label={es ? "Borrar" : "Clear"}
          >
            <X size={18} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
        <small>{rows.length}/211</small>
      </label>
      <div
        id="countries"
        role="listbox"
        aria-label={es ? "Países" : "Countries"}
        ref={list}
      >
        {rows.map((c) => {
          const n = locked.indexOf(c.code) + 1;
          return (
            <button
              key={c.code}
              id={c.code}
              role="option"
              aria-selected={choice === c.code}
              aria-disabled={!!n || disabled}
              disabled={!!n || disabled}
              className={
                "row " +
                (n ? "locked_country " : cursor === c.code ? "cursor " : "") +
                c.confederation
              }
              onClick={() => choose(c.code)}
            >
              <span
                className="flag"
                style={{ backgroundImage: "url(/" + c.pixelFlagId + ".svg)" }}
              />
              <small>{c.code}</small>
              <strong>{c.name[locale]}</strong>
              {n ? (
                <b>
                  {es ? "Quemado" : "Used"} · PEN {pad(n)}
                </b>
              ) : (
                <>
                  <b>{c.confederation}</b>
                  <i />
                </>
              )}
            </button>
          );
        })}
        {!rows.length && <p>{es ? "Sin resultados" : "No results"}</p>}
      </div>
    </section>
  );
}
