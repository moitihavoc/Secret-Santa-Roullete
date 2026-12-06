import "server-only";
import { cert, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { HttpError } from "@/lib/secret";

// Two supported setups:
//  - Production (Vercel): FIREBASE_SERVICE_ACCOUNT = service-account JSON on one line.
//  - Local emulator:      FIRESTORE_EMULATOR_HOST (+ optional FIREBASE_PROJECT_ID).
//
// Without either, firebase-admin falls back to Google "Application Default Credentials":
// it probes the GCP metadata server (~15s timeout) and then fails with
// "Unable to detect a Project Id". We refuse early with a clear message instead.

let db: Firestore | undefined;

function configError(detail: string) {
  return new HttpError(503, `Server isn't configured: ${detail} See README → Setup.`);
}

function loadServiceAccount(raw: string): ServiceAccount {
  let parsed: Record<string, string>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw configError("FIREBASE_SERVICE_ACCOUNT is not valid JSON (paste the whole key file on one line).");
  }
  if (!parsed.project_id || !parsed.client_email || !parsed.private_key)
    throw configError("FIREBASE_SERVICE_ACCOUNT is missing project_id, client_email or private_key.");
  return {
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    // Some dashboards store the key with literal "\n" sequences; turn them back into newlines.
    privateKey: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

/** Firestore Admin client, created on first use. Throws HttpError(503) when misconfigured. */
export function getDb(): Firestore {
  if (db) return db;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  let options;
  if (raw) {
    options = { credential: cert(loadServiceAccount(raw)) };
  } else if (emulator) {
    // The emulator needs no credentials; stop google-auth probing the GCP metadata server
    // (otherwise every cold start waits ~3s and logs MetadataLookupWarning).
    process.env.METADATA_SERVER_DETECTION ??= "none";
    options = { projectId: process.env.FIREBASE_PROJECT_ID || "demo-secret-santa" };
  } else {
    throw configError(
      "set FIREBASE_SERVICE_ACCOUNT in .env.local (or Vercel env vars), or run `npm run emulators` + `npm run dev:emulated`.",
    );
  }

  db = getFirestore(getApps()[0] ?? initializeApp(options));
  return db;
}
