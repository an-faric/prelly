import { elements } from "../content/elements";
import { questions, questionById, type Topic, type Hidden, type Question } from "../content/questions";
import { budget, score, tier } from "./scoring";

export const lengths = [3, 5, 10];
export const clocks = [0, 30, 60, 90];
export const topics = [...new Set(questions.map(q => q.topic))];
export const domain = elements.map(e => e.z);
export const aids: Hidden[] = ["name", "number", "symbol", "mass", "family", "group", "period"];
export type Settings = {
  length: number;
  seconds: number;
  level: number;
  topics: Topic[];
  allowed: number[];
  hide: Hidden[];
};

export const defaults: Settings = {
  length: 5, seconds: 0, level: 0, topics: [], allowed: domain, hide: ["mass"],
};
export type Mode = "free" | "daily" | "practice";
export type Game = {
  edition: string;
  mode: Mode;
  day: string;
  settings: Settings;
  deck: number[];
  round: number;
  answers: number[]; // Zero represents a timeout, never a used element.
  selected: number | null;
  deadline: number | null;
  finished: number | null;
};

const distinct = <T>(a: T[]) => new Set(a).size === a.length;
function subset<T>(a: T[], all: T[]) {
  return Array.isArray(a) && distinct(a) && Array.from(a).every(x => all.includes(x));
}
export function validSettings(s: Settings) {
  return !!s && lengths.includes(s.length) && clocks.includes(s.seconds) &&
    [0,1,2,3,4].includes(s.level) && subset(s.allowed, domain) &&
    subset(s.topics, topics) && subset(s.hide, aids);
}

function eligible(q: Question, s: Settings) {
  return (!s.level || s.level === q.level) && (!s.topics.length || s.topics.includes(q.topic));
}

export function restrict(q: Question, s: Settings): Question {
  const indices = q.valid.map((_, i) => i).filter(i => s.allowed.includes(q.valid[i]));
  const hidden = [...new Set([...q.hidden, ...s.hide])];
  // Keep the question's own veto if a preference would hide both identifiers.
  if (hidden.includes("number") && hidden.includes("symbol")) {
    hidden.splice(hidden.indexOf(q.hidden.includes("number") ? "symbol" : "number"), 1);
  }
  if (hidden.includes("symbol") && hidden.includes("name")) hidden.splice(hidden.indexOf("name"),1);
  if (q.hidden.includes("number") && !hidden.includes("mass")) hidden.push("mass");
  return { ...q, hidden, valid: indices.map(i => q.valid[i]), weights: indices.map(i => q.weights[i]) };
}

export function playable(deck: number[], s = defaults) {
  return Array.isArray(deck) && deck.length === s.length && distinct(deck) &&
    Array.from(deck).every((id, i) => {
      const q = questionById(id);
      return !!q && eligible(q, s) && restrict(q, s).valid.length >= Math.max(2, i + 1);
    });
}

function candidates(s: Settings) {
  return questions.filter(q => eligible(q, s)).map(q => restrict(q, s)).filter(q => q.valid.length >= 2);
}

export function feasibleLengths(s: Settings) {
  const sorted = candidates(s).sort((a, b) => b.valid.length - a.valid.length);
  return lengths.filter(n => sorted.length >= n && sorted.slice(0, n).every((q,i) => q.valid.length >= n - i));
}

export function deal(random: () => number, s = defaults, previousFirst?: number) {
  const pool = candidates(s);
  const deck: Question[] = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const choices = pool.filter(q => !deck.includes(q) && q.valid.length >= i + 1);
    if (!choices.length) throw new Error("Insufficient question bank");
    const fresh = choices.filter(q => i > 0 || q.id !== previousFirst);
    const options = fresh.length ? fresh : choices;
    const preferred = options.filter(q => {
      if (!s.level && i === 0) return q.level === 1;
      if (!s.level && q.level > 2 && deck.some(d => d.level > 2)) return false;
      return !deck.some(d => d.topic === q.topic);
    });
    const final = preferred.length ? preferred : options;
    deck.unshift(final[Math.floor(random() * final.length)]);
  }
  return deck.map(q => q.id);
}

export const utcDay = (now: number) => new Date(now).toISOString().slice(0, 10);
export const edition = "2.0";
export function dailyDeck(day: string) {
  // A deterministic draw shared across browsers and both languages.
  let seed = Number(day.replaceAll("-", "")) + 118;
  // Advance past the highly correlated first values of consecutive dates.
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i=0; i<5; i++) next();
  return deal(next);
}

export function start(deck: number[], s: Settings, mode: Mode, now: number): Game {
  if (!validSettings(s) || !playable(deck, s)) throw new Error("Invalid deck");
  return { edition, deck, settings:s, mode, day:utcDay(now), round:0, answers:[], selected:null,
    deadline:s.seconds ? now + 1000*s.seconds : null, finished:null };
}

export const revealed = (g: Game) => g.answers.length > g.round;
export const summary = (g: Game) => g.round === g.deck.length;
export const questionAt = (g: Game, i: number) => restrict(questionById(g.deck[i]), g.settings);
export const awarded = (g: Game, i: number, z = g.answers[i]) =>
  score(questionAt(g, i), z, g.answers.slice(0, i), budget(i, g.deck.length));
export const total = (g: Game) => g.answers.reduce((sum, _, i) => sum + awarded(g, i), 0);
export const hits = (g: Game) => g.answers.filter((z, i) => tier(questionAt(g,i), z)).length;

export type PlayAction = { type: "select"; z: number | null } | { type: "confirm" } |
  { type: "next" } | { type: "tick" };

export function transition(g: Game, action: PlayAction, now: number): Game {
  if (summary(g)) return g;
  if (revealed(g)) {
    if (action.type !== "next") return g;
    const deadline = g.settings.seconds && !g.finished ? now + g.settings.seconds*1000 : null;
    return { ...g, round:g.round + 1, selected:null, deadline };
  }
  const timedOut = g.deadline !== null && now >= g.deadline;
  if (timedOut || (action.type === "confirm" && g.selected !== null)) {
    const answer = timedOut ? 0 : g.selected!;
    const answers = [...g.answers, answer];
    return { ...g, answers, selected:answer || null, deadline:null,
      finished:answers.length === g.deck.length ? now : null };
  }
  if (action.type === "select") {
    const z = action.z;
    if (z !== null && (!g.settings.allowed.includes(z) || g.answers.includes(z))) return g;
    return { ...g, selected:z };
  }
  return g;
}

const timestamp = (value:unknown) => typeof value==="number" && Number.isFinite(new Date(value).getTime());
export function isGame(value: unknown): value is Game {
  const g = value as Game;
  if (!g || g.edition !== edition || !validSettings(g.settings) || !playable(g.deck, g.settings) ||
      !["free", "daily", "practice"].includes(g.mode) || !/^\d{4}-\d\d-\d\d$/.test(g.day) ||
      !timestamp(Date.parse(g.day)) || utcDay(Date.parse(g.day)) !== g.day ||
      !Array.isArray(g.answers) || !Number.isInteger(g.round) || g.round < 0 || g.round > g.deck.length) return false;
  const played = g.answers.filter(Boolean);
  if (!distinct(played) || !Array.from(g.answers).every(z => g.settings.allowed.includes(z) ||
      (z === 0 && g.settings.seconds > 0))) return false;
  if (g.answers.length < g.round || g.answers.length > Math.min(g.round + 1, g.deck.length)) return false;
  if (g.answers.length === g.deck.length ? !timestamp(g.finished) : g.finished !== null) return false;
  const timed = g.settings.seconds && !revealed(g) && !summary(g);
  if (timed ? !timestamp(g.deadline) : g.deadline !== null) return false;
  if (revealed(g)) return (g.answers[g.round] || null) === g.selected;
  return g.selected === null || (!summary(g) && g.settings.allowed.includes(g.selected) && !played.includes(g.selected));
}
