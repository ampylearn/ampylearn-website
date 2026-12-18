import type { MetadataRoute } from "next";

import { routes } from "@/lib/routes";
import { siteUrl } from "@/lib/siteUrl";

/** Only the pages search engines may list (lib/routes.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  // ⚠ Needs the domain: a sitemap takes full addresses only.
  if (!siteUrl) return [];
  // When this release was built (next.config.ts).
  const lastModified = process.env.BUILD_TIME;

  return routes
    .filter((route) => route.indexable)
    .map(({ path }) => ({
      url: new URL(path, siteUrl).href,
      ...(lastModified && { lastModified }),
    }));
}
