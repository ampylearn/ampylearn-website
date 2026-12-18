import type { MetadataRoute } from "next";

import { isPreviewDeploy, siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  // Vercel previews: nothing, and every response says noindex (next.config.ts).
  if (isPreviewDeploy) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /legal-preview is a 404 in production anyway. No API routes yet.
      disallow: ["/legal-preview", "/api/"],
    },
    ...(siteUrl && { sitemap: new URL("/sitemap.xml", siteUrl).href }),
  };
}
