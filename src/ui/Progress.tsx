import { useState } from "react";
import { Award, ChevronDown, ChevronRight, Copy, Flame, Lock, RotateCcw, Share2, Trophy } from "lucide-react";
import { elements, element } from "../content/elements";
import cards from "../content/cards.json";
import { questions, type Language } from "../content/questions";
import { awarded, hits, questionAt, total, utcDay, type Game } from "../domain/game";
import { experience, mastery, recordKey, type Progress } from "../domain/player";
import { tier } from "../domain/scoring";
import { messages } from "../i18n";
import { Dialog, Review } from "./Details";
import { dateLabel } from "./Home";
import { Table } from "./Table";

type Props = { lang:Language; stats:Progress };
type RecapProps = { game:Game; lang:Language; review:(i:number)=>void };

function Recap({game,lang,review}:RecapProps) {
  const t=messages[lang];
  return <div className="recap">
    {game.answers.map((z,i)=>{
      const q=questionAt(game,i);
      const rank=tier(q,z);
      const points=awarded(game,i);
      const name=z ? element(z)[lang] : t.timeout;
      return <button key={i} onClick={()=>review(i)}
        aria-label={`${t.review} ${i+1}, ${name}, ${t.rare[rank]}, ${points} ${t.points}`}>
        <b className={rank?"hit":"miss"}>{z ? element(z).symbol : "–"}</b>
        <span>{name}<small>{q.prompt[lang]}</small></span>
        <span className="summary-tier">{t.rare[rank]}</span>
        <strong>+{points}</strong><ChevronRight/>
      </button>;
    })}
  </div>;
}

function Level({lang,stats}:Props) {
  const t=messages[lang];
  return <div className="level">
    <strong>{t.level} {stats.level}</strong>
    <progress max={100} value={stats.xp%100} aria-label={t.xp}/>
    <span>{stats.xp%100} / 100 XP</span>
  </div>;
}

export function Summary({game,lang,stats,review,restart,configure}: Props & RecapProps & {
  restart:(()=>void)|null; configure:()=>void;
}) {
  const t=messages[lang];
  const [share,setShare]=useState(false);
  const [status,setStatus]=useState("");
  const count=hits(game);
  const score=total(game);
  const daily=game.mode==="daily";
  const practice=game.mode==="practice";
  const message=`118 · ${t[game.mode]} · ${game.day} UTC\n${score}/100 ${t.points} · ${count}/${game.deck.length} ${t.hits}`;
  return <section className="summary">
    <div className="eyebrow">{t[game.mode]} · {daily ? dateLabel(game.day,lang) : t.end}</div>
    <h1>{count} {t.of} {game.deck.length} {t.hits}</h1>
    <div className="earned"><Trophy/>{score} / 100 {t.points}</div>
    <p>{score===100 ? t.top : t.outro[count===0 ? 0 : count===game.deck.length ? 2 : 1]}</p>
    {practice ? <p className="practice-note">{t.practiceOnly}</p> : <>
      <div className="performance">{t.recordFor} · {stats.records.get(recordKey(game))}/100
        <b>+{experience(game)} XP</b></div>
      <Level lang={lang} stats={stats}/>
    </>}
    <Recap game={game} lang={lang} review={review}/>
    <div className="summary-buttons">
      {daily && <button className="primary" onClick={()=>setShare(true)}><Share2/>{t.share}</button>}
      {restart && <button className={daily?"outline":"primary"} onClick={restart}>
        <RotateCcw/>{daily ? t.playAgain : t.again}</button>}
      {game.mode==="free" && <button className="outline" onClick={configure}>{t.configure}</button>}
    </div>
    {share && <Dialog title={t.share} lang={lang} close={()=>setShare(false)}>
      <p>{t.noAnswers}</p>
      <p className="reference share-message">{message}</p>
      <button className="plain" onClick={async ()=>{
        try { await navigator.clipboard.writeText(message); setStatus(t.shared); }
        catch { setStatus(t.manualCopy); }
      }}><Copy/>{t.copyResult}</button>
      <p role="status">{status}</p>
    </Dialog>}
  </section>;
}

export function Collection({lang,stats}:Props) {
  const t=messages[lang];
  const [z,setZ]=useState<number|null>(null);
  const ranks=elements.map(e=>mastery(stats.collection.get(e.z)));
  const e=z ? element(z) : null;
  const entry=z ? stats.collection.get(z) : null;
  const card=z ? cards[z-1] : null;
  const possible=z ? questions.filter(q=>q.valid.includes(z)).map(q=>q.id) : [];
  const ceiling=mastery({hits:possible.length,last:0,questions:new Set(possible)});
  return <section className="collection">
    <div className="page-title">
      <div><h1>{t.personal}</h1><p>{t.collectionInfo}</p></div>
      <div className="counter">{t.discover}<b>{stats.collection.size} / 118</b></div>
    </div>
    <Table lang={lang} onPick={setZ} ranks={ranks}/>
    <div className="rank-key">{t.ranks.map((rank,i)=><span key={i}><b>{i?"•".repeat(i):"○"}</b> {rank}</span>)}</div>
    <p className="note">{t.masteryInfo}</p>
    {e && card && <Dialog title={e[lang]} lang={lang} close={()=>setZ(null)}>
      <div className="card-title">
        <b className={e.family}>{e.symbol}</b>
        <div>{t.number} {e.z} · {t.families[e.family]}<br/>
        {e.group && <>{t.group} {e.group} · </>}{t.period} {e.period}</div>
      </div>
      {entry ? <>
        <p>{card[lang]}</p>
        <dl className="facts">
          <dt>{t.block}</dt><dd>{card.block}</dd>
          <dt>{t.phase}</dt><dd>{t.phases[card.phase as keyof typeof t.phases]}</dd>
          {card.mass!==null && <><dt>{t.mass}</dt><dd>{card.mass.toLocaleString(lang,{maximumFractionDigits:5})} u</dd></>}
          <dt>{e.z>100?t.estimatedConfig:t.configuration}</dt><dd>{card.configuration}</dd>
          <dt>{t.mastery}</dt><dd>{t.ranks[mastery(entry)]}</dd>
          <dt>{t.availableRank}</dt><dd>{t.ranks[ceiling]}</dd>
          <dt>{t.accuracy}</dt><dd>{entry.hits}</dd>
          <dt>{t.contexts}</dt><dd>{entry.questions.size} / {possible.length}</dd>
          <dt>{t.last}</dt><dd>{dateLabel(utcDay(entry.last),lang)} UTC</dd>
        </dl>
        <p className="note">{t.masteryInfo}</p><p className="note">{t.cardSource}</p>
      </> : <p className="locked"><Lock/>{t.unseen}</p>}
    </Dialog>}
  </section>;
}

export function Stats({lang,stats,history}:Props & {history:Game[]}) {
  const [size,limit]=useState(8);
  const [review,setReview]=useState<{game:Game;index:number}|null>(null);
  const t=messages[lang];
  const omissions=history.reduce((n,g)=>n+g.answers.filter(z=>!z).length,0);
  const accuracy=stats.count ? Math.round(stats.correct*100/stats.count)+" %" : "–";
  return <section className="stats">
    <div className="page-title"><h1>{t.stats}</h1><span className="flame"><Flame/>{t.streak} · {stats.streak}</span></div>
    <div className="metrics">
      {[[t.games,history.length],[t.accuracy,accuracy],[t.omissions,omissions],[t.bestStreak,stats.bestStreak],[t.xp,stats.xp]].map(([label,n])=>
        <div key={label}>{label}<b>{n}</b></div>)}
    </div>
    <Level stats={stats} lang={lang}/>
    <p className="note">{t.xpInfo}</p>
    <h2>{t.medals} · {stats.medals.filter(Boolean).length}/{stats.medals.length}</h2>
    <div className="medals">
      {t.badges.map((name,i)=><div key={i} className={stats.medals[i]?"won":""}>
        {stats.medals[i]?<Award aria-label={t.unlocked}/>:<Lock aria-label={t.locked}/>}
        <div><b>{name}</b><p>{t.goals[i]}</p></div>
      </div>)}
    </div>
    <h2>{t.history}</h2>
    {!history.length && <p>{t.empty}</p>}
    {history.slice(-size).reverse().map((g,i)=>{
      const s=g.settings;
      const label=[t.levels[s.level],s.seconds?s.seconds+" s":t.unlimited,
        s.allowed.length+" "+t.elements.toLowerCase(),...s.topics.map(topic=>t.topics[topic])].join(" · ");
      return <details key={history.length-i}>
        <summary><span>{t[g.mode]}<small>{dateLabel(utcDay(g.finished!),lang)} UTC</small></span>
          <span>{hits(g)}/{s.length} {t.hits}</span><b>{total(g)}/100</b><ChevronDown/></summary>
        <p>{label}</p>
        <p>{t.recordFor} · {stats.records.get(recordKey(g))}/100</p>
        <Recap lang={lang} game={g} review={index=>setReview({game:g,index})}/>
      </details>;
    })}
    {history.length>size && <button className="plain" onClick={()=>limit(size+8)}>{t.loadMore}</button>}
    <p className="note">{t.personalInfo}</p>
    {review && <Dialog lang={lang} title={`${t.round} ${review.index+1}`} close={()=>setReview(null)}>
      <Review lang={lang} {...review}/>
    </Dialog>}
  </section>;
}
