import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { elements } from "../content/elements";
import type { Language } from "../content/questions";
import { aids, clocks, defaults, domain, feasibleLengths, lengths, topics, type Settings } from "../domain/game";
import { messages } from "../i18n";

const toggle = <T,>(set:T[], x:T) => set.includes(x) ? set.filter(k=>k!==x) : [...set,x];

export function Setup({lang, initial, replacing, start}:{
  lang:Language; initial:Settings; replacing:boolean; start:(s:Settings)=>void;
}) {
  const [s,set] = useState(initial);
  const t=messages[lang];
  const [kind,choose]=useState(initial.allowed.length===118 ? "all" : "custom");
  function patch(changes:Partial<Settings>) { set({...s,...changes}); }
  const feasible=feasibleLengths(s);
  function preset(value:string) {
    choose(value);
    if(value==="all") patch({allowed:domain});
    if(value==="20") patch({allowed:domain.slice(0,20)});
    if(value.startsWith("g")) patch({allowed:elements.filter(e=>e.group===Number(value.slice(1))).map(e=>e.z)});
    if(value.startsWith("p")) patch({allowed:elements.filter(e=>e.period===Number(value.slice(1))).map(e=>e.z)});
  }
  return <section className="setup">
    <h1>{t.free}</h1>
    <div className="options">
      <fieldset><legend>{t.difficulty}</legend>
        {t.levels.map((name,i)=><button key={i} aria-pressed={s.level===i} onClick={()=>patch({level:i})}>{name}</button>)}
      </fieldset>
      <div className="paired">
        <fieldset><legend>{t.rounds}</legend>
          {lengths.map(n=><button key={n} aria-pressed={s.length===n} onClick={()=>patch({length:n})}>{n}</button>)}
        </fieldset>
        <fieldset><legend>{t.time}</legend>
          {clocks.map(n=><button key={n} aria-pressed={s.seconds===n} onClick={()=>patch({seconds:n})}>{n ? `${n} s` : t.unlimited}</button>)}
        </fieldset>
      </div>
      {s.seconds>0 && <p className="note">{t.timeRule}</p>}
      <fieldset><legend>{t.category}</legend>
        <button aria-pressed={s.topics.length===0} onClick={()=>patch({topics:[]})}>{t.all}</button>
        {topics.map(topic=><button key={topic} aria-pressed={s.topics.includes(topic)}
          onClick={()=>patch({topics:toggle(s.topics,topic)})}>{t.topics[topic]}</button>)}
      </fieldset>
      <label className="domain">{t.elements}
        <select value={kind} onChange={e=>preset(e.target.value)}>
          <option value="all">{t.catalog}</option><option value="20">{t.first20}</option>
          <option value="custom">{t.custom}</option>
          {Array.from({length:7},(_,i)=><option key={i} value={"p"+(i+1)}>{t.period} {i+1}</option>)}
          {Array.from({length:18},(_,i)=><option key={i} value={"g"+(i+1)}>{t.group} {i+1}</option>)}
        </select>
        <small>{s.allowed.length} / 118</small>
      </label>
      {kind!=="custom" && <button className="plain edit-domain" onClick={()=>choose("custom")}>{t.custom}</button>}
      {kind==="custom" && <>
        <div className="all-none">
          <button onClick={()=>patch({allowed:domain})}>{t.all}</button>
          <button onClick={()=>patch({allowed:[]})}>{t.none}</button>
        </div>
        <div className="domain-grid">
          {elements.map(e=><button key={e.z} className={e.family} title={e[lang]} aria-label={e[lang]}
            aria-pressed={s.allowed.includes(e.z)} onClick={()=>patch({allowed:toggle(s.allowed,e.z)})}>{e.symbol}</button>)}
        </div>
      </>}
      <fieldset className="aids"><legend>{t.visuals}</legend>
        {aids.map(a=><button key={a} aria-pressed={!s.hide.includes(a)} onClick={()=>{
          const hide=toggle(s.hide,a);
          if (hide.includes("symbol") && hide.includes("name")) {
            hide.splice(hide.indexOf(a==="symbol"?"name":"symbol"),1);
          }
          patch({hide:hide.includes("number")&&hide.includes("symbol") ? hide.filter(k=>k!==(a==="symbol"?"number":"symbol")):hide});
        }}><Check/>{t[a]}</button>)}
        <p className="note">{t.masks}</p>
      </fieldset>
    </div>
    <div className="setup-footer">
      <div role="status">{feasible.length ? <>
        {!feasible.includes(s.length) && <b>{t.shorter} </b>}
        {t.feasible} · {feasible.join(", ")} {t.rounds.toLowerCase()}
      </> : <b>{t.invalidSetup}</b>}</div>
      {replacing && <p>{t.replacing}</p>}
      <div className="buttons">
        <button className="plain" onClick={()=>{set(defaults);choose("all");}}><RotateCcw/>{t.resetFilters}</button>
        <button className="primary" disabled={!feasible.includes(s.length)} onClick={()=>start(s)}>
          {replacing ? t.replace : t.start}<ArrowRight/>
        </button>
      </div>
    </div>
  </section>;
}
