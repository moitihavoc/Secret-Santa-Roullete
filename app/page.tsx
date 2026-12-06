"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import MemeStrip from "@/components/MemeStrip";
import Wheel from "@/components/Wheel";
import { postJson } from "@/lib/api";
import { NAME_POOL } from "@/lib/memes";
import { CREATED_KEY, parseCreated, setStored, useStored } from "@/lib/useStored";

const MIN = 3;
const MAX = 30;

export default function Home() {
  const router = useRouter();
  const [names, setNames] = useState<string[]>(NAME_POOL.slice(0, 6));
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Index of a row the user just added: that input mounts with autoFocus so they can type right away.
  const [focusIdx, setFocusIdx] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const created = parseCreated(useStored(CREATED_KEY));
  // Wheel shows live names; empty rows show a placeholder so slices stay stable.
  const labels = useMemo(() => names.map((n) => n.trim() || "…"), [names]);

  function addFriend() {
    setFocusIdx(names.length);
    setNames((ns) => [...ns, ""]);
  }

  // Enter in a name field = "+ Add a friend". If the last row is still empty, just jump to it
  // instead of piling up blank rows.
  function onNameKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Ignore Enter while an IME (e.g. Vietnamese Telex/VNI) is still composing a character.
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const last = names.length - 1;
    if (!names[last].trim()) return listRef.current?.querySelectorAll("input")[last]?.focus();
    if (names.length < MAX) addFriend();
  }

  const setName = (i: number, v: string) => setNames((ns) => ns.map((n, j) => (j === i ? v : n)));

  async function create() {
    setError("");
    setBusy(true);
    const { ok, body } = await postJson("/api/secrets", { title, names });
    setBusy(false);
    if (!ok) return setError(body.error);
    const id = String(body.id);
    setStored(CREATED_KEY, JSON.stringify([{ id, title: title.trim() || "Untitled secret", at: Date.now() }, ...created]));
    router.push(`/s/${id}`);
  }

  return (
    <main className="relative">
      <header className="py-6 text-center">
        <h1 className="font-display text-5xl font-bold text-[#fff1d6] drop-shadow-[0_3px_0_#c1121f] sm:text-7xl">
          🎅 Secret Santa Roulette 🎁
        </h1>
        <p className="mt-2 text-lg text-[#ffe9b0]">
          Can&apos;t get everyone in one room? Spin for it online. Nobody (not even you) sees who got whom.
        </p>
      </header>

      <div className="relative grid items-start gap-8 md:grid-cols-2">
        <section className="py-4">
          <Wheel labels={labels} />
          <p className="meme-text mt-5 text-center text-xl text-[#ffe9b0]">
            Names are on show now... but they won&apos;t be for long 👀
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-3xl font-bold text-[#c1121f]">Who&apos;s playing?</h2>
          <p className="mb-3 text-sm text-[#7a4a2a]">Click a name to change it, press Enter for a new one. The wheel updates as you type.</p>

          <input
            className="input mb-3"
            placeholder="Name this secret (optional) e.g. Apartment 4B 🎄"
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <ul className="space-y-2" ref={listRef}>
            {names.map((n, i) => (
              <li key={i} className="flex gap-2">
                <input
                  className="input"
                  aria-label={`Name ${i + 1}`}
                  autoFocus={i === focusIdx}
                  maxLength={24}
                  value={n}
                  placeholder="Friend's name"
                  onChange={(e) => setName(i, e.target.value)}
                  onKeyDown={onNameKeyDown}
                  enterKeyHint="next"
                />
                <button
                  className="btn-ghost shrink-0"
                  aria-label={`Remove ${n || "name"}`}
                  disabled={names.length <= MIN}
                  onClick={() => setNames((ns) => ns.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center justify-between">
            <button className="btn-ghost" disabled={names.length >= MAX} onClick={addFriend}>
              + Add a friend
            </button>
            <span className="text-sm text-[#7a4a2a]">{names.length} names (min {MIN})</span>
          </div>

          {error && <p className="mt-3 rounded-lg bg-red-100 p-2 font-semibold text-red-800">{error}</p>}

          <button className="btn mt-5 w-full" disabled={busy} onClick={create}>
            {busy ? "Wrapping it up…" : "🎁 Create a Secret"}
          </button>

          {created.length > 0 && (
            <div className="mt-5 border-t-2 border-dashed border-[#e0c48a] pt-3">
              <h3 className="font-bold">Your secrets (saved in this browser)</h3>
              <ul className="mt-1 space-y-1">
                {created.map((c) => (
                  <li key={c.id}>
                    <Link className="font-semibold text-[#1b7f4b] underline" href={`/s/${c.id}`}>
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <MemeStrip />
    </main>
  );
}
