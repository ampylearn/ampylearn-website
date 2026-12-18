import type { Metadata } from "next";

import { site } from "@/content/site";
import { routeFor, type RoutePath } from "@/lib/routes";
import { siteUrl } from "@/lib/siteUrl";

/** Shared by every page: a page's openGraph replaces the layout's whole. */
export const baseOpenGraph = {
  type: "website",
  siteName: site.brand,
  locale: "en_IN",
} as const;

/**
 * app/opengraph-image.tsx. Named again by every page without its own image:
 * setting openGraph drops the one inherited from the root. (Named on a page
 * that has its own, it would replace that one.)
 */
const defaultShareImage = {
  url: "/opengraph-image",
  // SHARE_IMAGE_SIZE (lib/shareImage.tsx, not imported: it brings next/og).
  width: 1200,
  height: 630,
  alt: site.brand,
};

type PageSeo = {
  path: RoutePath;
  /** Leave out for the layout's default: the brand name. */
  title?: string;
  /** Verbatim from content/. null: none, rather than the Home page's. */
  description: string | null;
};

/**
 * Title, description, Open Graph, canonical link and robots for one page,
 * following lib/routes.ts.
 */
export function pageMetadata({ path, title, description }: PageSeo): Metadata {
  const { indexable, shareImage } = routeFor(path);

  return {
    // A title that names the brand already skips the "| AmpyLearn" template.
    ...(title && {
      title: title.includes(site.brand) ? { absolute: title } : title,
    }),
    description,
    openGraph: {
      ...baseOpenGraph,
      title: title ?? site.brand,
      ...(description && { description }),
      ...(!shareImage && { images: [defaultShareImage] }),
      // Without the domain, Next would point these at localhost.
      ...(siteUrl && { url: path }),
    },
    ...(indexable
      ? siteUrl && { alternates: { canonical: path } }
      : { robots: { index: false }, alternates: null }),
  };
}

/** A full address, for structured data. Needs the domain. */
export const absoluteUrl = (path: string) =>
  siteUrl && new URL(path, siteUrl).href;
