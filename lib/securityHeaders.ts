type Env = Record<string, string | undefined>;

const TURNSTILE = "https://challenges.cloudflare.com";

/**
 * Sent with every response in production (next.config.ts).
 *
 * The Content-Security-Policy allows this site only, plus Cloudflare when the
 * Turnstile bot check is switched on. Booking leads go from the server to the
 * lead provider (Resend or a webhook), never from the browser, so the browser
 * needs no exception for them.
 *
 * 'unsafe-inline' for scripts: the pages are prebuilt (static), so they cannot
 * carry a fresh nonce, and Next.js writes inline scripts into them, as does
 * the preloader. Styles too: React and GSAP set inline styles.
 */
export function securityHeaders(env: Env) {
  const turnstile = Boolean(env.TURNSTILE_SITE_KEY);
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${turnstile ? ` ${TURNSTILE}` : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${turnstile ? ` ${TURNSTILE}` : ""}`,
    `frame-src ${turnstile ? TURNSTILE : "'none'"}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: csp },
    // Two years, this domain and its subdomains. Not "preload": that is a
    // commitment to make with the client once the domain is final.
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    { key: "X-Frame-Options", value: "DENY" },
  ];
}
