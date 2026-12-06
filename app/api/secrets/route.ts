import { getDb } from "@/lib/firebaseAdmin";
import { fail } from "@/lib/http";
import { cleanNames, shuffle, type SecretDoc } from "@/lib/secret";

// POST { title?: string, names: string[] }  ->  { id }
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const names = cleanNames(body.names);
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 60) : "";

    const doc: SecretDoc = {
      title,
      names,
      // Random, hidden slot -> name mapping: this is the "blind" part of the wheel.
      slotOwner: shuffle(names.map((_, i) => i)),
      taken: [],
      givers: {},
      createdAt: Date.now(),
    };
    const ref = getDb().collection("secrets").doc();
    await ref.set(doc);
    return Response.json({ id: ref.id });
  } catch (e) {
    return fail(e);
  }
}
