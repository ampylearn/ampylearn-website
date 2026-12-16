import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/siteUrl";

// The legal and contact pages join once they have content.
const PAGES = ["/", "/book"];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return PAGES.map((path) => ({ url: new URL(path, siteUrl).href }));
}
