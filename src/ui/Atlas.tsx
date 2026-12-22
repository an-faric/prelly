"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CircleUserRound, ArrowLeft, ArrowRight, BookOpen, ChartNoAxesColumn, Check, CircleHelp, Flame, House, List, MousePointer2, Timer, Trophy, X } from "lucide-react";
import { element } from "../content/elements";
import type { Language } from "../content/questions";
import { awarded, deal, defaults, questionAt, revealed, summary, total, utcDay, type Game, type Settings } from "../domain/game";
import { progress, type Action } from "../domain/player";
import { budget, tier } from "../domain/scoring";
import { messages } from "../i18n";
import { useGame } from "../local/useGame";
import { Table, massLabel } from "./Table";
import { Dialog, Help, Picker, Review } from "./Details";
import { Home } from "./Home";
import { useSync, type Connection, type Sync } from "../cloud/sync";
import { Setup } from "./Settings";
import { Collection, Stats, Summary } from "./Progress";

type Modal = "help" | "list" | number | null;
type View = "account" | "home" | "setup" | "collection" | "stats";

function secondsLeft(game:Game,now:number) {
  return game.deadline===null ? null : Math.max(0, Math.min(game.settings.seconds, Math.ceil((game.deadline-now)/1000)));
}

function Play({game,lang,dispatch,now,open}:{
  game:Game; lang:Language; now:number; dispatch:(action:Action)=>void; open:(modal:Modal)=>void;
}) {
  const {round, selected, deck, answers, settings}=game;
  const t=messages[lang];
  const next=useRef<HTMLButtonElement>(null);
  const done=revealed(game);
  const rounds=deck.length;
  const q=questionAt(game,round);
  const chosen=selected===null ? null : element(selected);
  const level=done && selected ? tier(q,selected) : 0;
  const hidden=done ? [] : q.hidden;
  const used=answers.slice(0,round);
  const example=done ? q.valid.filter(z=>z!==selected && !used.includes(z))
    .sort((a,b)=>tier(q,b)-tier(q,a))[0] : null;
  const left=secondsLeft(game,now);

  useEffect(()=>{
    if (done) {
      window.scrollTo(0,0);
      next.current?.focus({preventScroll:true});
    }
  },[done]);
  function pick(z:number|null) { dispatch({type:"select",z}); }

  return <>
    <div className={`prompt ${done ? "feedback" : ""}`} key={round}>
      <div className="eyebrow">
        <span className={game.mode==="practice" ? "game-mode practicing" : "game-mode"}>{t[game.mode]}</span>
        {t.round} {round+1} {t.of} {rounds}
        <span className="progress" aria-hidden="true">
          {deck.map((id,i)=><i className={i<=round ? "active" : ""} key={id}/>)}
        </span>
        {left!==null && <span className="timer" role="timer"><Timer/>{left} s</span>}
      </div>
      <h1 className={q.prompt[lang].length>67 ? "long" : ""}>{q.prompt[lang]}</h1>
      {done ? <div className="outcome" role="status">
        <strong className={level?"hit":"miss"}>
          {level ? <Check/> : <X/>}{level?t.correct:chosen?t.incorrect:t.timeout}
          {!!level && ` · ${t.rare[level]}`} · +{awarded(game,round)} {t.points}
        </strong>
        <p>{q.explanation[lang]}</p>
      </div> : <p>{hidden.includes("symbol")?t.hiddenSymbol:t.hint}</p>}
    </div>
    <Table key={"table-"+round} lang={lang} hidden={hidden} used={used} selection={selected}
      allowed={settings.allowed} onPick={pick} solutions={done?q.valid:null}
      rare={done?q.valid.filter(z=>tier(q,z)>=4):[]} onReview={()=>open(round)}/>
    <div className="actions">
      <div className="selection" aria-live="polite">
        {chosen ? <>
          <span className={`preview ${done ? level ? "hit" : "miss" : ""}`}>
            {!hidden.includes("number") && <small>{chosen.z}</small>}
            {hidden.includes("symbol") ? <Check/> : chosen.symbol}
          </span>
          <span className="selected-name">
            <b>{hidden.includes("name") ? chosen.symbol : chosen[lang]}</b>
            <small>{done && level ? t.estimate : t.selected}{!done && !hidden.includes("mass") && massLabel(chosen.z,lang) && " · "+massLabel(chosen.z,lang)}</small>
          </span>
          {!done && <button className="clear icon" aria-label={t.clear} onClick={()=>pick(null)}><X/></button>}
        </> : done ? <><Timer/>{t.unanswered}</> :
          <><span className="preview empty"><MousePointer2/></span>{t.choose}</>}
      </div>
      {done ? example && <span className="example">{level?t.also:t.example} <b>{element(example)[lang]}</b></span> :
        <span className="example">{t.maxRound} · <b>{budget(round,rounds)} {t.pointShort}</b></span>}
      <div className="buttons">
        <button className="plain list" onClick={()=>open(done?round:"list")}>
          <List/>{done?t.more:t.list}
        </button>
        {done ?
          <button ref={next} className="primary" onKeyDown={event=>{if(event.repeat) event.preventDefault();}}
            onClick={event=>{if(event.detail<2) dispatch({type:"next"});}}>
            {round===rounds-1?t.finish:t.next}<ArrowRight/>
          </button> :
          <button className="primary" disabled={!chosen} onClick={()=>dispatch({type:"confirm"})}>
            {t.confirm}<ArrowRight/>
          </button>}
      </div>
    </div>
  </>;
}

export function Atlas({api,renderAccount}:{
  api?:Connection; renderAccount?:(lang:Language,sync:Sync)=>ReactNode;
}) {
  const {player,status,dispatch}=useGame(api?.id);
  const sync=useSync(api,player.history,status!=="loading",dispatch);
  const lang=player.language;
  const game=player.active ? player[player.active] : null;
  const t=messages[lang];
  const [view,setView]=useState<View>("home");
  const [modal,setModal]=useState<Modal>(null);
  const [now,setNow]=useState(0);
  const title=useRef<HTMLElement>(null);
  const day=utcDay(now);
  const stats=useMemo(()=>progress(player.history,Date.parse(day)),[player.history,day]);
  const done=game && revealed(game);
  const question=game && !summary(game) ? questionAt(game,game.round) : null;
  const loading=!now || status==="loading";

  const countdown=(!game && view==="home") || !!game?.deadline;
  useEffect(()=>{
    // Only the home countdown and active timer need frequent UI updates.
    const refresh=()=>{
      const next=Date.now();
      setNow(previous=>countdown || !previous || utcDay(previous)!==utcDay(next) ? next : previous);
    };
    refresh();
    const id=setInterval(refresh,countdown ? 500 : 1000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{clearInterval(id);document.removeEventListener("visibilitychange",refresh);};
  },[countdown]);
  useEffect(()=>{
    if(loading) return;
    if((game?.deadline && now>=game.deadline) ||
      (player.daily && !player.daily.finished && player.daily.day!==day)) dispatch({type:"tick"});
  },[game,player.daily,day,now,loading,dispatch]);
  useEffect(()=>{document.documentElement.lang=lang;},[lang]);
  useEffect(()=>{
    if(status==="conflict" || done) setModal(null);
  },[status,done]);
  useEffect(()=>{
    if(loading) return;
    window.scrollTo(0,0);
    title.current?.focus({preventScroll:true});
  },[view,player.active,game?.round,loading]);

  function go(destination:View) {
    if(game) dispatch({type:"home"});
    setView(destination);
    setModal(null);
  }
  function free(settings:Settings) {
    const deck=!player.free && settings===defaults ? [11,4,6,2,17] :
      deal(Math.random,settings,player.free?.deck[0]);
    dispatch({type:"free",settings,deck});
    setView("home");
  }
  const restart=game && game.mode==="free" ? ()=>free(game.settings) :
    game && player.daily?.day===game.day ? ()=>dispatch({type:"practice"}) : null;
  return <div className="atlas" inert={loading}>
    <header>
      <button className="brand" aria-label={`118 · ${t.home}`} onClick={()=>go("home")}>
        <span className="logo">118</span>{game && <em>{t.slogan}</em>}
      </button>
      <nav>
        {game ? <>
          <span className="points" aria-live="polite"><Trophy/>{total(game)} / 100</span>
          <button className="plain help" onClick={()=>setModal("help")} aria-label={t.help}>
            <CircleHelp/><span>{t.help}</span>
          </button>
          <button className="icon" aria-label={t.home} onClick={()=>go("home")}><House/></button>
        </> : <>
          <button className="plain nav-link" aria-label={t.collection} aria-pressed={view==="collection"} onClick={()=>go("collection")}>
            <BookOpen/><span>{t.collection}</span>
          </button>
          <button className="plain nav-link" aria-label={t.stats} aria-pressed={view==="stats"} onClick={()=>go("stats")}>
            <ChartNoAxesColumn/><span>{t.stats}</span>
          </button>
          {api && <button className="plain user-link" aria-pressed={view==="account"} onClick={()=>go("account")}
            aria-label={lang==="es"?"Cuenta y liga":"Account and league"}>
            <CircleUserRound/><span>{lang==="es"?"Cuenta y liga":"Account and league"}</span>
            {api.id && <i className={sync.state}/>}
          </button>}
          <span className="flame" aria-label={`${t.streak} · ${stats.streak}`} title={t.streak}><Flame/>{stats.streak}</span>
        </>}
        <div className="languages" role="group" aria-label={t.language}>
          <button lang="es" aria-pressed={lang==="es"} onClick={()=>dispatch({type:"language",language:"es"})}>ES</button>
          <span aria-hidden="true">/</span>
          <button lang="en" aria-pressed={lang==="en"} onClick={()=>dispatch({type:"language",language:"en"})}>EN</button>
        </div>
      </nav>
    </header>
    {status!=="loading" && status!=="ready" && <div role="status" className="warning">{t[status]}</div>}
    <main ref={title} tabIndex={-1} aria-label={question?.prompt[lang] ?? (game?t.results:undefined)}>
      {!game && view!=="home" && <button className="plain back" onClick={()=>go("home")}><ArrowLeft/>{t.home}</button>}
      {loading ? null : game ? summary(game) ?
        <Summary game={game} lang={lang} stats={stats} review={setModal} restart={restart} configure={()=>go("setup")}/> :
        <Play game={game} lang={lang} dispatch={dispatch} now={now} open={setModal}/> :
        view==="account" ? renderAccount?.(lang,sync) :
        view==="setup" ? <Setup lang={lang} initial={player.free?.settings??defaults}
          replacing={!!player.free && !summary(player.free)} start={free}/> :
        view==="collection" ? <Collection lang={lang} stats={stats}/> :
        view==="stats" ? <Stats lang={lang} stats={stats} history={player.history}/> :
        <Home player={player} now={now} dispatch={dispatch} quick={()=>free(defaults)} configure={()=>go("setup")} help={()=>setModal("help")}/>}
    </main>
    {modal!==null && <Dialog close={()=>setModal(null)} lang={lang}
      title={modal==="help"?t.help:modal==="list" ? (game?.deadline ? t.table+" · "+secondsLeft(game,now)+" s" : t.table) : `${t.round} ${modal+1} ${t.of} ${game?.deck.length}`}>
      {modal==="help" ? <Help lang={lang} saved={status!=="memory"}/> :
        game && modal==="list" && question && !done ? <Picker q={question} lang={lang} selection={game.selected}
          allowed={game.settings.allowed} used={game.answers} pick={z=>{dispatch({type:"select",z});setModal(null);}}/> :
        game && typeof modal==="number" && modal<game.answers.length && <Review game={game} index={modal} lang={lang}/>}
    </Dialog>}
  </div>;
}
