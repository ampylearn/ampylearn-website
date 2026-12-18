import { site } from "@/content/site";
import { absoluteUrl } from "@/lib/seo";

/*
 * Schema.org data built only from what the site says. Never add Review,
 * AggregateRating, Course prices, Person or award markup: none of it is in
 * the client's content.
 */

/** "Home": a short UI label, like the navigation's. */
const HOME = "Home";

/** The business, with contact details once the client supplies them. */
export function organization() {
  const { phone, email, address } = site.contact;
  return {
    "@type": "EducationalOrganization",
    name: site.brand,
    legalName: site.legalName,
    // ⚠ Needs the domain.
    ...(absoluteUrl("/") && {
      url: absoluteUrl("/"),
      logo: absoluteUrl("/brand/emblem.png"),
    }),
    ...((phone || email) && {
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        ...(phone && { telephone: phone }),
        ...(email && { email }),
      },
    }),
    ...(address && { address }),
    ...(site.social.length > 0 && { sameAs: site.social.map((s) => s.url) }),
  };
}

/** Needs the domain: search engines reject it without full addresses. */
export function website() {
  const url = absoluteUrl("/");
  if (!url) return undefined;
  return { "@type": "WebSite", name: site.brand, url };
}

/** A page of the given type (AboutPage, ContactPage, WebPage). */
export function webPage(type: string, name: string, path: string) {
  return {
    "@type": type,
    name,
    ...(absoluteUrl(path) && { url: absoluteUrl(path) }),
  };
}

/** Home › this page. Needs the domain. */
export function breadcrumbs(name: string, path: string) {
  if (!absoluteUrl("/")) return undefined;
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: HOME, path: "/" },
      { name, path },
    ].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}
