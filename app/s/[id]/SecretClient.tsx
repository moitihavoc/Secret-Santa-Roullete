"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import MemeStrip from "@/components/MemeStrip";
import Wheel from "@/components/Wheel";
import { api, postJson } from "@/lib/api";
import { MEMES } from "@/lib/memes";
import { setStored, useStored } from "@/lib/useStored";

type Status = {
  title: string;
  names: string[];
  taken: number[];
  spun: number[];
  mine: { giver: number; slot: number; receiver: string } | null;
};

const SPIN_SECONDS = 5.5;
const noopSubscribe = () => () => {};

export default function SecretClient() {
  const { id } = useParams<{ id: string }>();
  const storeKey = `santa:${id}`;
  const stored = useStored(storeKey);
  const token = (() => {
    try {
      return stored ? (JSON.parse(stored) as { token: string }).token : null;
    } catch {
      return null;
    }
  })();

  const [status, setStatus] = useState<Status>();
  const [missing, setMissing] = useState("");
  const [giver, setGiver] = useState<number | "">("");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reload, setReload] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const link = useSyncExternalStore(noopSubscribe, () => `${location.origin}/s/${id}`, () => "");

  // Refetch whenever the id/token changes (token appears right after you spin) or `reload` is bumped.
  useEffect(() => {
    let cancelled = false;
    api<Status>(`/api/secrets/${id}${token ? `?token=${token}` : ""}`, { cache: "no-store" }).then(({ ok, body }) => {
      if (cancelled) return;
      if (ok) setStatus(body);
      else setMissing(body.error);
      setSpinning(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, token, reload]);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function spin() {
    if (giver === "" || !status) return;
    setError("");
    setSpinning(true);
    const res = await postJson(`/api/secrets/${id}/spin`, { giver });
    if (!res.ok) {
      setError(res.body.error);
      setSpinning(false);
      return setReload((r) => r + 1); // someone else may have spun meanwhile
    }
    const body = res.body as { slot: number; token: string };

    // Land the winning slot under the pointer (top). Slot centre sits at (slot + 0.5) * seg degrees.
    const seg = 360 / status.names.length;
    const jitter = (Math.random() - 0.5) * seg * 0.6;
    setRotation((r) => Math.ceil(r / 360) * 360 + 360 * 6 - (body.slot + 0.5) * seg + jitter);

    // After the wheel stops: remember the result in this browser (this also triggers the refetch above).
    timer.current = setTimeout(() => {
      setRevealed(true);
      setStored(storeKey, JSON.stringify({ token: body.token, giver }));
    }, SPIN_SECONDS * 1000 + 300);
  }

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (missing)
    return (
      <div className="card mx-auto mt-10 max-w-md p-6 text-center">
        <p className="text-5xl">🦌💨</p>
        <p className="mt-2 font-bold">{missing}</p>
        <Link href="/" className="btn mt-4 inline-block">Make a new one</Link>
      </div>
    );
  if (!status) return <p className="py-20 text-center text-xl">Unwrapping… 🎁</p>;

  const n = status.names.length;
  const allTaken = status.taken.length >= n;
  const mine = status.mine;
  const waiting = status.names.map((name, i) => ({ name, i })).filter(({ i }) => !status.spun.includes(i));
  // While the wheel is spinning the new slot isn't greyed out yet; refresh afterwards.
  const meme = MEMES[(mine?.slot ?? 0) % MEMES.length];

  return (
    <main>
      <header className="relative px-14 py-5 text-center">
        <Link href="/" className="home-btn absolute left-0 top-5" aria-label="Back to the start" title="Back to the start">
          🏠
        </Link>
        <h1 className="font-display text-4xl font-bold text-[#fff1d6] drop-shadow-[0_3px_0_#c1121f] sm:text-6xl">
          🎄 {status.title || "Secret Santa"}
        </h1>
        <p className="mt-1 text-[#ffe9b0]">
          {status.taken.length} of {n} names claimed
        </p>
      </header>

      <div className="grid items-start gap-8 md:grid-cols-2">
        <section className="py-4">
          <Wheel
            labels={Array.from({ length: n }, () => "?")}
            blind
            taken={status.taken}
            rotation={rotation}
            duration={SPIN_SECONDS}
          />
        </section>

        <section className="space-y-5">
          <div className="card p-5">
            <h2 className="font-display text-2xl font-bold text-[#c1121f]">Share this link 🔗</h2>
            <p className="mb-2 text-sm text-[#7a4a2a]">Anyone with it can spin, any time. Send it to the group chat!</p>
            <div className="flex gap-2">
              <input className="input" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
              <button className="btn-ghost shrink-0" onClick={copy}>{copied ? "Copied! ✅" : "Copy"}</button>
            </div>
          </div>

          {mine ? (
            <div className="card pop overflow-hidden p-0 text-center">
              <div className="relative aspect-[4/3] bg-black">
                <Image src={meme.src} alt={meme.alt} fill sizes="(max-width:768px) 90vw, 450px" className="object-cover opacity-90" />
                <p className="impact absolute inset-x-2 top-2 text-2xl sm:text-3xl">{meme.caption}</p>
                <p className="impact absolute inset-x-2 bottom-2 text-lg">You&apos;re Secret Santa for…</p>
              </div>
              <div className="p-4">
                <button
                  className={`font-display text-5xl font-bold text-[#c1121f] ${revealed ? "" : "hidden-name"}`}
                  onClick={() => setRevealed((r) => !r)}
                  aria-label={revealed ? "Hide name" : "Show name"}
                >
                  🎁 {mine.receiver}
                </button>
                <p className="mt-2 text-sm text-[#7a4a2a]">
                  {revealed ? "Tap to hide it (shoulder surfers!)" : "Tap to reveal"} · Saved in this browser, so you can come back.
                </p>
              </div>
            </div>
          ) : allTaken ? (
            <div className="card p-6 text-center">
              <p className="text-5xl">🎄✨</p>
              <p className="font-display mt-2 text-3xl font-bold text-[#c1121f]">All the names are taken!</p>
              <p className="text-[#7a4a2a]">The wheel is retired. Time to go shopping 🛍️</p>
            </div>
          ) : (
            <div className="card p-5">
              <h2 className="font-display text-2xl font-bold text-[#c1121f]">Ready to spin?</h2>
              <label className="mb-1 mt-2 block text-sm font-bold" htmlFor="who">Who are you? (so you can&apos;t draw yourself)</label>
              <select
                id="who"
                className="input"
                value={giver}
                disabled={spinning}
                onChange={(e) => setGiver(e.target.value === "" ? "" : Number(e.target.value))}
              >
                <option value="">Pick your name…</option>
                {waiting.map(({ name, i }) => (
                  <option key={i} value={i}>{name}</option>
                ))}
              </select>
              <button className="btn mt-4 w-full" disabled={giver === "" || spinning} onClick={spin}>
                {spinning ? "Spinning… 🌀" : "🎡 Spin the wheel"}
              </button>
              <p className="mt-2 text-xs text-[#7a4a2a]">You only get one spin per name, so choose carefully!</p>
              {error && <p className="mt-3 rounded-lg bg-red-100 p-2 font-semibold text-red-800">{error}</p>}
            </div>
          )}
        </section>
      </div>

      <MemeStrip />
    </main>
  );
}
