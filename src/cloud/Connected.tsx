"use client";

import { createClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { Atlas } from "../ui/Atlas";
import { Account } from "./Account";
import type { Connection } from "./sync";

export function Connected({url,publicKey,google}:{url:string;publicKey:string;google:boolean}) {
  const [client]=useState(()=>createClient(url,publicKey,{auth:{flowType:"pkce"}}));
  const [account,setAccount]=useState<string|null>();
  useEffect(()=>{
    const {data}=client.auth.onAuthStateChange((_event,session)=>setAccount(session?.user.id??null));
    return ()=>data.subscription.unsubscribe();
  },[client]);
  const api=useMemo<Connection>(()=>({
    id:account??null,
    async request<T>(command:string,payload:object={}):Promise<T> {
      if(!account) throw new Error("signed_out");
      const {data,error}=await client.rpc("atlas",{command,payload:{...payload,account}});
      if(error) throw error;
      return data as T;
    },
  }),[client,account]);
  if(account===undefined) return <div className="loading-cloud" role="status">118…</div>;
  return <Atlas key={account??"guest"} api={api} renderAccount={(lang,sync)=>
    <Account lang={lang} client={client} api={api} sync={sync} google={google}/>}/>;
}
