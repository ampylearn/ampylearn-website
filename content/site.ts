import type { SiteContent } from "./types";

export const site: SiteContent = {
  brand: "AmpyLearn",
  initiativeLine:
    "An Initiative by Learns Excellence Education Private Limited",
  legalName: "Learns Excellence Education Private Limited",
  footerLegal:
    "AmpyLearn is a brand owned and operated by Learns Excellence Education Private Limited.",
  copyright: "© {year} AmpyLearn. All rights reserved.", // {year} replaced at render; source says 2026
  footerLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Cancellation & Refund Policy", href: "/refund-policy" },
    { label: "Contact Us", href: "/contact" },
  ],
  // For search engines: the hero's copy, trimmed, plus the CTA.
  description:
    "Live mentoring across core sciences and mathematics (PCMB) for Grades 6 to 12. Start Your Free Exploration Session.",
  primaryCta: "Start Your Free Exploration Session",
  // ⚠ NEEDS CLIENT INPUT: null renders nothing.
  contact: { email: null, phone: null, whatsapp: null, address: null },
  social: [],
};
