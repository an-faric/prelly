import { ArrowRight, CalendarDays, CircleHelp, Clock3, SlidersHorizontal, Zap } from "lucide-react";
import { element } from "../content/elements";
import type { Language } from "../content/questions";
import { utcDay, summary } from "../domain/game";
import type { Player, Action } from "../domain/player";
import { messages } from "../i18n";

export function dateLabel(iso: string, lang: Language) {
  return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB",
    {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(Date.parse(iso));
}

function AtomPrint({lang}: {lang:Language}) {
  function card(z:number,x:number,y:number,angle:number,scale:number,color:string,edge:string) {
    const e=element(z);
    return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x="-81" y="-81" width="172" height="184" rx="14" fill="#152e32" opacity=".09" filter="url(#shadow)" />
      <rect x="-86" y="-85" width="172" height="184" rx="13" fill={edge} stroke="#253836" strokeWidth="1.6"/>
      <rect x="-86" y="-92" width="172" height="184" rx="13" fill={color} stroke="#253836" strokeWidth="1.6"/>
      <path d="M-73 -81H72" stroke="#fff" opacity=".4" strokeLinecap="round" strokeWidth="2"/>
      <text x="-66" y="-51" fontSize="24" fontWeight="540">{z}</text>
      <text x="0" y="27" textAnchor="middle" fontSize="91" letterSpacing="-4" fontWeight="620">{e.symbol}</text>
      <text x="0" y="65" textAnchor="middle" fontSize="22" fontWeight="480">{e[lang]}</text>
    </g>;
  }
  return <svg viewBox="0 0 570 430" className="print" aria-hidden="true">
    <defs>
      <filter id="shadow" x="-35%" y="-35%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
      <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1" fill="#54645e" opacity=".27"/></pattern>
      <path id="spark" d="M0 -15 Q1 -1 12 0 Q1 1 0 15 Q-1 1 -12 0 Q-1 -1 0 -15"/>
    </defs>
    <circle cx="292" cy="215" r="182" fill="url(#dots)"/>
    <g fill="none" stroke="#52605a" strokeWidth="1.2">
      <ellipse cx="288" cy="217" rx="268" ry="104" transform="rotate(-24 288 217)"/>
      <ellipse cx="288" cy="217" rx="236" ry="101" transform="rotate(32 288 217)"/>
      <ellipse cx="288" cy="217" rx="192" ry="136" strokeDasharray="4 7" transform="rotate(-64 288 217)" opacity=".8"/>
    </g>
    <g fill="#183233"><use href="#spark" transform="translate(103 84)"/><use href="#spark" transform="translate(476 347) scale(.8)"/>
      <use href="#spark" transform="translate(455 54) scale(.56)"/><use href="#spark" transform="translate(81 212) scale(.46)"/></g>
    <g stroke="#293b3a" strokeWidth="1.4">
      <circle cx="74" cy="268" r="9" fill="#ec7659"/>
      <circle cx="501" cy="234" r="11" fill="#f3bd56"/>
      <circle cx="302" cy="76" r="6" fill="#669f98"/>
      <circle cx="165" cy="369" r="6" fill="#af95cf"/>
    </g>
    {card(79,386,144,12,.84,"#f7d47c","#cf9542")}
    {card(8,201,187,-12,1.04,"#94d7c6","#539e90")}
    {card(3,330,298,8,.91,"#f5b08e","#d97b55")}
    <path d="M47 345 Q86 400 240 348" fill="none" stroke="#52605a" strokeWidth="1.2" strokeDasharray="2 6" opacity=".65"/>
    <use href="#spark" transform="translate(122 325) scale(.79)" fill="#b13d24"/>
  </svg>;
}

export function Home({player,now,dispatch,quick,configure,help}:{
  player:Player; now:number; dispatch:(action:Action)=>void;
  quick:()=>void; configure:()=>void; help:()=>void;
}) {
  const lang=player.language;
  const t=messages[lang];
  const day=utcDay(now);
  const daily=player.daily?.day===day ? player.daily : null;
  const left=86400-Math.floor(now/1000)%86400;
  const remaining=[Math.floor(left/3600), Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,"0")).join(":");
  const local=new Intl.DateTimeFormat(lang==="es"?"es-ES":"en-GB",{hour:"2-digit",minute:"2-digit"}).format(Date.parse(day)+86400000);
  const resume=player.free && !summary(player.free);
  return <div className="landing">
    <section className="hero">
      <div className="hero-text">
        <div className="eyebrow"><CalendarDays/>{t.daily}<i/>{dateLabel(day,lang)}</div>
        <h1>{t.hero}<br/><em>{t.accent}</em></h1>
        <p>{t.intro}</p>
        <div className="hero-buttons">
          <button className="primary daily-start" onClick={()=>dispatch({type:"daily"})}>
            {daily ? summary(daily) ? t.recap : t.resume : t.playDaily}<ArrowRight/>
          </button>
          <button className="plain" onClick={help}><CircleHelp/>{t.help}</button>
        </div>
      </div>
      <AtomPrint lang={lang}/>
    </section>
    <section className="free-strip">
      <div className="mini-cards" aria-hidden="true"><i/><i/><i><Zap/></i></div>
      <div><h2>{t.free}</h2><p>{t.freeInfo}</p></div>
      <div className="free-buttons">
        <button className="outline" onClick={configure}><SlidersHorizontal/>{t.configure}</button>
        {resume ? <button className="primary dark" onClick={()=>dispatch({type:"resume"})}>
          {t.resume} · {Math.min(player.free!.round+1,player.free!.deck.length)}/{player.free!.deck.length}<ArrowRight/>
        </button> : <button className="primary dark quick" onClick={quick}>{t.quick}<ArrowRight/></button>}
      </div>
    </section>
    {player.practice && !summary(player.practice) && <button className="plain resume-practice" onClick={()=>dispatch({type:"resumePractice"})}>
      {t.resumePractice} · {dateLabel(player.practice.day,lang)}<ArrowRight/>
    </button>}
    <div className="day-footer"><Clock3/>{t.reset} <b>{remaining}</b> · {local} {t.localTime.toLowerCase()}</div>
  </div>;
}
