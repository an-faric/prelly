import "./validate-questions";
import { SEED_QUESTIONS, SEED_SCHEDULE } from "../src/data/seed-questions";
import { today, db, challenge, offset } from "../src/server/db";
import { z } from "zod";
async function seed() {
  const start = z
    .string()
    .date()
    .parse(
      process.argv.find((v) => v.startsWith("--start-date="))?.split("=")[1] ||
        today(),
    );
  await db.runTransaction(async (tx) => {
    const refs = SEED_QUESTIONS.map((q) => db.doc("questions/" + q.id));
    const days = SEED_SCHEDULE.map((_, i) => challenge(offset(start, i)));
    const snapshots = await tx.getAll(...refs, ...days);
    snapshots.forEach((s, i) => {
      if (i < refs.length) {
        if (!s.exists) tx.create(s.ref, SEED_QUESTIONS[i]);
        return;
      }
      const day = SEED_SCHEDULE[i - refs.length];
      if (s.exists) {
        if (s.get("questionIds").join() !== day.questionIds.join())
          throw Error("Schedule conflict " + s.id);
        return;
      }
      tx.create(s.ref, {
        ...day,
        dateKey: s.id,
        publishedAtUtc: s.id <= today() ? new Date(s.id).toISOString() : null,
        closedAtUtc:
          s.id < today() ? new Date(offset(s.id, 1)).toISOString() : null,
      });
    });
  });
  console.log(start, "→", offset(start, 6));
}
seed().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
