import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// FIREBASE_SERVICE_ACCOUNT holds the service-account JSON as a single-line string.
// Locally with the emulators (FIRESTORE_EMULATOR_HOST set) only the project id is needed.
const app =
  getApps()[0] ??
  initializeApp(
    process.env.FIREBASE_SERVICE_ACCOUNT
      ? { credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) }
      : { projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID },
  );

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
