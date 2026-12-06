import { adminDb } from "@/lib/firebaseAdmin";

// GET /api/reveal?e=<eventId>&t=<participant recovery token>
// The token is a long random string only that participant (and the organizer's share list) knows.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("e");
  const token = searchParams.get("t");
  if (!eventId || !token) return Response.json({ error: "Bad link" }, { status: 400 });

  const eventRef = adminDb.doc(`events/${eventId}`);
  const [event, found] = await Promise.all([
    eventRef.get(),
    eventRef.collection("participants").where("token", "==", token).limit(1).get(),
  ]);
  if (!event.exists || found.empty) return Response.json({ error: "Link not found" }, { status: 404 });

  const me = found.docs[0];
  if (event.get("status") !== "drawn")
    return Response.json({ drawn: false, eventName: event.get("name"), name: me.get("name") });

  const match = await eventRef.collection("matches").doc(me.id).get();
  return Response.json({
    drawn: true,
    eventName: event.get("name"),
    name: me.get("name"),
    receiverName: match.get("receiverName"),
  });
}
