import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/firebaseAdmin";
import { HttpError, pickSlot, type SecretDoc } from "@/lib/secret";
import { fail } from "@/lib/http";

// POST { giver: number }  ->  { slot, receiver, token }
// The server chooses the slot (so it can't be gamed from the browser) inside a transaction,
// so two people spinning at the same moment can never claim the same name.
export async function POST(request: Request, ctx: RouteContext<"/api/secrets/[id]/spin">) {
  try {
    const { id } = await ctx.params;
    const { giver } = await request.json().catch(() => ({ giver: undefined }));
    const db = getDb();
    const ref = db.doc(`secrets/${id}`);

    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new HttpError(404, "This secret doesn't exist.");
      const d = snap.data() as SecretDoc;

      if (!Number.isInteger(giver) || giver < 0 || giver >= d.names.length)
        throw new HttpError(400, "Pick who you are first.");
      if (d.taken.length >= d.names.length)
        throw new HttpError(409, "All the names are taken. The wheel is retired! 🎄");
      if (String(giver) in d.givers)
        throw new HttpError(409, `${d.names[giver]} has already spun.`);

      const slot = pickSlot(d, giver);
      if (slot === null) throw new HttpError(409, "No valid name left for you.");

      const token = randomBytes(16).toString("hex");
      tx.update(ref, {
        taken: [...d.taken, slot],
        givers: { ...d.givers, [giver]: { slot, token } },
      });
      return { slot, receiver: d.names[d.slotOwner[slot]], token };
    });

    return Response.json(result);
  } catch (e) {
    return fail(e);
  }
}
