import { it, expect } from "vitest";
import {
  calculateRarity,
  computePercentile,
} from "../../src/domain/rarity-scoring";
import { search } from "../../src/domain/country-search";
import { FIFA_COUNTRIES as teams } from "../../src/data/countries-fifa-211";
import { SEED_QUESTIONS as bank } from "../../src/data/seed-questions";
import { existsSync } from "node:fs";
it("211 unique flags and six confederations", () => {
  expect(new Set(teams.map((t) => t.code)).size).toBe(211);
  for (const [k, n] of Object.entries({
    UEFA: 55,
    CAF: 54,
    AFC: 46,
    CONCACAF: 35,
    CONMEBOL: 10,
    OFC: 11,
  }))
    expect(teams.filter((t) => t.confederation === k)).toHaveLength(n);
  for (const t of teams)
    expect(existsSync("public/" + t.pixelFlagId + ".svg")).toBe(true);
});
it("multilingual search", () => {
  for (const [input, code] of Object.entries({
    arg: "ARG",
    holanda: "NED",
    "Côte d’Ivoire": "CIV",
    urss: "RUS",
    TCH: "CZE",
    espana: "ESP",
    holland: "NED",
    RFA: "GER",
  }))
    expect(search(input, "en")[0].code).toBe(code);
  expect(search("liberia", "es", "UEFA")).toEqual([]);
});
it("normalizes among available answers, including ties", () => {
  const q = bank[0];
  expect(calculateRarity(q, {}, [], "ARG").pointsAwarded).toBe(6);
  expect(calculateRarity(q, {}, [], "HUN").pointsAwarded).toBe(20);
  expect(calculateRarity(q, {}, ["HUN"], "SCO").pointsAwarded).toBe(20);
  expect(calculateRarity(q, { HUN: 200 }, [], "HUN").pointsAwarded).toBe(6);
  expect(
    calculateRarity(
      {
        ...q,
        validAnswers: q.validAnswers.map((a) => ({
          ...a,
          editorialWeight: 10,
        })),
      },
      {},
      [],
      "FRA",
    ).pointsAwarded,
  ).toBe(20);
});
it("57 point reference distribution", () => {
  const sample = [
    [280, 8, 8],
    [380, 25, 380],
    [0, 0, 0],
    [260, 15, 55],
    [310, 12, 22],
  ];
  const results = sample.map(([high, low, p]) => {
    const values = [
      high,
      low,
      p,
      ...Array(10).fill((1000 - high - low - p) / 10),
    ];
    const q = {
      ...bank[0],
      validAnswers: bank[0].validAnswers
        .slice(0, values.length)
        .map((a, i) => ({ ...a, editorialWeight: values[i] })),
    };
    return calculateRarity(q, {}, [], p ? "POR" : "JPN").pointsAwarded;
  });
  expect(results).toEqual([20, 6, 0, 14, 17]);
});
it("percentile", () => {
  expect(computePercentile(75, {}).percentile).toBe(99);
  expect(computePercentile(50, { 10: 6, 50: 2, 99: 2 }).percentile).toBe(70);
});
it("can still score 100 after locking the best available pick each round", () => {
  for (let i = 0; i < bank.length; i += 5) {
    const locked: string[] = [];
    let score = 0;
    for (const q of bank.slice(i, i + 5)) {
      const picks = q.validAnswers.filter(
        (a) => !locked.includes(a.countryCode),
      );
      const best = picks.reduce((a, b) =>
        a.editorialWeight < b.editorialWeight ? a : b,
      );
      score += calculateRarity(q, {}, locked, best.countryCode).pointsAwarded;
      locked.push(best.countryCode);
    }
    expect(score).toBe(100);
  }
});
