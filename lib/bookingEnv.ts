import { parseLeadsConfig } from "./leads/config";

/** Both or neither: half a setup is always a mistake. */
const PAIRS = [
  ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
  ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET"],
];

/** Throws, with a list of what to fix, if booking requests would be lost. */
export function checkBookingEnv(env: Record<string, string | undefined>) {
  parseLeadsConfig(env);
  for (const [first, second] of PAIRS) {
    if (Boolean(env[first]) !== Boolean(env[second]))
      throw new Error(`Set both ${first} and ${second}, or neither.`);
  }
}
