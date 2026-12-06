/**
 * Secret Santa draw: assigns every giver exactly one receiver such that
 * nobody draws themselves and no forbidden pair (givers -> receivers) occurs.
 * Uses randomized backtracking so any valid assignment is reachable.
 * Returns null when no valid assignment exists.
 */
export type Forbidden = Record<string, string[]>; // giverId -> receiverIds they must not get

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function draw(ids: string[], forbidden: Forbidden = {}): Record<string, string> | null {
  if (ids.length < 2) return null;
  const givers = shuffle(ids);
  const taken = new Set<string>();
  const result: Record<string, string> = {};

  const solve = (i: number): boolean => {
    if (i === givers.length) return true;
    const giver = givers[i];
    for (const receiver of shuffle(ids)) {
      if (receiver === giver || taken.has(receiver)) continue;
      if (forbidden[giver]?.includes(receiver)) continue;
      taken.add(receiver);
      result[giver] = receiver;
      if (solve(i + 1)) return true;
      taken.delete(receiver);
      delete result[giver];
    }
    return false;
  };

  return solve(0) ? result : null;
}
