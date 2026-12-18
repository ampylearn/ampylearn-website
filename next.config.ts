import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { checkBookingEnv } from "./lib/bookingEnv";
import { securityHeaders } from "./lib/securityHeaders";
import { checkSiteUrl, isPreview } from "./lib/siteUrl";

const nextConfig: NextConfig = {
  // Cache Components and Partial Prefetching are create-next-app 16.5 defaults.
  cacheComponents: true,
  partialPrefetching: true,
  // No experimental.inlineCss: with Cache Components it put the 121 KB
  // stylesheet in every page three times (a <style>, and twice in the RSC
  // payload): 445 KB of HTML for /contact, 60 KB without. As a file, the CSS
  // is also cached from page to page.
  images: {
    formats: ["image/avif", "image/webp"],
  },
  transpilePackages: ["three"],
  // Built in, and public. Empty TURNSTILE_SITE_KEY: no bot check.
  env: {
    TURNSTILE_SITE_KEY: process.env.TURNSTILE_SITE_KEY ?? "",
    // The sitemap's lastModified: when this release was built.
    BUILD_TIME: new Date().toISOString(),
  },
  async headers() {
    // Browsers keep the logos a year without asking again. ⚠ So a changed
    // logo needs a new file name (wordmark-2.webp…) and the new paths in
    // components/brand/Logo.tsx; the same name would stay stale for a year.
    // (/hero/ goes through next/image, which versions it already.)
    const assets = {
      source: "/brand/:file*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    };
    // Development keeps its own (hot reload needs eval, which the CSP blocks).
    const security =
      process.env.NODE_ENV === "production"
        ? [{ source: "/:path*", headers: securityHeaders(process.env) }]
        : [];
    // Vercel previews must never be indexed (robots.txt also disallows all).
    if (!isPreview(process.env)) return [...security, assets];
    return [
      ...security,
      assets,
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string) {
  if (phase === PHASE_PRODUCTION_BUILD) {
    // Share previews and canonical links need the live address.
    checkSiteUrl(process.env);
    // On a build server, stop a release whose booking form could not deliver.
    if (process.env.CI)
      checkBookingEnv({ ...process.env, NODE_ENV: "production" });
  }
  return nextConfig;
}
