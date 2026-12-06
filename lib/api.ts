/**
 * fetch + JSON that never throws: network failures and non-JSON error pages
 * (e.g. a platform 502/504 HTML page) become `{ ok: false, body: { error } }`.
 */
export async function api<T = Record<string, unknown>>(
  url: string,
  init?: RequestInit,
): Promise<{ ok: true; body: T } | { ok: false; body: { error: string } }> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    return { ok: false, body: { error: "Can't reach the server. Check your connection and try again." } };
  }
  const body = await res.json().catch(() => null);
  if (res.ok && body) return { ok: true, body: body as T };
  return { ok: false, body: { error: body?.error ?? `Server error (${res.status}). Try again in a moment.` } };
}

export const postJson = (url: string, data: unknown) =>
  api(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
