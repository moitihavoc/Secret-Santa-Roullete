# Secret-Santa-Roullete
A Roullete that assigns blind secret santas to roommates when they can't get together.

## Stack
Next.js (App Router, TypeScript, Tailwind) on Vercel, with Firebase Anonymous Auth + Firestore.

- Organizer creates an event, adds roommates, and runs the draw. Their browser is identified by an anonymous Firebase user (no login, persisted in IndexedDB).
- `POST /api/draw` (`app/api/draw/route.ts`) runs the draw server-side with the Admin SDK. Pairings live in `events/{id}/matches`, which security rules lock to everyone, including the organizer.
- Each participant gets a private link (`/reveal?e=<event>&t=<token>`) that calls `GET /api/reveal` and shows only their own match.

## Setup
1. Create a Firebase project; enable **Authentication -> Anonymous** and create a **Firestore** database.
2. `cp .env.example .env.local` and fill in the web config and `FIREBASE_SERVICE_ACCOUNT` (service account JSON on one line).
3. Deploy the rules: `npx firebase deploy --only firestore:rules --project <your-project-id>`.
4. `npm run dev`.

### Local development without a Firebase project
Requires Java (for the emulators). In two terminals: `npm run emulators` and `npm run dev:emulated`.

### Deploy
Import the repo in Vercel and add the same env vars from `.env.example` (the service account is server-only).
