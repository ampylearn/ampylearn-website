type Env = Record<string, string | undefined>;

/**
 * The live address. ⚠ Pending from the client: set NEXT_PUBLIC_SITE_URL.
 * Without it there are no canonical links, no sitemap entries and share
 * images point at localhost.
 */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : undefined;

/**
 * Vercel's preview and development deployments: never indexed. A build
 * elsewhere (no VERCEL_ENV) counts as production, so that a site hosted
 * outside Vercel is not hidden from search engines by mistake.
 */
export const isPreviewDeploy = isPreview(process.env);

export function isPreview(env: Env) {
  return Boolean(env.VERCEL_ENV) && env.VERCEL_ENV !== "production";
}

/**
 * Checked when building. Strict (Vercel production, or `npm run
 * build:strict`): a missing address stops the build, so that share previews
 * never point at localhost. Otherwise it only warns.
 */
export function checkSiteUrl(env: Env) {
  const value = env.NEXT_PUBLIC_SITE_URL?.trim();
  const strict =
    env.VERCEL_ENV === "production" || env.AMPY_STRICT_BUILD === "1";

  if (!value) {
    const message =
      "NEXT_PUBLIC_SITE_URL is not set: share images would point at localhost, and there would be no canonical links or sitemap.";
    if (strict) throw new Error(message);
    console.warn(`⚠ ${message} (A preview build: only a warning.)`);
    return;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not an address: "${value}".`);
  }
  if (!/^https?:$/.test(url.protocol) || url.pathname !== "/" || url.search)
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be just the address, e.g. https://www.example.com (got "${value}").`,
    );
  if (strict && url.protocol !== "https:")
    throw new Error("NEXT_PUBLIC_SITE_URL must use https in production.");
}
