import { createHmac } from "node:crypto";

const LIMIT = 5;
const WINDOW_SECONDS = 10 * 60;
const MAX_KEYS = 5000;
const TIMEOUT_MS = 2000;

type Limiter = (key: string) => Promise<boolean>;

/** Per server instance: fine for development and a single server. */
export function memoryLimiter(): Limiter {
  const hits = new Map<string, number[]>();

  return async (key) => {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter(
      (at) => now - at < WINDOW_SECONDS * 1000,
    );
    const limited = recent.length >= LIMIT;
    if (!limited) recent.push(now);

    // Maps keep insertion order, so the first key is the least recently used.
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!);
    return limited;
  };
}

/** Shared by all server instances. Upstash only sees a keyed hash, no address. */
export function upstashLimiter(url: string, token: string): Limiter {
  return async (key) => {
    const hash = createHmac("sha256", token).update(key).digest("hex");
    const name = `ampylearn:booking:${hash.slice(0, 32)}`;
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([
        ["INCR", name],
        ["EXPIRE", name, WINDOW_SECONDS, "NX"],
      ]),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const [count] = (await response.json()) as [{ result?: unknown }];
    if (typeof count.result !== "number") throw new Error("unexpected reply");
    return count.result > LIMIT;
  };
}

const memory = memoryLimiter();

/** True if `key` has used up its requests for now; otherwise counts this one. */
export async function isRateLimited(key: string) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } =
    process.env;
  if (!url || !token) return memory(key);
  try {
    return await upstashLimiter(url, token)(key);
  } catch {
    // Better a few extra requests than a parent turned away.
    console.error("[booking] Upstash did not answer: using local memory");
    return memory(key);
  }
}
