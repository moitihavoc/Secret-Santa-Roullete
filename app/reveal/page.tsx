"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Result =
  | { drawn: false; eventName: string; name: string }
  | { drawn: true; eventName: string; name: string; receiverName: string }
  | { error: string };

function Reveal() {
  const params = useSearchParams();
  const [result, setResult] = useState<Result>();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    fetch(`/api/reveal?e=${params.get("e")}&t=${params.get("t")}`)
      .then((r) => r.json())
      .then(setResult);
  }, [params]);

  if (!result) return <p>Loading…</p>;
  if ("error" in result) return <p className="text-red-600">{result.error}</p>;
  if (!result.drawn) return <p>Hi {result.name}! The draw for {result.eventName} hasn&apos;t happened yet.</p>;

  return (
    <div className="space-y-4 text-center">
      <p>Hi {result.name}! In <strong>{result.eventName}</strong> you are Secret Santa for…</p>
      {shown ? (
        <p className="text-4xl font-bold text-red-600">🎁 {result.receiverName}</p>
      ) : (
        <button className="rounded bg-red-600 px-6 py-3 text-white" onClick={() => setShown(true)}>Tap to reveal</button>
      )}
      <p className="text-sm text-zinc-500">Keep it secret!</p>
    </div>
  );
}

export default function RevealPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center p-6 font-sans">
      <Suspense fallback={<p>Loading…</p>}><Reveal /></Suspense>
    </main>
  );
}
