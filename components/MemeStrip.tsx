import Image from "next/image";
import { MEMES } from "@/lib/memes";

export function Polaroid({ index, className = "" }: { index: number; className?: string }) {
  const m = MEMES[index % MEMES.length];
  const tilt = ((index * 7) % 9) - 4; // -4..4 deg, deterministic
  return (
    <figure className={`polaroid ${className}`} style={{ rotate: `${tilt}deg` }}>
      <div className="polaroid-photo">
        <Image src={m.src} alt={m.alt} fill sizes="200px" className="object-cover" />
      </div>
      <figcaption className="meme-text">{m.caption}</figcaption>
    </figure>
  );
}

export default function MemeStrip() {
  return (
    <section className="mt-12" aria-label="Memes">
      <h2 className="font-display mb-4 text-center text-3xl text-[#fff1d6]">🎄 Santa&apos;s Naughty List 🎄</h2>
      <div className="meme-strip">
        {MEMES.map((_, i) => (
          <Polaroid key={i} index={i} />
        ))}
      </div>
    </section>
  );
}
