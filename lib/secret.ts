/**
 * Core rules of a "Secret" (one Secret Santa wheel).
 *
 * The wheel has one slot per name. Each slot secretly belongs to one participant
 * (`slotOwner[slot] = name index`). Spinning picks a free slot for the spinner.
 * The slot -> name mapping never leaves the server.
 */
export type Giver = { slot: number; token: string };

export type SecretDoc = {
  title: string;
  names: string[];
  slotOwner: number[]; // slot index -> index in `names` (SERVER ONLY)
  taken: number[]; // slots already claimed
  givers: Record<string, Giver>; // key = giver's index in `names`
  createdAt: number;
};

export const MIN_NAMES = 3;
export const MAX_NAMES = 30;
export const MAX_NAME_LENGTH = 24;

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Trim, collapse spaces, and validate a list of names. Throws HttpError(400). */
export function cleanNames(input: unknown): string[] {
  if (!Array.isArray(input)) throw new HttpError(400, "names must be a list");
  const names = input.map((n) => (typeof n === "string" ? n.replace(/\s+/g, " ").trim() : ""));
  if (names.length < MIN_NAMES) throw new HttpError(400, `Add at least ${MIN_NAMES} names.`);
  if (names.length > MAX_NAMES) throw new HttpError(400, `At most ${MAX_NAMES} names.`);
  if (names.some((n) => !n)) throw new HttpError(400, "Every name needs some letters.");
  if (names.some((n) => n.length > MAX_NAME_LENGTH))
    throw new HttpError(400, `Names can be at most ${MAX_NAME_LENGTH} characters.`);
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length)
    throw new HttpError(400, "Names must be different from each other.");
  return names;
}

/**
 * Pick a random free slot for `giver` such that:
 *  - they never get themselves, and
 *  - the remaining spinners can still all be matched (the last spinner is never
 *    left holding only their own slot).
 * Returns null if no valid slot exists.
 */
export function pickSlot(
  doc: Pick<SecretDoc, "names" | "slotOwner" | "taken" | "givers">,
  giver: number,
): number | null {
  const taken = new Set(doc.taken);
  const free = doc.slotOwner.map((_, slot) => slot).filter((slot) => !taken.has(slot));
  const waiting = doc.names
    .map((_, i) => i)
    .filter((i) => i !== giver && !(String(i) in doc.givers));

  const valid = free.filter((slot) => {
    if (doc.slotOwner[slot] === giver) return false;
    if (waiting.length !== 1) return true;
    // Exactly one spinner will remain: make sure their only leftover slot isn't their own.
    const left = free.filter((s) => s !== slot);
    return !(left.length === 1 && doc.slotOwner[left[0]] === waiting[0]);
  });
  return valid.length ? valid[Math.floor(Math.random() * valid.length)] : null;
}
