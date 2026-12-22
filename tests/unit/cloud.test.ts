import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, expect, it } from "vitest";
import { questions } from "../../src/content/questions";
import { empty, reducePlayer } from "../../src/domain/player";
import { defaults } from "../../src/domain/game";

const db = new PGlite();
const uid = (n:number) => "10000000-0000-4000-8000-00000000000"+n;
const rpc = async (command:string,payload:object={}):Promise<any> =>
  (await db.query<{value:unknown}>("select public.atlas($1,$2::jsonb) value",[command,JSON.stringify(payload)])).rows[0].value;
async function login(n:number) {
  await db.exec(`reset role; set role authenticated; set request.jwt.claim.sub='${uid(n)}'`);
}
const draft = (i:number) => {
  const q=questions[i];
  return {es:q.prompt.es,en:q.prompt.en,why_es:q.explanation.es,why_en:q.explanation.en,
    source:"test only",hidden:q.hidden,weights:Object.fromEntries(q.valid.map((z,j)=>[z,q.weights[j]]))};
};
beforeAll(async()=>{
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql as
      $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
    insert into auth.users values ${[1,2,3,4,5].map(n=>`('${uid(n)}',${n===5?"null":"now()"})`).join(",")};`);
  await db.exec(readFileSync("supabase/migrations/20261222000100_atlas.sql","utf8"));
  await db.exec(`insert into atlas_private.profiles(id,reviewer)
     values ('${uid(1)}',true),('${uid(2)}',true)`);
},30000);
afterAll(async()=>{ await db.close(); });

it("denies anonymous, unconfirmed, cross-account and non-reviewer access",async()=>{
  await db.exec("set role anon");
  await expect(rpc("sync")).rejects.toThrow(/permission denied/);
  await login(5);
  await expect(rpc("sync")).rejects.toThrow(/verified_email/);
  await login(3);
  expect((await rpc("sync")).visible).toBe(false);
  await expect(rpc("sync",{account:uid(4)})).rejects.toThrow(/account_changed/);
  await expect(rpc("review")).rejects.toThrow(/reviewer/);
  await expect(db.exec("select * from atlas_private.questions")).rejects.toThrow(/permission denied/);
  await expect(db.exec("update atlas_private.attempts set points=100")).rejects.toThrow(/permission denied/);
  await expect(db.exec("select * from atlas_private.backups")).rejects.toThrow(/permission denied/);
});

it("deduplicates private backups and never trusts claimed scores",async()=>{
  const deck=[11,4,6,2,17];
  let p=reducePlayer(empty,{type:"free",settings:defaults,deck},100);
  for(const z of [1,2,3,4,5]) for(const a of [{type:"select",z},{type:"confirm"},{type:"next"}] as const)
    p=reducePlayer(p,a,101);
  const games=[{...p.history[0],points:100}];
  await login(3);
  await rpc("sync",{games});
  expect((await rpc("sync",{games})).games).toEqual(p.history);
  expect(await rpc("board")).toEqual([]);
  await login(4);
  expect((await rpc("sync",{owner:uid(3)})).games).toEqual([]);
});

it("requires a second reviewer and never sends upcoming answers",async()=>{
  await login(1);
  await expect(rpc("draft",{...draft(0),weights:{1:1,119:1}})).rejects.toThrow(/bad_weight/);
  for(const i of [0,1,2,3,5]) await rpc("draft",draft(i));
  await expect(rpc("approve",{id:1})).rejects.toThrow(/independent/);
  await login(3);
  expect((await rpc("play")).unavailable).toBe(true);
  await login(2);
  for(let id=1;id<=5;id++) await rpc("approve",{id});
  await login(3);
  const game=await rpc("play");
  expect(Object.keys(game.prompt).sort()).toEqual(["en","es","hidden"]);
  expect(game.answers).toEqual([]);
  expect(await rpc("play")).toEqual(game);
});

it("checks order, UTC, consumed elements, retries, score cap, consent and ties",async()=>{
  await login(3);
  let game=await rpc("play");
  const day=game.day;
  for(const bad of [{slot:2,z:1,day},{slot:1,z:119,day},{slot:1,z:3,day:"2000-01-01"}])
    await expect(rpc("answer",bad)).rejects.toThrow(/invalid_turn/);
  const used:number[]=[];
  for(let slot=1;slot<=5;slot++){
    const q=questions.find(q=>q.prompt.es===game.prompt.es)!;
    const z=q.valid.filter(x=>!used.includes(x)).sort((a,b)=>q.weights[q.valid.indexOf(a)]-q.weights[q.valid.indexOf(b)])[0];
    const action={slot,z,day,points:999};
    game=await rpc("answer",action);
    expect(await rpc("answer",action)).toEqual(game);
    if(slot<5) await expect(rpc("answer",{slot:slot+1,z,day})).rejects.toThrow(/invalid_turn/);
    used.push(z);
  }
  expect(game).toMatchObject({points:100,hits:5,prompt:null});
  expect(await rpc("board")).toEqual([]);
  await rpc("sync",{visible:true});
  await rpc("report",{slot:1,day,reason:"science"});
  await login(4);
  await rpc("play");
  for(let i=0;i<5;i++) await rpc("answer",{slot:i+1,z:used[i],day});
  await rpc("sync",{visible:true});
  for(const period of ["day","week","all"]) {
    const rows=await rpc("board",{period});
    expect(rows.map((r:{place:number})=>r.place)).toEqual([1,1]);
    expect(Object.keys(rows[0]).sort()).toEqual(["alias","days","hits","place","points"]);
  }
  await rpc("sync",{visible:false});
  expect(await rpc("board")).toHaveLength(1);
});

it("uses prior eligible choices, fixes the snapshot and supports voiding reports",async()=>{
  await db.exec("reset role");
  // Every slot has comparable prior observations regardless of the next random order.
  await db.exec(`set search_path=atlas_private,pg_catalog;
    insert into challenges(day) select current_date-n from generate_series(1,5) n;
    insert into profiles(id) values ('${uid(5)}') on conflict do nothing;
    insert into attempts(owner,day)
      select id,current_date-n from auth.users cross join generate_series(1,5) n;

    insert into items(day,slot,qid,tiers,sample)
      select current_date-n,s,1+((s+n)%5),'{}',0
      from generate_series(1,5) n cross join generate_series(1,5) s;
    insert into answers select ('10000000-0000-4000-8000-00000000000'||slot)::uuid,day,slot,
      (select min(key::int) from jsonb_each(body->'weights')),1,4,true from items
      join questions on qid=id where day<current_date;
    select prepare_day(current_date+1);
    reset search_path;`);
  const snapshot=async()=> (await db.query<{sample:number}>("select * from atlas_private.items where day=current_date+1 order by slot")).rows;
  const before=await snapshot();
  expect(before).toHaveLength(5);
  expect(before.every(row=>Number(row.sample)>0)).toBe(true);
  await login(1);
  const panel=await rpc("review");
  expect(panel.reports).toHaveLength(1);
  await rpc("void",{day:panel.reports[0].day});
  await rpc("resolve",{id:panel.reports[0].id});
  expect((await rpc("review")).reports).toHaveLength(0);
  expect(await rpc("board",{period:"all"})).toEqual([]);
  await db.exec("reset role; select atlas_private.prepare_day(current_date+1)");
  expect(await snapshot()).toEqual(before);
  await login(1);
  await rpc("retire",{id:1});
  await login(3);
  expect((await rpc("play")).unavailable).toBe(true);
});

it("prevents a reviewer or a school profile from enabling public results",async()=>{
  await login(2);
  await expect(rpc("sync",{visible:true})).rejects.toThrow(/check constraint/);
  await db.exec(`reset role; update atlas_private.profiles set educational=true,visible=false where id='${uid(4)}'`);
  await login(4);
  expect((await rpc("sync")).educational).toBe(true);
  await expect(rpc("sync",{visible:true})).rejects.toThrow(/check constraint/);
});

it("imports a finished guest history once while retaining any active free game",()=>{
  const deck=[11,4,6,2,17];
  const session=reducePlayer(empty,{type:"free",settings:defaults,deck},1000);
  let p=session;
  for(const z of [15,117,27,20,5]) {
    p=reducePlayer(p,{type:"select",z},1010);
    p=reducePlayer(p,{type:"confirm"},1020);
    p=reducePlayer(p,{type:"next"},1030);
  }
  const action={type:"merge",history:p.history} as const;
  const restored=reducePlayer(session,action,2000);
  expect(restored.free).toBe(session.free);
  expect(restored.history).toHaveLength(1);
  expect(reducePlayer(restored,action,2000)).toBe(restored);
});
