import { questionById, type Language } from "../content/questions";
import {
  dailyDeck, defaults, hits, isGame, questionAt, start, summary, total, transition, utcDay,
  type Game, type Mode, type PlayAction, type Settings,
} from "./game";
import { tier } from "./scoring";

export type Player = {
  language: Language;
  active: Mode | null;
  history: Game[];
} & Record<Mode, Game | null>;

export const empty: Player = {
  language:"es", active:null, history:[], daily:null, practice:null, free:null,
};

export type Action = {type:"merge";history:Game[]} | PlayAction | {type:"language"; language:Language} | {type:"home"} |
  {type:"daily"} | {type:"practice"} | {type:"resumePractice"} | {type:"resume"} |
  {type:"free"; settings:Settings; deck:number[]};

// A completed daily is final on the last answer, even before viewing the recap.
function rollover(p: Player, now: number): Player {
  if (p.daily && !p.daily.finished && p.daily.day !== utcDay(now)) {
    return { ...p, daily:null, practice:{...p.daily, mode:"practice"},
      active:p.active === "daily" ? "practice" : p.active };
  }
  return p;
}

export function reducePlayer(state: Player, action: Action, now: number): Player {
  const p = rollover(state, now);
  switch (action.type) {
    case "merge": {
      const byTime=new Map(p.history.map(g=>[g.finished,g]));
      const days=new Set(p.history.filter(g=>g.mode==="daily").map(g=>g.day));
      for(const game of action.history) {
        if(byTime.has(game.finished) || (game.mode==="daily" && days.has(game.day))) continue;
        byTime.set(game.finished,game);
        if(game.mode==="daily") days.add(game.day);
      }
      if(byTime.size===p.history.length) return p;
      const history=[...byTime.values()].sort((a,b)=>a.finished!-b.finished!);
      const daily=history.find(g=>g.mode==="daily" && g.day===utcDay(now));
      return {...p,history,daily:daily && !p.daily?.finished ? daily : p.daily};
    }
    case "language": return { ...p, language:action.language };
    case "home": return { ...p, active:null };
    case "resumePractice": return p.practice ? { ...p, active:"practice" } : p;
    case "resume": return p.free ? { ...p, active:"free" } : p;
    case "free": return { ...p, active:"free", free:start(action.deck, action.settings, "free", now) };
    case "daily": {
      const date = utcDay(now);
      const done = p.history.find(g => g.mode === "daily" && g.day === date);
      const daily = p.daily?.day === date ? p.daily : done ?? start(dailyDeck(date), defaults, "daily", now);
      return { ...p, active:"daily", daily };
    }
    case "practice": {
      if (!p.daily?.finished) return p;
      const practice = p.practice?.day === p.daily.day && !summary(p.practice) ? p.practice :
        { ...start(p.daily.deck, defaults, "practice", now), day:p.daily.day };
      return { ...p, active:"practice", practice };
    }
  }
  const slot = p.active;
  if (!slot) return p;
  const before = p[slot]!;
  const game = transition(before, action, now);
  if (game === before) return p;
  const result = { ...p, [slot]:game };
  if (game.finished && !before.finished && game.mode !== "practice") {
    result.history = [...p.history, { ...game, selected:null, round:game.deck.length }];
  }
  return result;
}

export function isPlayer(value: unknown): value is Player {
  const p = value as Player;
  return !!p && ["es","en"].includes(p.language) && Array.isArray(p.history) &&
    p.history.every(g => isGame(g) && summary(g) && g.mode !== "practice") &&
    (["daily","practice","free"] as const).every(slot => p[slot] === null ||
      (isGame(p[slot]) && p[slot].mode === slot)) &&
    (p.active === null || (["daily","free","practice"].includes(p.active) && !!p[p.active]));
}

export function migrate(value: unknown, now: number): Player | null {
  if (value === undefined || value === null) return empty;
  const old = value as Game & {language: Language};
  if (!Array.isArray(old.deck) || old.deck.length !== defaults.length) return null;
  const game: Game = { ...start([11,4,6,2,17], defaults, "free", now),
    deck:old.deck, answers:old.answers, selected:old.selected, round:old.round,
    finished:old.answers?.length === 5 ? now : null };
  if (!isGame(game) || !["es","en"].includes(old.language)) return null;
  return { ...empty, free:game, language:old.language, active:"free",
    history:game.finished ? [{ ...game, selected:null, round:5 }] : [] };
}

export const experience = (g: Game) => g.finished && g.mode !== "practice" ?
  hits(g)*10 + 2*g.deck.length : 0;

export function recordKey(g: Game) {
  const s = g.settings;
  return [g.edition, g.mode, s.length, s.level, s.seconds, [...s.topics].sort(), [...s.allowed].sort((a,b)=>a-b),
    [...s.hide].sort()].join("/");
}

export type Discovery = { hits:number; last:number; questions:Set<number> };
export function mastery(entry?: Discovery) {
  if (!entry) return 0;
  const n = entry.questions.size;
  if (n >= 10 && new Set([...entry.questions].map(id => questionById(id).topic)).size >= 3) return 4;
  return n >= 5 ? 3 : n >= 3 ? 2 : 1;
}

export function progress(history: Game[], now: number) {
  const collection = new Map<number,Discovery>();
  const records = new Map<string,number>();
  const days = new Set<string>();
  let correct = 0, count = 0, xp = 0, highest = 0, perfect = 0, bestStreak = 0;
  for (const g of history) {
    if (!g.finished || g.mode === "practice") continue;
    if (g.mode === "daily") days.add(g.day);
    xp += experience(g);
    count += g.answers.length;
    const key = recordKey(g);
    const points = total(g);
    records.set(key, Math.max(points, records.get(key) ?? 0));
    if (hits(g) === g.deck.length) perfect++;
    for (const [i,z] of g.answers.entries()) {
      const rank = tier(questionAt(g,i), z);
      if (!rank) continue;
      correct++;
      highest = Math.max(highest,rank);
      const entry = collection.get(z) ?? { hits:0, last:0, questions:new Set<number>() };
      entry.hits++;
      entry.last = g.finished;
      entry.questions.add(g.deck[i]);
      collection.set(z,entry);
    }
  }
  let streak = 0;
  const day = 86400000;
  let date = days.has(utcDay(now)) ? now : now - day;
  while (days.has(utcDay(date))) { streak++; date -= day; }
  let run = 0, previous = 0;
  for (const value of [...days].sort()) {
    const current = Date.parse(value);
    run = current - previous === day ? run + 1 : 1;
    previous = current;
    bestStreak = Math.max(run, bestStreak);
  }
  const medals = [collection.size > 0, highest >= 3, highest >= 5, perfect > 0,
    [2,10,18,36,54,86,118].every(z=>collection.has(z)), bestStreak >= 7,
    collection.size >= 20, collection.size >= 59, collection.size === 118];
  return { collection, records, streak, bestStreak, count, correct, xp, level:1 + Math.floor(xp/100), medals };
}
export type Progress = ReturnType<typeof progress>;
