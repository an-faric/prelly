import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { PanelProps } from "./League";

type Review = {
  questions:{id:number;mine:boolean;state:string;body:{es:string;en:string}}[];
  reports:{id:number;day:string;slot:number;qid:number;reason:string}[];
};

export function ReviewDesk({api,lang,back}:PanelProps) {
  const es=lang==="es";
  const [data,set]=useState<Review>();
  const [error,fail]=useState(false);
  const [pending,busy]=useState(false);
  const [draft,edit]=useState("");
  async function run(command:string,payload:object={}) {
    busy(true);fail(false);
    try{
      set(await api.request<Review>(command,command==="draft"?JSON.parse(draft):payload));
      if(command==="draft") edit("");
    } catch{fail(true);} finally{busy(false);}
  }
  useEffect(()=>{void api.request<Review>("review").then(set).catch(()=>fail(true));},[api]);
  return <section className="account desk">
    <button className="plain" onClick={back}><ArrowLeft/>{es?"Cuenta":"Account"}</button>
    <h1>{es?"Revisión científica":"Scientific review"}</h1>
    <p>{es?"Comprueba ambas traducciones, la fuente, todas las respuestas y sus pesos antes de aprobar. Retirar una pregunta en uso anula el reto de hoy.":"Check both translations, source, full answer set and weights before approval. Retiring a question in use voids today’s game."}</p>
    {error && <p role="alert">{es?"No se pudo completar la operación. Revisa los datos.":"Operation failed. Check the data."}</p>}
    <fieldset disabled={pending}>
      <legend>{es?"Incidencias":"Reports"}</legend>
      {data?.reports.map(r=><div key={r.id}>
        <p>{r.day} · Q{r.qid} · {r.reason}</p>
        <button onClick={()=>run("resolve",{id:r.id})}>{es?"Resolver":"Resolve"}</button>
        <button onClick={()=>{if(confirm(es?"¿Anular esta fecha para todos?":"Void this day for everyone?")) void run("void",{day:r.day});}}>
          {es?"Anular reto":"Void challenge"}</button>
      </div>)}
      <label>{es?"Nueva pregunta en JSON":"New question as JSON"}
        <textarea value={draft} onChange={e=>edit(e.target.value)}/></label>
      <button disabled={!draft} onClick={()=>run("draft")}>{es?"Enviar a revisión":"Submit for review"}</button>
      {data?.questions.map(q=><details key={q.id}>
        <summary>Q{q.id} · {q.state==="pending" ? (es?"Pendiente":"Pending") : (es?"Aprobada":"Approved")} · {q.body[lang]}</summary>
        <pre>{JSON.stringify(q.body,null,2)}</pre>
        {q.state==="pending" && !q.mine && <button onClick={()=>run("approve",{id:q.id})}>{es?"Aprobar":"Approve"}</button>}
        <button onClick={()=>{if(confirm(es?"¿Retirar esta pregunta?":"Retire this question?")) void run("retire",{id:q.id});}}>{es?"Retirar":"Retire"}</button>
      </details>)}
    </fieldset>
  </section>;
}
