import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Copy, List, Trophy } from "lucide-react";
import { element } from "../content/elements";
import type { Language, Hidden, Text } from "../content/questions";
import { domain } from "../domain/game";
import { messages } from "../i18n";
import { Table } from "../ui/Table";
import { Picker, Dialog } from "../ui/Details";
import type { Connection } from "./sync";

export type PanelProps={api:Connection;lang:Language;back:()=>void};
type Round=Text & {slot:number;z:number;tier:number;points:number;why_es:string;why_en:string;
  source:string;tiers:Record<string,number>;basis:"editorial"|"limited"|"observed"};
type Match={day:string;points:number;hits:number;answers:Round[];prompt:(Text & {hidden:Hidden[]})|null};

function Feedback({answer,day,api,lang}:{answer:Round;day:string;api:Connection;lang:Language}) {
  const t=messages[lang];
  const es=lang==="es";
  const [reported,set]=useState(false);
  const [error,fail]=useState(false);
  const basis={
    editorial:t.estimate,
    limited:es?"Estimación con datos limitados":"Estimate with limited data",
    observed:es?"Estimación con datos de juego":"Estimate based on gameplay",
  };
  return <details className="receipt">
    <summary><span>{answer.slot} · {element(answer.z)[lang]}</span>
      <b className={answer.tier?"hit":"miss"}>{t.rare[answer.tier]} · +{answer.points}</b><ChevronDown/></summary>
    <p><b>{answer[lang]}</b></p><p>{es?answer.why_es:answer.why_en}</p>
    <p>{t.source} · {answer.source}</p>
    <p>{basis[answer.basis]}</p>
    <div className="choice-list">
      {Object.entries(answer.tiers).map(([z,rank])=><div key={z}>
        <b>{element(+z).symbol}</b><span>{element(+z)[lang]}</span><small>{t.rare[rank]}</small>
      </div>)}
    </div>
    {reported ? <p role="status">{es?"Informe recibido":"Report received"}</p> :
      <fieldset><legend>{t.report}</legend>
        {["science","language","other"].map((reason,i)=><button key={reason} onClick={async()=>{
          try {await api.request("report",{day,slot:answer.slot,reason});set(true);} catch {fail(true);}
        }}>{(es?["Química","Idioma","Otro"]:["Chemistry","Language","Other"])[i]}</button>)}
        {error && <p role="alert">{es?"Vuelve a intentarlo.":"Please try again."}</p>}
      </fieldset>}
  </details>;
}

export function League({api,lang,back,reload}:PanelProps & {reload:()=>void}) {
  const [game,set]=useState<Match>();
  const [unavailable,closed]=useState(false);
  const [error,fail]=useState(false);
  const [pending,busy]=useState(false);
  const [selection,pick]=useState<number|null>(null);
  const [list,show]=useState(false);
  const [feedback,reveal]=useState(false);
  const [copy,setCopy]=useState("");
  const t=messages[lang];
  const es=lang==="es";
  const request=useCallback(async(guess?:{day:string;slot:number;z:number})=>{
    busy(true);fail(false);
    try {
      const match=await api.request<Match|{unavailable:true}>(guess?"answer":"play",guess);
      if("unavailable" in match) {closed(true);set(undefined);return;}
      set(match);pick(null);reveal(!!guess && !!match.prompt);
      if(!match.prompt) reload();
      window.scrollTo(0,0);
    } catch { fail(true); }
    finally {busy(false);}
  },[api,reload]);
  useEffect(()=>{void request();},[request]);
  const answers=game?.answers??[];
  const last=answers.at(-1);
  const q=game?.prompt;
  const used=answers.map(a=>a.z);
  const share=game ? `118 · ${es?"Liga":"League"} · ${game.day} UTC · ${game.points}/100 · ${game.hits}/5 ${t.hits}` : "";
  return <section className="league">
    <div className="league-header"><button className="plain" onClick={back}><ArrowLeft/>{es?"Liga diaria":"Daily league"}</button>
      {game && <span className="points"><Trophy/>{game.points} / 100</span>}</div>
    {unavailable && <p role="status">{es?"Hoy no hay un reto oficial disponible. Puedes jugar el reto local desde Inicio.":"No official challenge is available today. Play the local challenge from Home."}</p>}
    {error ? <div role="alert">{es?"Recupera el estado del servidor para continuar.":"Reopen your game to continue."}
      <button className="outline" onClick={()=>request()}>{t.resume}</button></div> :
      game && q ? <>
        <div className="prompt">
          <div className="eyebrow">{game.day} UTC · {t.round} {feedback?answers.length:answers.length+1} {t.of} 5</div>
          {feedback && last ? <>
            <h1 className="long">{last[lang]}</h1>
            <div className="outcome" role="status">
              <strong className={last.tier?"hit":"miss"}>{t.rare[last.tier]} · +{last.points}</strong>
              <p>{es?last.why_es:last.why_en}</p>
            </div>
          </> : <><h1 className="long">{q[lang]}</h1><p>{t.hint}</p></>}
        </div>
        <Table key={answers.length} lang={lang} hidden={feedback?[]:[...q.hidden,"mass"]}
          used={feedback?used.slice(0,-1):used} selection={feedback?last!.z:selection}
          solutions={feedback?Object.keys(last!.tiers).map(Number):null}
          rare={feedback?Object.keys(last!.tiers).filter(k=>last!.tiers[k]>=4).map(Number):[]}
          onReview={()=>show(true)} onPick={z=>{if(!pending) pick(z);}}/>
        <div className="actions">
          <div className="selection" aria-live="polite">
            {feedback ? element(last!.z)[lang] : selection ? element(selection)[lang] : t.choose}
          </div>
          <div className="buttons">
            <button disabled={pending} className="plain" onClick={()=>show(true)}><List/>{feedback?t.more:t.list}</button>
            {feedback ? <button className="primary" onClick={()=>{reveal(false);window.scrollTo(0,0);}}>{t.next}<ArrowRight/></button> :
              <button className="primary" disabled={!selection||pending} onClick={()=>request({day:game.day,slot:answers.length+1,z:selection!})}>
                {pending?"…":t.confirm}<ArrowRight/></button>}
          </div>
        </div>
        {list && <Dialog title={feedback?t.more:t.table} lang={lang} close={()=>show(false)}>
          {feedback?<Feedback answer={last!} lang={lang} day={game.day} api={api}/>:
            <Picker lang={lang} allowed={domain} used={used} selection={selection} q={{prompt:q,hidden:[...q.hidden,"mass"]}}
              pick={z=>{pick(z);show(false);}}/>}
        </Dialog>}
      </> : game ? <div className="summary">
        <h1>{game.hits} {t.of} 5 {t.hits}</h1>
        <p className="reference">{share}</p>
        <button className="plain" onClick={async()=>{
          try{await navigator.clipboard.writeText(share);setCopy(t.shared);}catch{setCopy(t.manualCopy);}
        }}><Copy/>{t.copyResult}</button><span role="status">{copy}</span>
      </div> : pending && <p role="status">{t.loading}</p>}
    {!!answers.length && game && <div className="receipts"><h2>{t.results}</h2>
      {answers.map(a=><Feedback key={a.slot} answer={a} day={game.day} lang={lang} api={api}/>)}</div>}
  </section>;
}
