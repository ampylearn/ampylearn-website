# PROMPT 21: Legal Pages, Shared Content-Driven Template

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`.

## Background (read carefully)
The PDF's footer lists **Privacy Policy, Terms & Conditions, Cancellation & Refund Policy and Contact Us**, but **neither source document contains their text**. Right now they show a "Content coming soon." placeholder (`components/layout/ComingSoon.tsx`).

**You must not write, draft, paraphrase or "fill in" any legal or policy text.** Legal wording has to come from the client (ideally reviewed by their lawyer). Your job is to build a **robust, beautiful template** that:
1. shows the existing placeholder while the content is missing, and
2. renders the client's text perfectly once it's pasted into a content file, with no design work needed at that point.

## 1. Content model: `content/legal/`
```ts
// content/legal/types.ts
export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "h3"; text: string }
  | { type: "note"; text: string };          // highlighted callout, only if the client's text has one
export type LegalSection = { id: string; heading: string; blocks: LegalBlock[] };
export type LegalDoc = {
  slug: "privacy-policy" | "terms" | "refund-policy";
  title: string;                // = the footer label, from site.footerLinks
  status: "pending" | "ready";  // "pending" until the client's text is pasted in
  lastUpdated: string | null;   // ISO date, ONLY if the client gives one; never invent today's date
  intro: LegalBlock[];          // optional opening text, empty when pending
  sections: LegalSection[];     // empty when pending
};
```
Create `content/legal/privacy-policy.ts`, `terms.ts` and `refund-policy.ts`, each with `status: "pending"`, `lastUpdated: null`, empty `intro`/`sections`, and the title taken from `site.footerLinks` (no new wording). Add at the top of each file:
```ts
// ⚠ CLIENT CONTENT ONLY. Paste the client's approved text here, then set status: "ready".
// Do not write or edit legal wording in code.
```
Inline formatting inside strings: support only `**bold**` and `[label](url)` links (a tiny parser; no raw HTML, which keeps it safe). Links to other site pages use relative URLs.

## 2. Template component: `components/legal/LegalPage.tsx` (server component)
- `status === "pending"` → render the existing `ComingSoon` look (title + "Content coming soon."), plus the existing booking CTA (`BookingTrigger variant="compact"`, text `site.primaryCta`) under it, so the page isn't a dead end. No other text.
- `status === "ready"` → the full document layout:
  - **Page header:** the h1 title (`--text-h2` size on mobile, display-ish on laptop+), and "Last updated: {date}" **only if** `lastUpdated` is set (format `en-IN`, e.g. "12 January 2027"; "Last updated:" is a UI label).
  - **Table of contents** built from the section headings:
    - Laptop/Desktop: a **sticky left sidebar** (3/12 cols), with the active section highlighted via IntersectionObserver and a gradient indicator bar that slides between items (Motion `layoutId`).
    - Tablet: a collapsible "On this page" panel (UI label) at the top (shadcn Accordion), closed by default.
    - Mobile: the same collapsible panel, full width, plus a small floating "back to top" button (44px, bottom-right, above the MobileCTA bar and the safe area) that appears after 2 screens of scrolling.
  - **Body:** 9/12 cols on laptop+, max 72ch, a comfortable reading typography (body 17px, line-height 1.75, h2 Fraunces 26–30px, h3 20–22px, lists with custom royal markers, `note` blocks as a soft `surface` callout with a royal left border).
  - Each section has an id and `scroll-margin-top` = the header height + 16px. Section headings get a hover/focus "#" anchor link (copy link) for sharing.
- `<article>` semantics, one h1, h2 per section, h3 inside.

## 3. Print styles (legal pages get printed and saved as PDF)
`@media print`: hide the header, footer, MobileCTA, TOC and buttons; use a black-on-white serif body; show link URLs after link text; avoid page breaks inside list items and headings; add the page title + "AmpyLearn" at the top.

## 4. Per-device check
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| 1 col, the TOC collapsible at the top, back-to-top button | 1 col max 720px, TOC collapsible | TOC sticky left + body | same, max width 1280 |

## 5. Test fixture (dev only)
Create `content/legal/__fixture__.ts` with **clearly fake placeholder structure** ("Section heading 1", "Paragraph text.", "List item.") and a dev-only route `/legal-preview` (only when `NODE_ENV === "development"`; it returns 404 in production) that renders the template with the fixture, so you can design and test the "ready" state **without inventing real legal text**. Delete nothing from it in production builds; just exclude the route.

## Acceptance checklist
- [ ] The 3 legal pages still show the placeholder (status pending), now with the booking button.
- [ ] `/legal-preview` (dev) shows the full "ready" layout: the TOC works on all devices, the active section tracks while scrolling, and the anchors land below the sticky header.
- [ ] Print preview of `/legal-preview` looks like a clean document.
- [ ] No legal wording was written anywhere in the code or content.
- [ ] `/legal-preview` returns 404 in `npm run build && npm start`.
