# PROMPT 22: Privacy, Terms & Refund Pages, Wiring + Client Content Request

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer** continuing AmpyLearn. Read `CLAUDE.md`. Use the template from Prompt 21.

## 1. Wire the 3 routes to the template
Replace the `ComingSoon` usage in:
- `app/privacy-policy/page.tsx` → `<LegalPage doc={privacyPolicy} />`
- `app/terms/page.tsx` → `<LegalPage doc={terms} />`
- `app/refund-policy/page.tsx` → `<LegalPage doc={refundPolicy} />`

Metadata per page:
- `title` = `doc.title` (the footer label)
- `description`: **none while pending**. When ready, use the first sentence of the client's intro, verbatim.
- `robots`: `{ index: false }` **while `status === "pending"`** (don't let search engines index "coming soon" pages); index normally when ready.
- `alternates.canonical` = the route.
- `app/sitemap.ts`: include each legal page **only when its status is "ready"** (read the status from content).

## 2. Cross-links the client's text will likely need
Make the template's link parser resolve these relative links (no new text, just routing):
`/privacy-policy`, `/terms`, `/refund-policy`, `/contact`, `/book`, `/`.

## 3. Facts the site already reveals (for the client's lawyer, not for the site)
Create `docs/CLIENT-CONTENT-REQUEST.md` (an internal file, **not rendered on the site**) listing exactly what the client must provide. Write it as **questions and facts about how the site works**, not as policy wording. Include:

**For the Privacy Policy, facts about the site (from the code):**
- The booking form collects: Parent's Full Name, WhatsApp / Mobile Number, Pupil's Name, Current Grade Level, School Board, Primary Focus Area / Subject(s), and an optional note on the pupil's biggest challenge. It also stores a timestamp and the page the form was submitted from.
- Where the submissions are delivered (the `LEADS_DRIVER` setting: email / webhook / other). ⚠ To be confirmed.
- Whether any analytics, cookies or pixels are used (currently none; list them if added later).
- The data concerns **children** (Grades 6–12) and is submitted by parents. Ask the client to have their lawyer confirm compliance with India's **Digital Personal Data Protection Act, 2023** (including its provisions on children's data and parental consent) and any rules for international families, since the content mentions families "wherever in the world".
- Questions: data retention period? Who can access the leads? A contact for privacy requests? A grievance officer's name and contact (if required)?

**For Terms & Conditions, questions:** the services covered, the eligibility/age of the account holder (parent), session scheduling and conduct, intellectual property of materials and simulations, limitation of liability, governing law/jurisdiction (city), and the effective date.

**For the Cancellation & Refund Policy, questions:** whether the free exploration session has any conditions, how paid sessions/packages are cancelled or rescheduled, notice periods, refund eligibility and timelines, the refund method, and who to contact.

**For Contact Us:** email, phone, WhatsApp number, address (registered and/or operational), working hours, and social profiles.

**Other pending items** (from earlier prompts): the success-message wording after the booking form, point 4 of "Why parents choose" on the Team page, the production domain, transparent logo source files (if available), and the lead destination.

Also add a `// HOW TO PUBLISH` section at the end: paste the approved text into `content/legal/<page>.ts` as sections/blocks, set `lastUpdated` to the client's effective date, set `status: "ready"`, then run `npm run check:content` and `npm run build`.

## 4. Content check updates (`scripts/check-content.ts`)
- When `status === "ready"`: require a non-empty `sections`, and require that every section has a heading and at least one block. Flag any "lorem", "TODO", "[insert" or "XX" text.
- When `status === "pending"`: require empty `sections` and `lastUpdated === null` (stops half-finished content from going live).
- Print a summary line: `Legal pages: privacy (pending), terms (pending), refund (pending)`.

## Acceptance checklist
- [ ] All 3 routes render through `LegalPage` with the pending placeholder and the CTA, `noindex` while pending.
- [ ] `docs/CLIENT-CONTENT-REQUEST.md` exists, written as facts + questions, with **no drafted legal sentences**.
- [ ] Switching one page to a test "ready" state with the fixture data (locally, not committed) shows it in the sitemap and removes `noindex`.
- [ ] `npm run check:content` prints the legal status summary and passes.
