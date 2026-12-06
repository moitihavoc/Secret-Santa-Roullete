# Secret-Santa-Roullete
A Roullete that assigns blind secret santas to roommates when they can't get together.

## How it works
1. The organizer types the friends' names into the list. The wheel shows them, blurring in and out.
2. **Create a Secret** saves the names with a hidden, random slot -> name mapping and opens `/s/<id>`.
3. Anyone with that link picks their own name and spins. The server picks a free slot (never their own, and never one that would leave the last person stuck with themselves), and the wheel lands on it.
4. Claimed slots grey out. When all of them are taken, the wheel stops accepting spins.
5. Each spinner's result is saved in their browser (localStorage), so they can come back to it. No login.

## Stack
Next.js (App Router) on Vercel, with Firestore through the **Firebase Admin SDK** in API routes:
`POST /api/secrets`, `GET /api/secrets/[id]`, `POST /api/secrets/[id]/spin` (in a transaction).
The browser never talks to Firestore directly (`firestore.rules` denies everything), so the pairings stay private.

## Setup
1. Create a Firebase project and a **Firestore** database.
2. Project settings -> Service accounts -> **Generate new private key**.
3. Create `.env.local` with the whole key file on one line:
   `FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...",...}`
4. Deploy the lock-down rules: `npx firebase deploy --only firestore:rules --project <your-project-id>`
5. `npm run dev`

If the API answers *"Server isn't configured"*, `FIREBASE_SERVICE_ACCOUNT` is missing or isn't valid JSON.

### Local development without a Firebase project
Requires Java. In two terminals: `npm run emulators` and `npm run dev:emulated`.

### Deploy
Import the repo in Vercel and add `FIREBASE_SERVICE_ACCOUNT` as an environment variable.
