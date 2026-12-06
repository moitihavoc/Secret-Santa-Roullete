import type { CSSProperties } from "react";

const PALETTE = [
  { bg: "#c1121f", fg: "#fff7e6" }, // holly red
  { bg: "#1b7f4b", fg: "#fff7e6" }, // pine green
  { bg: "#f4c430", fg: "#4a1d0a" }, // gold
  { bg: "#fff1d6", fg: "#7a0f18" }, // snow cream
];

function sliceStyle(i: number, n: number) {
  let idx = i % PALETTE.length;
  // Last slice must not match the first (they touch at the top).
  if (i === n - 1 && n > 1 && idx === 0) idx = 1;
  return PALETTE[idx];
}

type Props = {
  labels: string[];
  /** Blind wheel: shows "?" instead of names. */
  blind?: boolean;
  /** Slots that are already claimed (greyed out, only used by the blind wheel). */
  taken?: number[];
  rotation?: number;
  /** Transition length in seconds for the spin. */
  duration?: number;
};

export default function Wheel({ labels, blind = false, taken = [], rotation = 0, duration = 5.5 }: Props) {
  const n = Math.max(labels.length, 1);
  const seg = 360 / n;
  const takenSet = new Set(taken);
  const slices = labels.map((_, i) => (takenSet.has(i) ? { bg: "#8a8f98", fg: "#d8dbe0" } : sliceStyle(i, n)));
  const gradient = slices.map((s, i) => `${s.bg} ${i * seg}deg ${(i + 1) * seg}deg`).join(", ");
  // Longer lists get smaller type.
  const fontScale = Math.max(0.035, Math.min(0.075, 0.5 / (n + 6)));

  return (
    <div className="wheel-wrap">
      <div className="wheel-pointer" aria-hidden />
      <div
        className="wheel"
        style={{
          background: `conic-gradient(${gradient})`,
          transform: `rotate(${rotation}deg)`,
          transition: `transform ${duration}s cubic-bezier(0.12, 0.7, 0.1, 1)`,
        }}
      >
        {labels.map((label, i) => {
          const isTaken = takenSet.has(i);
          const center = (i + 0.5) * seg;
          return (
            <div
              key={i}
              className="wheel-label"
              style={{ transform: `rotate(${center - 90}deg)`, fontSize: `calc(var(--wheel) * ${fontScale})` }}
            >
              <span
                className={isTaken ? "taken" : blind ? "qmark" : "blurfade"}
                style={{ color: slices[i].fg, animationDelay: `${(i * 0.45) % 3.6}s` } as CSSProperties}
              >
                {isTaken ? "🎁" : blind ? "?" : label}
              </span>
            </div>
          );
        })}
        <div className="wheel-hub">🎅</div>
      </div>
    </div>
  );
}
