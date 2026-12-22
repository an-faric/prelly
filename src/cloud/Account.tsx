import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ArrowRight, Cloud, LogOut, Mail, RefreshCw, Trophy } from "lucide-react";
import type { Language } from "../content/questions";
import { element } from "../content/elements";
import { messages } from "../i18n";
import type { Connection, Profile, Sync } from "./sync";
import { League } from "./League";
import { ReviewDesk } from "./ReviewDesk";

type Props={lang:Language;api:Connection;sync:Sync;client:SupabaseClient;google:boolean};
type Row={alias:string;points:number;hits:number;days:number;place:number};

function Login({lang,client,google}:Props) {
  const es=lang==="es";
  const [email,setEmail]=useState("");
  const [state,set]=useState<"new"|"waiting"|"sent"|"error">("new");
  async function begin(provider:"email"|"google") {
    set("waiting");
    const redirectTo=location.origin+location.pathname;
    try {
      const {error}=provider==="google"
        ? await client.auth.signInWithOAuth({provider,options:{redirectTo}})
        : await client.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:redirectTo}});
      if(error) throw error;
      if(provider==="email") set("sent");
    } catch {set("error");}
  }
  return <section className="account login">
    <div className="eyebrow"><Cloud/>118 · {es?"Cuenta":"Account"}</div>
    <h1>{es?"Tu progreso, allá donde juegues.":"Take your progress with you."}</h1>
    <p>{es?"Guarda tu colección entre dispositivos y participa en la liga. Tu perfil empieza en privado.":"Sync your collection across devices and join the league. Your profile starts private."}</p>
    <form onSubmit={e=>{e.preventDefault();void begin("email");}}>
      <label>{es?"Correo electrónico":"Email"}<input type="email" required autoComplete="email" value={email}
        onChange={e=>{setEmail(e.target.value);set("new");}}/></label>
      <button disabled={state==="waiting" || state==="sent"} className="primary"><Mail/>{es?"Recibir enlace de acceso":"Send me a sign-in link"}</button>
      {google && <button className="outline" type="button" disabled={state==="waiting"} onClick={()=>begin("google")}>{es?"Continuar con Google":"Continue with Google"}</button>}
      <p role="status">{state==="sent" ? es?"Abre el enlace de tu correo en este navegador.":"Open the link in your email in this browser." :
        state==="error" ? es?"No se pudo iniciar el acceso. Inténtalo más tarde.":"Sign-in failed. Try again later." : ""}</p>
    </form>
  </section>;
}

function Rankings({api,lang,profile}:{api:Connection;lang:Language;profile:Profile}) {
  const [period,choose]=useState("day");
  const [rows,setRows]=useState<Row[]|null>(null);
  const [error,setError]=useState(false);
  const t=messages[lang];
  const es=lang==="es";
  useEffect(()=>{
    let stale=false;
    setRows(null);setError(false);
    api.request<Row[]>("board",{period}).then(data=>{if(!stale) setRows(data);})
      .catch(()=>{if(!stale) setError(true);});
    return ()=>{stale=true;};
  },[api,period,profile]);
  return <section className="ranking">
    <h2>{es?"Clasificación":"Leaderboard"}</h2>
    <fieldset><legend className="sr">{es?"Periodo":"Range"}</legend>
      {["day","week","all"].map((key,i)=><button key={key} aria-pressed={period===key}
        onClick={()=>choose(key)}>{(es?["Hoy","Semana","Histórica"]:["Today","Week","All time"])[i]}</button>)}
    </fieldset>
    {rows?.length ? <table>
      <thead><tr><th>#</th><th>Alias</th><th>{t.days}</th><th>{t.hits}</th><th>{t.pointShort}</th></tr></thead>
      <tbody>{rows.map(row=><tr key={row.alias} className={row.alias===profile.alias?"mine":""}>
        <td>{row.place}</td><td>{row.alias}</td><td>{row.days}</td><td>{row.hits}</td><td>{row.points}</td></tr>)}</tbody>
    </table> : <p>{error ? (es?"No se pudo consultar la liga.":"League unavailable.") :
      rows ? (es?"Aún no hay resultados visibles.":"No visible results yet.") : "…"}</p>}
    <p className="note">{es?"Se suman los puntos de los retos oficiales. Desempata el total de aciertos. Si coinciden, se comparte puesto. Semana desde el lunes UTC.":"Official daily scores are added. Hits break ties, then players share the rank. Weeks start Monday UTC."}</p>
  </section>;
}

export function Account(props:Props) {
  const {client,api,sync,lang}=props;
  const {profile:p,state}=sync;
  const es=lang==="es";
  const [tab,go]=useState<"main"|"league"|"review">("main");
  const [notice,setNotice]=useState("");
  if(!api.id) return <Login {...props}/>;
  if(tab==="league") return <League lang={lang} api={api} reload={sync.reload} back={()=>go("main")}/>;
  if(tab==="review" && p?.reviewer) return <ReviewDesk api={api} lang={lang} back={()=>go("main")}/>;
  const saved=state==="saved";
  const failed=state==="retry";
  return <section className="account">
    <div className="page-title"><h1>{p?.alias??(es?"Mi cuenta":"My account")}</h1>
      <button className="plain" onClick={async()=>{
        const {error}=await client.auth.signOut({scope:"local"});
        if(error) setNotice(es?"No se pudo cerrar la sesión.":"Could not sign out.");
      }}><LogOut/>{es?"Cerrar sesión":"Sign out"}</button>
    </div>
    <div className="sync-row">
      <span role="status"><Cloud/>{saved ? es?"Sincronizado":"Synced" : failed ?
        es?"Sin conexión con tu cuenta":"Account unavailable" : es?"Sincronizando…":"Syncing…"}</span>
      <button className="plain" onClick={sync.reload} disabled={state==="saving"}><RefreshCw/>{es?"Actualizar":"Refresh"}</button>
    </div>
    {p && <>
      {!p.reviewer && <div className="league-banner">
        <div><h2>{es?"Liga diaria":"Daily league"}</h2>
          <p>{es?"Cinco rondas. Un intento por cuenta hasta las 00:00 UTC. Solo esta partida cuenta para la clasificación.":"Five rounds. One attempt per account until 00:00 UTC. Only this game counts for rankings."}</p></div>
        <button className="primary" onClick={()=>go("league")}><Trophy/>{p.results[0]?.day===p.today?
          (es?"Ver resultado":"View result"):(es?"Entrar en la liga":"Enter league")}<ArrowRight/></button>
      </div>}
      <div className="cloud-columns">
        <Rankings api={api} profile={p} lang={lang}/>
        <div>
          <h2>{es?"Privacidad":"Privacy"}</h2>
          {p.educational || p.reviewer ? <p>{es?"Este perfil queda fuera de la clasificación.":"This account is excluded from rankings."}</p> :
          <label className="consent"><input type="checkbox" checked={sync.consent??p.visible} disabled={!saved}
            onChange={e=>sync.setConsent(e.target.checked)}/>
            {es?"Mostrar mi alias y mis resultados de liga en la clasificación.":"Show my alias and league results on the leaderboard."}</label>}
          <h2>{es?"Progreso personal":"Personal progress"}</h2>
          <p>{es?"Se sincronizan tus partidas locales terminadas, incluidos los logros y la colección. Puedes añadir el historial de invitado de este navegador.":"Completed local games sync with your achievements and collection. You can add this browser’s guest history."}</p>
          <button className="outline" disabled={!saved} onClick={async()=>{
            try {const count=await sync.importGuest();
              setNotice(count?(es?"Historial revisado. Las partidas repetidas se omiten.":"History checked. Duplicates are skipped."):
                es?"No hay partidas de invitado.":"No guest games found.");
            } catch {setNotice(es?"No se pudo leer el historial.":"Could not read history.");}
          }}>{es?"Importar historial de invitado":"Import guest history"}</button>
        </div>
      </div>
      <h2>{es?"Historial de liga":"League history"}</h2>
      {!p.results.length && <p>{messages[lang].empty}</p>}
      {p.results.map(g=><div key={g.day} className="online-result"><span>{g.day}</span>
        <span>{g.elements.map(z=>element(z).symbol).join(" · ")}</span>
        <span>{g.hits}/5 {messages[lang].hits}</span><b>{g.points}/100</b></div>)}
      {p.reviewer && <button className="outline" onClick={()=>go("review")}>{es?"Revisión científica":"Scientific review"}</button>}
    </>}
    <p role="status">{notice}</p>
  </section>;
}
