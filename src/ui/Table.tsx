import { useEffect, useRef, useState, type KeyboardEvent, type CSSProperties } from "react";
import { Check, MoveHorizontal, Minus, Plus, Star, X } from "lucide-react";
import { elements, element, type Chemical } from "../content/elements";
import type { Hidden, Language } from "../content/questions";
import cards from "../content/cards.json";
import { messages } from "../i18n";

export function massLabel(z:number,lang:Language) {
  const mass=cards[z-1].mass;
  return mass===null ? "" : mass.toLocaleString(lang,{maximumFractionDigits:5})+" u";
}

export function cellLabel(e: Chemical, hidden: Hidden[], lang: Language) {
  const t = messages[lang];
  return [
    !hidden.includes("name") && e[lang],
    !hidden.includes("mass") && massLabel(e.z,lang),
    !hidden.includes("symbol") && e.symbol,
    !hidden.includes("number") && `${t.number} ${e.z}`,
    !hidden.includes("group") && e.group && `${t.group} ${e.group}`,
    !hidden.includes("period") && `${t.period} ${e.period}`,
    !hidden.includes("family") && t.families[e.family],
  ].filter(Boolean).join(", ");
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const series = [57, 89];
const groups = range(18);
const periods = range(7);
const firstRow = (group: number) => group === 1 || group === 18 ? 1 : group === 2 || group >= 13 ? 2 : 4;
const gridRow = (row: number) => row + (row > 7 ? 2 : 1);

type Props = {
  lang: Language;
  allowed?: number[];
  ranks?: number[];
  hidden?: Hidden[];
  used?: number[];
  selection?: number | null;
  solutions?: number[] | null;
  rare?: number[];
  onPick: (z: number | null) => void;
  onReview?: () => void;
};

function neighbour(e: Chemical, key: string) {
  const row = elements.filter(el => el.row === e.row);
  if (key === "Home") return row[0];
  if (key === "End") return row[row.length - 1];
  if (key === "ArrowLeft") return row.findLast(el => el.column < e.column);
  if (key === "ArrowRight") return row.find(el => el.column > e.column);
  const column = elements.filter(el => el.column === e.column).sort((a, b) => a.row - b.row);
  if (key === "ArrowUp") return column.findLast(el => el.row < e.row);
  if (key === "ArrowDown") return column.find(el => el.row > e.row);
}

export function Table({ lang, allowed, ranks, hidden=[], used=[], selection=null, solutions=null, rare=[], onPick, onReview }: Props) {
  const t = messages[lang];
  const cells = useRef<HTMLDivElement>(null);
  const [roving, setRoving] = useState(selection ?? allowed?.[0] ?? 1);
  const [size, setSize] = useState(0);
  const [fit, setFit] = useState(false);
  const numbered = !hidden.includes("number");
  const symbols = !hidden.includes("symbol");
  const colored = !hidden.includes("family");

  useEffect(() => {
    if (!selection || solutions) return;
    setRoving(selection);
    const viewport = cells.current?.parentElement;
    const target = cells.current?.querySelector<HTMLButtonElement>(`[data-z="${selection}"]`);
    if (viewport && target && viewport.scrollWidth > viewport.clientWidth) {
      const area = viewport.getBoundingClientRect();
      const bounds = target.getBoundingClientRect();
      if (bounds.left < area.left || bounds.right > area.right) {
        viewport.scrollLeft += bounds.left - area.left - (area.width - bounds.width) / 2;
      }
    }
  }, [selection, solutions, size, fit]);

  function move(event: KeyboardEvent, e: Chemical) {
    if (event.key === "Escape" && !solutions) onPick(null);
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(event.key)) return;
    event.preventDefault();
    const next = neighbour(e, event.key);
    if (!next) return;
    const target = cells.current?.querySelector<HTMLButtonElement>(`[data-z="${next.z}"]`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return <section className="board" aria-label={t.table}>
    <div className="zoom">
      {!fit && <span><MoveHorizontal />{t.pan}</span>}
      <button onClick={() => { setFit(!fit); setSize(0); }} aria-pressed={fit}>{fit ? "100 %" : t.fit}</button>
      <button disabled={fit} aria-label={t.zoomOut} onClick={() => size === -1 ? setFit(true) : setSize(size - 1)}><Minus /></button>
      <button disabled={!fit && size === 2} aria-label={t.zoomIn} onClick={() => {
        if (fit) { setFit(false); setSize(0); } else setSize(size + 1);
      }}><Plus /></button>
    </div>
    <p className="sr" id="keys">{t.keyboard}</p>
    <div className="viewport">
      <div className={`periodic ${fit ? "fit" : ""} ${solutions ? "reveal" : ""}`}
        style={{ "--zoom": size } as CSSProperties}
        ref={cells} role="group" aria-describedby="keys" aria-label={t.table}>
        {!hidden.includes("group") && groups.map(g => <span key={g} aria-hidden="true" className="axis group"
          style={{ gridColumn: g + 1, gridRow: firstRow(g) }}>{g}</span>)}
        {!hidden.includes("period") && periods.map(p => <span key={p} aria-hidden="true" className="axis period"
          style={{ gridColumn: 1, gridRow: p + 1 }}>{p}</span>)}
        {series.map((start, i) => <span key={start} className="series-ref" aria-hidden="true"
          style={{ gridColumn: 4, gridRow: 7 + i }}>{numbered ? `${start}–${start + 14}` : i ? "**" : "*"}</span>)}
        {series.map((start, i) => <span className="series-name" aria-hidden="true" key={start}
          style={{ gridColumn: "2 / 4", gridRow: i + 10 }}>
          {colored ? t.families[element(start).family] : numbered ? `${start}–${start + 14}` : i ? "**" : "*"}
        </span>)}
        {elements.map(e => {
          const picked = e.z === selection;
          const spent = used.includes(e.z);
          const valid = solutions?.includes(e.z);
          const special = !spent && rare.includes(e.z);
          const outside = !!allowed && !allowed.includes(e.z);
          const rank = ranks?.[e.z - 1];
          const disabled = outside || (solutions ? !valid && !picked : spent);
          const cls = ["tile", outside && "outside", rank === 0 && "undiscovered", colored && !solutions && e.family, spent && "spent", picked && "chosen",
            valid && "valid", picked && solutions && !valid && "incorrect",
            e.column < 3 && "left-edge", e.column > 16 && "right-edge"].filter(Boolean).join(" ");
          const title = [cellLabel(e, hidden, lang), outside && t.outside, rank !== undefined && t.ranks[rank], spent && t.used, valid && t.valid, special && t.highest,
            picked && solutions && !valid && t.wrong].filter(Boolean).join(", ");
          return <button key={e.z} className={cls} data-z={e.z} aria-label={title} aria-pressed={picked}
            aria-disabled={disabled} tabIndex={e.z === roving ? 0 : -1}
            onFocus={() => setRoving(e.z)}
            onKeyDown={event => move(event, e)}
            onClick={() => {
              if (disabled) return;
              if (solutions) onReview?.();
              else onPick(e.z);
            }}
            style={{ gridRow: gridRow(e.row), gridColumn: e.column + 1 }}>
            {numbered && symbols && <span className="atomic">{e.z}</span>}
            <span className="symbol">{symbols ? e.symbol : e.z}</span>
            {!!rank && <span className="marks" aria-hidden="true">{"•".repeat(rank)}</span>}
            {(picked || valid) && (solutions && !valid ? <X /> : special ? <Star /> : <Check />)}
            <span className="tip" aria-hidden="true">{hidden.includes("name") ? e.symbol : e[lang]}{special ? ` · ${t.highest}` : ""}{spent ? ` · ${t.used}` : ""}</span>
          </button>;
        })}
      </div>
    </div>
  </section>;
}
