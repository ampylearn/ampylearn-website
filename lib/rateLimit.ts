import "server-only";

// TODO(production): move to Upstash/Redis. This memory is per server instance.
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_KEYS = 5000;

const hits = new Map<string, number[]>();

/** True if `key` has used up its requests for now; otherwise counts this one. */
export function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  const limited = recent.length >= LIMIT;
  if (!limited) recent.push(now);

  // Maps keep insertion order, so the first key is the least recently used.
  hits.delete(key);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!);

  return limited;
}
