import { adminAuth, adminDb } from "@/lib/firebaseAdmin";
import { draw, type Forbidden } from "@/lib/draw";

// POST { eventId, exclusions?: Record<participantId, participantId[]> }  + Authorization: Bearer <ID token>
export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return Response.json({ error: "Not signed in" }, { status: 401 });

  let uid: string;
  try {
    uid = (await adminAuth.verifyIdToken(token)).uid;
  } catch {
    return Response.json({ error: "Invalid session" }, { status: 401 });
  }

  const { eventId, exclusions } = (await request.json()) as {
    eventId?: string;
    exclusions?: Forbidden;
  };
  if (!eventId) return Response.json({ error: "eventId required" }, { status: 400 });

  const eventRef = adminDb.doc(`events/${eventId}`);
  const event = await eventRef.get();
  if (!event.exists || event.get("ownerUid") !== uid)
    return Response.json({ error: "Not your event" }, { status: 403 });
  if (event.get("status") === "drawn")
    return Response.json({ error: "Already drawn" }, { status: 409 });

  const participants = await eventRef.collection("participants").get();
  const ids = participants.docs.map((d) => d.id);
  const pairs = draw(ids, exclusions ?? {});
  if (!pairs)
    return Response.json(
      { error: "No valid draw. Add more people or relax the exclusions." },
      { status: 422 },
    );

  const names = Object.fromEntries(participants.docs.map((d) => [d.id, d.get("name") as string]));
  const batch = adminDb.batch();
  for (const [giver, receiver] of Object.entries(pairs)) {
    // matches/* is locked down by security rules: only this server can read or write it.
    batch.set(eventRef.collection("matches").doc(giver), {
      receiverId: receiver,
      receiverName: names[receiver],
    });
  }
  batch.update(eventRef, { status: "drawn" });
  await batch.commit();

  return Response.json({ ok: true });
}
