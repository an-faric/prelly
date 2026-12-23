import { z } from "zod";
export function config() {
  const env = process.env;
  const emulator = env.FIREBASE_AUTH_EMULATOR_HOST;
  const projectId =
    env.GCP_PROJECT_ID ||
    env.GOOGLE_CLOUD_PROJECT ||
    env.GCLOUD_PROJECT ||
    env.NEXT_PUBLIC_GCP_PROJECT_ID;
  if (
    env.K_SERVICE &&
    (env.NEXT_PUBLIC_AUTH_EMULATOR_HOST ||
      emulator ||
      env.FIRESTORE_EMULATOR_HOST)
  )
    throw Error("Emulator in Cloud Run");
  return z
    .object({
      projectId: z.string().min(1),
      apiKey: z.string().min(1),
      authDomain: z.string().min(1),
      emulator: z.string().optional(),
    })
    .parse({
      projectId,
      apiKey:
        env.NEXT_PUBLIC_IDP_API_KEY || (emulator ? "demo-key" : undefined),
      authDomain:
        env.NEXT_PUBLIC_IDP_AUTH_DOMAIN || projectId + ".firebaseapp.com",
      emulator: env.NEXT_PUBLIC_AUTH_EMULATOR_HOST || emulator,
    });
}
