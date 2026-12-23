import { getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  signInAnonymously,
  GoogleAuthProvider,
  linkWithPopup,
  signInWithCredential,
  type Auth,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import type { config } from "../config/env";
export type Settings = ReturnType<typeof config>;
let auth: Auth;
let pending: Promise<unknown> | undefined;
export async function connect({ emulator, ...options }: Settings) {
  if (!auth) {
    auth = getAuth(getApps()[0] || initializeApp(options));
    if (emulator)
      connectAuthEmulator(auth, "http://" + emulator, {
        disableWarnings: true,
      });
  }
  await auth.authStateReady();
  if (!auth.currentUser) {
    pending ??= signInAnonymously(auth).finally(() => {
      pending = undefined;
    });
    await pending;
  }
}
export async function api(route: string, body?: object) {
  const token = await auth.currentUser!.getIdToken();
  const res = await fetch("/api/" + route, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error.code);
  return data;
}
export async function google(dateKey: string) {
  const user = auth.currentUser!;
  const anonymousIdToken = await user.getIdToken();
  try {
    const result = await linkWithPopup(user, new GoogleAuthProvider());
    await result.user.getIdToken(true);
  } catch (e) {
    if (
      !(e instanceof FirebaseError) ||
      e.code !== "auth/credential-already-in-use"
    )
      throw e;
    const cred = GoogleAuthProvider.credentialFromError(e);
    if (!cred) throw e;
    await signInWithCredential(auth, cred);
    await api("auth/merge-guest", { dateKey, anonymousIdToken });
  }
}
