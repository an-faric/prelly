import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
const projectId =
  process.env.GCP_PROJECT_ID ||
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  process.env.NEXT_PUBLIC_GCP_PROJECT_ID;
const app = getApps()[0] ?? initializeApp({ projectId });
export const db = getFirestore(
  app,
  process.env.FIRESTORE_DATABASE_ID || "(default)",
);
export const auth = getAuth(app);
export const now = () => new Date().toISOString();
export const today = () => now().slice(0, 10);
export const offset = (day: string, n: number) =>
  new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
export const challenge = (day: string) => db.doc("daily_challenges/" + day);
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}
export async function publish(day: string) {
  const prev = offset(day, -1);
  return db.runTransaction(async (tx) => {
    const [current, last] = await tx.getAll(challenge(day), challenge(prev));
    if (current.data()?.questionIds?.length !== 5)
      throw new ApiError(500, "MISSING_SCHEDULED_QUESTIONS");
    if (!current.get("publishedAtUtc"))
      tx.update(current.ref, { publishedAtUtc: now() });
    if (last.exists && !last.get("closedAtUtc"))
      tx.update(last.ref, { closedAtUtc: now() });
    return {
      activatedDateKey: day,
      closedPreviousDateKey: last.exists ? prev : null,
      editionNumber: current.get("editionNumber"),
    };
  });
}
