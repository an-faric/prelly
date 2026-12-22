import { describe, expect, it } from "vitest";
import { elements } from "../../src/content/elements";
import { questionById, questions } from "../../src/content/questions";
import { defaults, deal, isGame, playable, revealed, start, total, transition as step, type Game, type PlayAction } from "../../src/domain/game";
import { score, tier } from "../../src/domain/scoring";
import reference from "./reference.json";

describe("catalogue", () => {
  it("preserves atomic number, symbol, period, group and all 118 distinct coordinates", () => {
    expect(elements).toHaveLength(118);
    expect(new Set(elements.map(e => e.symbol)).size).toBe(118);
    expect(new Set(elements.map(e => [e.row, e.column].join())).size).toBe(118);
    elements.forEach((e, i) => {
      expect(e.z).toBe(i + 1);
      expect([e.symbol, e.period, e.group]).toEqual(reference.positions[i]);
      expect([e.row, e.column]).toEqual(e.z >= 57 && e.z <= 71 ? [8, e.z - 54] :
        e.z >= 89 && e.z <= 103 ? [9, e.z - 86] : [e.period, e.group]);
      expect(e.es && e.en).toBeTruthy();
    });
  });
  it("has 100 unique questions", () => {
    expect(questions.length).toBe(100);
    expect(new Set(questions.map(q => q.id)).size).toBe(100);
  });
  it.each(questions)("Q$id matches the independent full solution set", q => {
    expect(q.valid).toEqual(reference.answers[q.id - 1]);
    expect(q.valid.length).toBeGreaterThan(1);
    expect(q.weights).toHaveLength(q.valid.length);
    expect(q.weights.every(w => w > 0 && Number.isInteger(w))).toBe(true);
    for (const lang of ["es", "en"] as const) {
      expect(q.prompt[lang].length).toBeGreaterThan(10);
      expect(q.explanation[lang].length).toBeGreaterThan(30);
    }
    for (const e of elements) {
      expect(score(q, e.z, [], 20) > 0).toBe(q.valid.includes(e.z));
    }
  });
});

describe("scoring", () => {
  it("reproduces the editorial group 17 example, including a different score for oxygen in different contexts", () => {
    const q = questionById(4);
    expect(q.valid.map(z => score(q, z, [], 20))).toEqual([4, 4, 8, 12, 16, 20]);
    expect(score(q, 8, [], 20)).toBe(0);
    expect(score(questionById(2), 8, [], 20)).toBe(8);
    expect(score(questionById(5), 8, [], 20)).toBe(4);
  });
  it("uses inclusive lower bounds, without rounding at tier boundaries", () => {
    for (const [w, result] of [[150,1],[149,2],[100,2],[99,3],[60,3],[59,4],[30,4],[29,5]]) {
      expect(tier({ ...questionById(16), weights: [w, 200-w] }, 35)).toBe(result);
    }
  });
  it("assigns the same tier for uniform probabilities, regardless of K", () => {
    for (const q of questions) expect(tier({ ...q, weights: q.valid.map(() => 1) }, q.valid[0])).toBe(2);
  });
});

describe("state machine", () => {
  const transition = (g:Game, action:PlayAction) => step(g, action, 2);
  it("replays the planning example and prevents changes after commitment", () => {
    let g = start([2,4,3,6,1], defaults, "free", 1);
    const picks = [8,53,30,26,74];
    for (let i=0; i<5; i++) {
      expect(transition(g, { type:"confirm" })).toBe(g);
      for (const z of [...g.answers, 0, 119, -1, 1.1]) expect(transition(g,{ type:"select", z })).toBe(g);
      g = transition(g, { type:"select", z:17 });
      g = transition(g, { type:"select", z:picks[i] });
      expect(isGame(g)).toBe(true);
      g = transition(g, { type:"confirm" });
      expect(transition(g, { type:"confirm" })).toBe(g);
      expect(transition(g, { type:"select", z:1 })).toBe(g);
      expect(isGame(g)).toBe(true);
      expect(revealed(g)).toBe(true);
      expect(total(g)).toBe([8,20,20,24,44][i]);
      g = transition(g, { type:"next" });
      expect(transition(g, { type:"next" })).toBe(g);
    }
    expect(g.answers).toEqual(picks);
    expect(isGame(g)).toBe(true);
    expect(start(g.deck,defaults,"free",1).answers).toEqual([]);
  });
  it("rejects malformed or contradictory saved data", () => {
    const g = start([11,4,6,2,17], defaults, "free", 1);
    for (const value of [undefined, [], { ...g, deck:[0,1,2,3,4] },{ ...g, round:6 },
      { ...g, round:2, answers:[1,1] }, { ...g, answers:[1], selected:2 }, { ...g, mode:"fr" }, { ...g, day:"2026-02-31" }, { ...g, day:"2026-99-99" }])
      expect(isGame(value)).toBe(false);
  });
  it("rejects duplicates, unknown IDs and impossible orders", () => {
    for (const deck of [[2,2,2,2,2],[2,4,3,6,16],[0,2,3,4,5],[]]) {
      expect(playable(deck)).toBe(false);
      expect(() => start(deck,defaults,"free",1)).toThrow();
    }
  });
  it("guarantees at least one choice under worst-case consumption for each prefix", () => {
    let seed = 118;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const seen = new Set<number>();
    for (let run = 0; run < 1500; run++) {
      const deck = deal(random, defaults, 11);
      expect(playable(deck)).toBe(true);
      expect(deck[0]).not.toBe(11);
      deck.forEach((id, i) => {
        seen.add(id);
        const q = questionById(id);
        const worst = new Set(q.valid.slice(0, i));
        expect(q.valid.some(z => !worst.has(z))).toBe(true);
      });
    }
    expect(seen.size).toBe(100);
  });
});
