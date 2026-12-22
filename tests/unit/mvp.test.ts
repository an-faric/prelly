import { describe, expect, it } from "vitest";
import cards from "../../src/content/cards.json";
import { elements } from "../../src/content/elements";
import { questions, questionById } from "../../src/content/questions";
import {
  awarded, dailyDeck, deal, defaults, domain, feasibleLengths, hits, isGame, lengths, playable, questionAt,
  restrict, start, topics, total, transition, utcDay, type Game, type Settings,
} from "../../src/domain/game";
import { budget, score, tier } from "../../src/domain/scoring";
import {
  empty, experience, isPlayer, mastery, migrate, progress, recordKey, reducePlayer, type Player,
} from "../../src/domain/player";

const today=Date.parse("2026-03-19T00:00:00Z");
const day=86400000;
function sequence(seed:number) {
  return ()=>(seed=seed*16807%2147483647)/2147483647;
}
function best(g:Game) {
  const q=questionAt(g,g.round);
  return q.valid.filter(z=>!g.answers.includes(z)).sort((a,b)=>tier(q,b)-tier(q,a))[0];
}
function finish(p:Player,now=today) {
  for (let i=0;i<p[p.active!]!.deck.length;i++) {
    p=reducePlayer(p,{type:"select",z:best(p[p.active!]!)},now);
    p=reducePlayer(p,{type:"confirm"},now);
    p=reducePlayer(p,{type:"next"},now);
  }
  return p;
}

describe("score out of 100",()=>{
  it("uses integer budgets and rescales when the highest tier is spent",()=>{
    expect([0,1,2].map(i=>budget(i,3))).toEqual([33,34,33]);
    const q=questionById(4);
    expect(score(q,85,[],20)).toBe(16);
    expect(score(q,85,[117],20)).toBe(20);
    expect(score(q,117,[117],20)).toBe(0);
    expect(score(q,0,[],20)).toBe(0);
    expect(score({...q,weights:q.valid.map(()=>1)},9,[],20)).toBe(20);
  });
  it.each(lengths)("can reach exactly 100 on %i rounds without a higher possible result",length=>{
    const random=sequence(length);
    for(let i=0;i<80;i++) {
      const s={...defaults,length,level:i%5};
      let g=start(deal(random,s),s,"free",today);
      for(let j=0;j<length;j++) {
        const cap=budget(j,length);
        for(const z of questionAt(g,j).valid) expect(awarded(g,j,z)).toBeLessThanOrEqual(cap);
        g=transition(g,{type:"select",z:best(g)},today);
        g=transition(g,{type:"confirm"},today);
        expect(awarded(g,j)).toBe(cap);
        g=transition(g,{type:"next"},today);
      }
      expect(hits(g)).toBe(length);
      expect(total(g)).toBe(100);
      expect(isGame(g)).toBe(true);
    }
  });
});

describe("free play",()=>{
  it("never promises an impossible duration across groups, periods, topics and levels",()=>{
    const random=sequence(42);
    const subsets=[domain,domain.slice(0,20),
      ...[...Array(18)].map((_,i)=>elements.filter(e=>e.group===i+1).map(e=>e.z)),
      ...[...Array(7)].map((_,i)=>elements.filter(e=>e.period===i+1).map(e=>e.z))];
    for(const allowed of subsets) for(const level of [0,1,2,3,4]) for(const filter of [[],...topics.map(t=>[t]),topics.slice(1,4)]) {
      const s:Settings={...defaults,allowed,level,topics:filter};
      const eligible=questions.filter(q=>(!level||q.level===level)&&(!filter.length||filter.includes(q.topic)));
      const possible=feasibleLengths(s);
      for(const length of lengths) {
        const enough=Array.from({length},(_,i)=>eligible.filter(q=>
          q.valid.filter(z=>allowed.includes(z)).length>=Math.max(2,i+1)).length>=length-i).every(Boolean);
        expect(possible.includes(length)).toBe(enough);
        if(!enough) continue;
        const settings={...s,length};
        const deck=deal(random,settings);
        expect(playable(deck,settings)).toBe(true);
        for(const [i,id] of deck.entries()) expect(restrict(questionById(id),settings).valid.length).toBeGreaterThan(i);
      }
    }
  });
  it("handles invalid domains, excluded choices and incompatible aid masks",()=>{
    expect(feasibleLengths({...defaults,allowed:[1,2]})).toEqual([]);
    expect(()=>deal(Math.random,{...defaults,allowed:[]})).toThrow();
    const s:Settings={...defaults,allowed:domain.slice(0,20),hide:["number","name"]};
    const q=restrict(questionById(1),s);
    expect(q.hidden).toEqual(["symbol"]);
    const g=start(deal(sequence(3),s),s,"free",today);
    expect(transition(g,{type:"select",z:21},today)).toBe(g);
    expect(restrict(questionById(3),{...s,hide:["symbol"]}).hidden).toContain("mass");
  });
  it("scores late confirmations as omissions, leaving the choice available",()=>{
    const s={...defaults,seconds:30,length:3};
    let g=start(deal(sequence(5),s),s,"free",today);
    const z=best(g);
    g=transition(g,{type:"select",z},today+29999);
    g=transition(g,{type:"confirm"},today+30000);
    expect(g.answers).toEqual([0]);
    expect(total(g)).toBe(0);
    expect(isGame(g)).toBe(true);
    g=transition(g,{type:"next"},today+50000);
    expect(g.deadline).toBe(today+80000);
    expect(transition(g,{type:"select",z},today+51000).selected).toBe(z);
    g=transition(g,{type:"tick"},today+80001);
    expect(g.answers).toEqual([0,0]);
    expect(isGame(g)).toBe(true);
  });
});

describe("daily challenge",()=>{
  it("has a reproducible edition, varies all positions and does not depend on locale",()=>{
    expect(dailyDeck("2026-03-19")).toEqual([36,3,53,35,83]);
    const month=Array.from({length:31},(_,i)=>dailyDeck(utcDay(today+i*day)));
    expect(month.every(deck=>playable(deck))).toBe(true);
    for(let i=0;i<5;i++) expect(new Set(month.map(deck=>deck[i])).size).toBeGreaterThan(10);
    const en=reducePlayer({...empty,language:"en"},{type:"daily"},today+day-1);
    expect(en.daily?.deck).toEqual(month[0]);
  });
  it("reopens the same result and excludes repeats from history, XP and streaks",()=>{
    let p=reducePlayer(empty,{type:"daily"},today);
    p=finish(p);
    expect(isPlayer(p)).toBe(true);
    const result=p.daily;
    p=reducePlayer(p,{type:"home"},today);
    p=reducePlayer(p,{type:"daily"},today);
    expect(p.daily).toEqual(result);
    p=finish(reducePlayer(p,{type:"practice"},today));
    expect(experience(p.practice!)).toBe(0);
    expect(p.history).toHaveLength(1);
    expect(progress(p.history,today)).toMatchObject({xp:60,streak:1,count:5,correct:5});
    expect(isPlayer(p)).toBe(true);
  });
  it("rolls an unfinished attempt into practice at midnight and creates a fresh daily",()=>{
    let p=reducePlayer(empty,{type:"daily"},today-1);
    const deck=p.daily!.deck;
    p=reducePlayer(p,{type:"select",z:1},today-1);
    p=reducePlayer(p,{type:"confirm"},today);
    expect(p.active).toBe("practice");
    expect(p.practice?.answers).toEqual([1]);
    expect(p.practice?.deck).toEqual(deck);
    p=reducePlayer(p,{type:"daily"},today);
    expect(p.daily?.deck).not.toEqual(deck);
    expect(p.history).toHaveLength(0);
  });
  it("records the final answer before the recap and protects completed streaks",()=>{
    let p=empty;
    for(let i=0;i<7;i++) p=finish(reducePlayer(p,{type:"daily"},today+i*day),today+i*day);
    const stats=progress(p.history,today+7*day);
    expect(stats.streak).toBe(7);
    expect(stats.bestStreak).toBe(7);
    expect(stats.medals[5]).toBe(true);
    expect(progress(p.history,today+8*day)).toMatchObject({streak:0,bestStreak:7});
    expect(stats.level).toBe(5);
    expect(stats.records.size).toBe(1);
    expect(stats.records.get(recordKey(p.daily!))).toBe(100);
  });
});

describe("collection and persistence",()=>{
  it("covers every element and keeps a distinct bilingual fact per card",()=>{
    expect(new Set(questions.flatMap(q=>q.valid)).size).toBe(118);
    expect(questions.flatMap(q=>q.valid)).toHaveLength(665);
    expect(cards.map(e=>e.z)).toEqual(domain);
    for(const lang of ["en","es"] as const) expect(new Set(cards.map(e=>e[lang])).size).toBe(118);
    expect(cards.every(e=>e.configuration && e.block && e.phase && (e.mass===null||e.mass>0))).toBe(true);
  });
  it("requires different prompts and three topics for the highest mastery",()=>{
    const rank=(ids:number[])=>mastery({hits:15,last:today,questions:new Set(ids)});
    expect(mastery()).toBe(0);
    expect(rank([1,1,1])).toBe(1);
    expect(rank([1,2,3])).toBe(2);
    expect(rank([1,2,3,4,5])).toBe(3);
    expect(rank([31,32,33,34,35,36,37,38,39,40])).toBe(3);
    expect(rank([1,2,3,4,5,6,7,8,9,10])).toBe(4);
  });
  it("migrates valid earlier answers, rejects malformed snapshots and separates records by settings",()=>{
    const old={deck:[11,4,6,2,17],language:"en",answers:[15,53,30,8,2],selected:null,round:5};
    const p=migrate(old,today)!;
    expect(isPlayer(p)).toBe(true);
    expect(total(p.free!)).toBe(44);
    expect(p.language).toBe("en");
    expect(migrate({...old,answers:[0,0]},today)).toBeNull();
    expect(isPlayer({...p,language:"fr"})).toBe(false);
    expect(isPlayer({...p,history:[{...p.free,answers:[1,1]}]})).toBe(false);
    const stats=progress(p.history,today);
    expect(stats.collection.get(15)?.hits).toBe(1);
    expect(stats.collection.has(2)).toBe(false);
    expect(stats.xp).toBe(50);
    expect(stats.records.has(recordKey({...p.free!,settings:{...defaults,seconds:30}}))).toBe(false);
  });
});
