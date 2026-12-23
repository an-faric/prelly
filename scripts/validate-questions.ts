import {
  SEED_QUESTIONS as bank,
  SEED_SCHEDULE,
} from "../src/data/seed-questions";
import { FIFA_COUNTRY_MAP } from "../src/data/countries-fifa-211";
import assert from "node:assert/strict";
import { z } from "zod";
const text = z.object({
  es: z.string().trim().min(1),
  en: z.string().trim().min(1),
});
assert.equal(FIFA_COUNTRY_MAP.size, 211);
assert.equal(new Set(bank.map((q) => q.id)).size, 35);
for (const q of bank) {
  const result = z
    .object({
      difficulty: z.enum(["HIGH", "MEDIUM"]),
      category: z.enum([
        "PLAYERS_ACTIVE",
        "PLAYERS_HISTORICAL",
        "INTERNATIONAL_TOURNAMENTS",
        "CLUBS_TOURNAMENTS",
        "DOMESTIC_LEAGUES",
        "COACHES_RECORDS",
        "CURIOSITIES",
      ]),
      id: z.string().regex(/^FQ_\d{4}$/),
      prompt: text,
      missExplanationTemplate: text,
      verifiedSources: z.string().min(1).array().nonempty(),
      status: z.literal("APPROVED"),
      editorialRules: z.object({
        criterion: z.enum([
          "FIFA_SPORTING_NATIONALITY",
          "CLUB_ASSOCIATION",
          "NATIONAL_TEAM_ASSOCIATION",
        ]),
        includeHistoricalSuccessors: z.boolean(),
        scopeNote: text,
        cutoffDate: z.string().date(),
      }),
      validAnswers: z
        .object({
          countryCode: z.string().refine((c) => FIFA_COUNTRY_MAP.has(c)),
          justification: text,
          editorialWeight: z.number().int().min(1).max(100),
        })
        .array()
        .min(5)
        .max(30),
    })
    .safeParse(q);
  if (!result.success) throw Error(q.id + " " + result.error.message);
  const a = q.validAnswers;
  assert.equal(new Set(a.map((x) => x.countryCode)).size, a.length, q.id);
  const weights = a.map((x) => x.editorialWeight).sort((a, b) => b - a);
  assert(weights[0] / weights.at(-1)! >= 4, q.id);
  assert(
    weights[0] + weights[1] <= 0.75 * weights.reduce((a, b) => a + b) ||
      weights.filter((x) => x <= 7).length >= 2,
    q.id,
  );
}
for (const day of SEED_SCHEDULE) {
  const qs = bank.filter((q) => day.questionIds.includes(q.id));
  // At most i distinct answers can be removed before zero-based round i.
  qs.forEach((q, i) => assert(q.validAnswers.length - i > 0, q.id));
  assert.equal(new Set(qs.map((q) => q.category)).size, 5);
  assert([2, 3].includes(qs.filter((q) => q.difficulty === "HIGH").length));
}
console.log("211 federaciones · 35 preguntas · 7 tandas válidas");
