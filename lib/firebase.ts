"use client";
import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

// Initialized lazily (browser only) so prerendering/builds don't need Firebase env vars.
let cached: { auth: ReturnType<typeof getAuth>; db: ReturnType<typeof getFirestore> } | undefined;

function init() {
  if (cached) return cached;
  const fresh = !getApps().length;
  const app = fresh
    ? initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      })
    : getApp();
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (fresh && process.env.NEXT_PUBLIC_USE_EMULATORS === "true") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return (cached = { auth, db });
}

export const getDb = () => init().db;

/** Resolves with this browser's anonymous user, signing in once if needed.
 *  The session persists in IndexedDB, so the same uid comes back on later visits. */
export function ensureUser(): Promise<User> {
  const { auth } = init();
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (user) resolve(user);
      else signInAnonymously(auth).then((c) => resolve(c.user), reject);
    });
  });
}
