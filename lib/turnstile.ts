const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 4000;

/** Cloudflare's invisible bot check. Always passes when it is not set up. */
export async function isHuman(token: string | undefined, ip?: string) {
  const { TURNSTILE_SITE_KEY: siteKey, TURNSTILE_SECRET: secret } = process.env;
  if (!siteKey || !secret) return true;
  if (!token) return false;

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({
        secret,
        response: token,
        ...(ip && { remoteip: ip }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { success } = (await response.json()) as { success?: boolean };
    return success === true;
  } catch {
    // Cloudflare is down: the other checks still apply, parents get through.
    console.error("[booking] Turnstile did not answer: check skipped");
    return true;
  }
}
