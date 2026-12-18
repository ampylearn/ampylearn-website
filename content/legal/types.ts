/**
 * Text may contain **bold** and [label](url) links, nothing else. Links to pages
 * of this site are relative: [label](/contact).
 */
export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "h3"; text: string }
  /** Highlighted callout, only if the client's text has one. */
  | { type: "note"; text: string };

export type LegalSection = {
  /** Used in links: short, lower-case, no spaces. */
  id: string;
  heading: string;
  blocks: LegalBlock[];
};

export type LegalDoc = {
  slug: "privacy-policy" | "terms" | "refund-policy";
  /** The footer label. */
  title: string;
  /** "pending" until the client's text is pasted in. */
  status: "pending" | "ready";
  /** ISO date, only if the client gives one. Never invent it. */
  lastUpdated: string | null;
  /** Optional opening text. */
  intro: LegalBlock[];
  sections: LegalSection[];
};
