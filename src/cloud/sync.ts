import { useCallback, useEffect, useRef, useState } from "react";
import { isGame, summary, type Game } from "../domain/game";
import type { Action } from "../domain/player";
import { guestHistory } from "../local/useGame";

export type Request = <T>(command:string, payload?:object)=>Promise<T>;
export type Connection = {id:string|null; request:Request};
export type Profile = {
  alias:string; visible:boolean; educational:boolean; reviewer:boolean; today:string;
  results:{day:string;points:number;hits:number;elements:number[]}[];
};
type Response = Profile & {games:Game[]};
export type Sync = ReturnType<typeof useSync>;

export function useSync(api:Connection|undefined,history:Game[],ready:boolean,dispatch:(action:Action)=>void) {
  const [profile,setProfile]=useState<Profile|null>(null);
  const [state,setState]=useState<"idle"|"saving"|"saved"|"retry">("idle");
  const [retry,refresh]=useState(0);
  const [consent,setConsent]=useState<boolean>();
  const known=useRef(new Set<number>());
  const send=useRef(dispatch);
  useEffect(()=>{send.current=dispatch;});
  const reload=useCallback(()=>refresh(n=>n+1),[]);
  useEffect(()=>{
    if(!api?.id) return;
    window.addEventListener("online",reload);
    window.addEventListener("focus",reload);
    return ()=>{
      window.removeEventListener("online",reload);
      window.removeEventListener("focus",reload);
    };
  },[api,reload]);
  useEffect(()=>{
    if(!api?.id || !ready) return;
    let stale=false;
    const run=async()=>{
      setState("saving");
      const outgoing=history.filter(g=>!known.current.has(g.finished!));
      const incoming:Game[]=[];
      let after=0;
      let page:Response;
      do {
        const games=outgoing.splice(0,50);
        page=await api.request<Response>("sync",{games,after,visible:consent});
        if(stale) return;
        for(const g of games) known.current.add(g.finished!);
        for(const g of page.games) {
          if(!isGame(g)||!summary(g)||g.mode==="practice") continue;
          incoming.push(g);
          known.current.add(g.finished!);
        }
        if(page.games.length) after=page.games.at(-1)!.finished!;
      } while(page.games.length===100 || outgoing.length);
      setProfile(page);
      setConsent(undefined);
      send.current({type:"merge",history:incoming});
      setState("saved");
    };
    void run().catch(()=>{if(!stale) setState("retry");});
    return ()=>{stale=true;};
  },[api,ready,history,retry,consent]);
  async function importGuest() {
    const games=await guestHistory();
    send.current({type:"merge",history:games});
    reload();
    return games.length;
  }
  return {profile,state,reload,consent,setConsent,importGuest};
}
