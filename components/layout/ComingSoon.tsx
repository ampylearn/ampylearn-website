import { site } from "@/content/site";

export type FooterHref =
  "/privacy-policy" | "/terms" | "/refund-policy" | "/contact";

export const footerLabel = (href: FooterHref) =>
  site.footerLinks.find((link) => link.href === href)!.label;

/** ⚠ Placeholder page: the real content comes from the client. */
export function ComingSoon({ href }: { href: FooterHref }) {
  return (
    <div className="container-ampy section-y">
      <h1 className="text-display font-semibold">{footerLabel(href)}</h1>
      <p className="mt-6 text-lead text-muted-ink">Content coming soon.</p>
    </div>
  );
}
