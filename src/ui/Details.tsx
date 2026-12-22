import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Copy, Search, X } from "lucide-react";
import { elements, element } from "../content/elements";
import { type Language, type Question } from "../content/questions";
import { awarded, questionAt, type Game } from "../domain/game";
import { tiers, tier } from "../domain/scoring";
import { messages } from "../i18n";
import { cellLabel, massLabel } from "./Table";

export function Dialog({ title, lang, close, children }: {
  title: string; lang: Language; close: () => void; children: ReactNode;
}) {
  const node = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = node.current!;
    modal.showModal();
    modal.querySelector("input")?.focus();
    return () => modal.close();
  }, []);
  return <dialog ref={node} aria-labelledby="modal-heading" onCancel={close}
    onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="dialog-content">
      <div className="dialog-heading">
        <h2 id="modal-heading">{title}</h2>
        <button className="icon" aria-label={messages[lang].close} onClick={close}><X /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function Help({ lang, saved }: { lang: Language; saved: boolean }) {
  const t = messages[lang];
  return <>
    <ol className="steps">{t.steps.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ol>
    <p>{t.scoreRule}</p>
    <p className="note">{t.exampleScale}</p>
    <div className="scale">{tiers.map((value, i) => <div key={value}>
      <strong>{value*4}</strong>{t.rare[i + 1]}
    </div>)}</div>
    <p className="note">{t.estimated}</p>
    <details>
      <summary>{t.colors} <ChevronDown /></summary>
      <div className="families">{Object.entries(t.families).map(([family, name]) =>
        <span key={family}><i className={family} />{name}</span>)}</div>
    </details>
    <p className="note">{t.dayRule}</p>
    <p className="note">{t.keyboard} {saved && t.saved}</p>
  </>;
}

const folded = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function Picker({ lang, q, allowed, used, selection, pick }: {
  lang: Language; q: Pick<Question,"prompt"|"hidden">; allowed:number[]; used: number[]; selection: number | null; pick: (z: number) => void;
}) {
  const t = messages[lang];
  const [query, setQuery] = useState("");
  const symbols = !q.hidden.includes("symbol");
  const colored = !q.hidden.includes("family");
  const names = !q.hidden.includes("name");
  const hint = !names ? t.bySymbol : symbols ? t.search : t.byName;
  const matches = elements.filter(e => allowed.includes(e.z) && (names && folded(e[lang]).includes(folded(query)) ||
    (symbols && folded(e.symbol).includes(folded(query)))));
  return <>
    <p className="modal-prompt">{q.prompt[lang]}</p>
    <label className="search"><Search />
      <input type="search" value={query} aria-label={hint} placeholder={hint}
        onChange={event => setQuery(event.target.value)} />
    </label>
    <div className="picker">
      {matches.map(e => <button key={e.z} aria-pressed={selection === e.z}
        aria-label={cellLabel(e, q.hidden, lang) + (used.includes(e.z) ? ", " + t.used : "")}
        onClick={() => pick(e.z)} disabled={used.includes(e.z)}>
        {symbols && <b className={colored ? e.family : ""}>{e.symbol}</b>}
        {names && e[lang]}
        {!q.hidden.includes("mass") && <small>{massLabel(e.z,lang)}</small>}
        {used.includes(e.z) && <small>{t.used}</small>}
        {selection === e.z && <Check />}
      </button>)}
      {!matches.length && <p>{t.noMatches}</p>}
    </div>
  </>;
}

function Reference({ q, lang }: { q: Question; lang: Language }) {
  const t = messages[lang];
  const [copyStatus, setCopyStatus] = useState("");
  const text = `118 · Q${q.id} v${q.version} · ${lang.toUpperCase()} · ${q.prompt[lang]}`;
  return <>
    <p className="note"><b>{t.source}</b> · {t.sources[q.source]}</p>
    <details>
      <summary>{t.report}<ChevronDown /></summary>
      <p>{t.reportInfo}</p><p className="reference">{text}</p>
      <button className="plain" onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopyStatus(t.copied);
        } catch { setCopyStatus(t.manualCopy); }
      }}><Copy />{t.copy}</button>
      <p role="status">{copyStatus}</p>
    </details>
  </>;
}

export function Review({ lang, game, index }: {
  lang: Language; game:Game; index:number;
}) {
  const t = messages[lang];
  const q = questionAt(game,index);
  const answer = game.answers[index];
  const used = game.answers.slice(0,index);
  const level = tier(q, answer);
  const sorted = [...q.valid].sort((a, b) => tier(q, b) - tier(q, a));
  return <>
    <p className="modal-prompt">{q.prompt[lang]}</p>
    <div className={`review-choice ${level ? "hit" : "miss"}`}>
      {level ? <Check /> : <X />}
      <b>{answer ? element(answer)[lang] : t.timeout}</b> · {level ? t.rare[level] : t.rare[0]}
      <strong>+{awarded(game,index)} {t.pointShort}</strong>
    </div>
    <p>{q.explanation[lang]}</p>
    <h3>{t.alternatives}</h3>
    <div className="choice-list">
      {sorted.map(z => <div key={z}>
        <b>{element(z).symbol}</b>
        <span>{element(z)[lang]} {z === answer && <Check />}</span>
        {used.includes(z) ? <small>{t.used}</small> :
          <><small>{t.rare[tier(q, z)]}</small><strong>{awarded(game,index,z)}</strong></>}
      </div>)}
    </div>
    <p className="note">{t.estimated}</p>
    <Reference q={q} lang={lang} />
  </>;
}
