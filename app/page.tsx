"use client";
import { useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { getDb, ensureUser } from "@/lib/firebase";

type Person = { id: string; name: string; token: string };
type EventDoc = { id: string; name: string; status: "open" | "drawn" };

const newToken = () => crypto.randomUUID().replace(/-/g, "");

export default function Home() {
  const [uid, setUid] = useState<string>();
  const [events, setEvents] = useState<EventDoc[]>([]);
  const [currentId, setCurrentId] = useState<string>();
  const current = events.find((e) => e.id === currentId);
  const [people, setPeople] = useState<Person[]>([]);
  const [eventName, setEventName] = useState("");
  const [personName, setPersonName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Anonymous sign-in: persistent per browser, no login screen.
  useEffect(() => {
    ensureUser().then((u) => setUid(u.uid));
  }, []);

  // This browser's events (the organizer's own).
  useEffect(() => {
    if (!uid) return;
    const q = query(collection(getDb(), "events"), where("ownerUid", "==", uid));
    return onSnapshot(q, (snap) =>
      setEvents(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventDoc, "id">) }))),
    );
  }, [uid]);

  useEffect(() => {
    if (!currentId) return;
    return onSnapshot(collection(getDb(), "events", currentId, "participants"), (snap) =>
      setPeople(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Person, "id">) }))),
    );
  }, [currentId]);

  async function createEvent() {
    if (!uid || !eventName.trim()) return;
    const ref = await addDoc(collection(getDb(), "events"), {
      name: eventName.trim(),
      ownerUid: uid,
      status: "open",
      createdAt: serverTimestamp(),
    });
    setEventName("");
    setCurrentId(ref.id);
  }

  async function addPerson() {
    if (!current || !personName.trim()) return;
    const ref = doc(collection(getDb(), "events", current.id, "participants"));
    await setDoc(ref, { name: personName.trim(), token: newToken() });
    setPersonName("");
  }

  async function runDraw() {
    if (!current) return;
    setBusy(true);
    setError("");
    try {
      const user = await ensureUser();
      const res = await fetch("/api/draw", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${await user.getIdToken()}` },
        body: JSON.stringify({ eventId: current.id }),
      });
      const body = await res.json();
      if (!res.ok) setError(body.error ?? "Draw failed");
    } finally {
      setBusy(false);
    }
  }

  const linkFor = (p: Person) =>
    `${location.origin}/reveal?e=${current!.id}&t=${p.token}`;

  return (
    <main className="mx-auto w-full max-w-xl flex-1 p-6 font-sans">
      <h1 className="mb-1 text-3xl font-bold">🎅 Secret Santa Roulette</h1>
      <p className="mb-6 text-zinc-500">Blind draws for roommates who can&apos;t get together. No login needed.</p>

      {!current && (
        <section className="space-y-4">
          <div className="flex gap-2">
            <input className="flex-1 rounded border p-2 dark:bg-zinc-900" placeholder="Event name (e.g. Apartment 4B)"
              value={eventName} onChange={(e) => setEventName(e.target.value)} />
            <button className="rounded bg-red-600 px-4 text-white disabled:opacity-50" disabled={!uid} onClick={createEvent}>Create</button>
          </div>
          {events.length > 0 && (
            <ul className="divide-y rounded border">
              {events.map((e) => (
                <li key={e.id}>
                  <button className="flex w-full justify-between p-3 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900" onClick={() => setCurrentId(e.id)}>
                    <span>{e.name}</span><span className="text-zinc-500">{e.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {current && (
        <section className="space-y-4">
          <button className="text-sm text-zinc-500 underline" onClick={() => setCurrentId(undefined)}>← All events</button>
          <h2 className="text-xl font-semibold">{current.name} <span className="text-sm font-normal text-zinc-500">({current.status})</span></h2>

          {current.status === "open" && (
            <div className="flex gap-2">
              <input className="flex-1 rounded border p-2 dark:bg-zinc-900" placeholder="Add a person"
                value={personName} onChange={(e) => setPersonName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addPerson()} />
              <button className="rounded border px-4" onClick={addPerson}>Add</button>
            </div>
          )}

          <ul className="divide-y rounded border">
            {people.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 p-3">
                <span>{p.name}</span>
                {current.status === "drawn" && (
                  <button className="rounded bg-zinc-200 px-3 py-1 text-sm dark:bg-zinc-800"
                    onClick={() => navigator.clipboard.writeText(linkFor(p))}>Copy private link</button>
                )}
              </li>
            ))}
          </ul>

          {current.status === "open" && (
            <button className="w-full rounded bg-red-600 p-3 font-semibold text-white disabled:opacity-50"
              disabled={busy || people.length < 3} onClick={runDraw}>
              {people.length < 3 ? "Add at least 3 people" : "Draw names"}
            </button>
          )}
          {current.status === "drawn" && (
            <p className="text-sm text-zinc-500">Send each person <em>their own</em> link. Pairings are hidden from everyone, including you.</p>
          )}
          {error && <p className="text-red-600">{error}</p>}
        </section>
      )}
    </main>
  );
}
