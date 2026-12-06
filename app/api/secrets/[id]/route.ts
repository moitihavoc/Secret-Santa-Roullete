import { getDb } from "@/lib/firebaseAdmin";
import { HttpError, type SecretDoc } from "@/lib/secret";
import { fail } from "@/lib/http";

// GET /api/secrets/:id[?token=...]
// Public view: names, which slots are taken, who has already spun. Never the slot -> name mapping.
// With a valid token (issued at spin time) also returns that person's own result.
export async function GET(request: Request, ctx: RouteContext<"/api/secrets/[id]">) {
  try {
    const { id } = await ctx.params;
    const snap = await getDb().doc(`secrets/${id}`).get();
    if (!snap.exists) throw new HttpError(404, "This secret doesn't exist (or the link is wrong).");
    const d = snap.data() as SecretDoc;

    const token = new URL(request.url).searchParams.get("token");
    let mine: { giver: number; slot: number; receiver: string } | null = null;
    if (token) {
      for (const [giver, g] of Object.entries(d.givers)) {
        if (g.token === token) mine = { giver: Number(giver), slot: g.slot, receiver: d.names[d.slotOwner[g.slot]] };
      }
    }

    return Response.json({
      title: d.title,
      names: d.names,
      taken: d.taken,
      spun: Object.keys(d.givers).map(Number),
      mine,
    });
  } catch (e) {
    return fail(e);
  }
}
