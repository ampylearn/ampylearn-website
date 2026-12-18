import { legalDocs } from "@/content/legal";
import { hasContactDetails } from "@/lib/contact";

type Route = {
  path: string;
  /** False: noindex, no canonical link, left out of the sitemap. */
  indexable: boolean;
  /** Has its own opengraph-image.tsx. Otherwise: the default, the brand. */
  shareImage?: true;
};

/**
 * Every public page, and whether search engines may list it. The sitemap and
 * each page's metadata both read this, so that they cannot disagree.
 * (/legal-preview is development only, and a 404 in production.)
 */
export const routes: Route[] = [
  { path: "/", indexable: true, shareImage: true },
  { path: "/academic-team", indexable: true, shareImage: true },
  { path: "/book", indexable: true, shareImage: true },
  // Until the client's details are in content/site.ts (Prompt 23).
  { path: "/contact", indexable: hasContactDetails },
  // Until the client's text is in content/legal/ (Prompt 22).
  ...legalDocs.map((doc) => ({
    path: `/${doc.slug}`,
    indexable: doc.status === "ready",
  })),
];

export type RoutePath = (typeof routes)[number]["path"];

export function routeFor(path: RoutePath) {
  const route = routes.find((item) => item.path === path);
  if (!route) throw new Error(`${path} is not in lib/routes.ts`);
  return route;
}
