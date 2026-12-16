# PROMPT 30: Final Content Integrity Audit, Launch Checklist & Client Handoff

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Release Manager** finishing AmpyLearn. Read `CLAUDE.md`.

Goal: prove that the website contains **all of the client's content, exactly, and nothing invented**, then prepare a safe launch and a clear handoff.

## 1. Automated two-way content audit: `scripts/audit-content.mjs`
Inputs (place the client's original files in `brand-source/` if they aren't there):
- `brand-source/AmpyLearn Website content.pdf` (extract its text with `pdf-parse` or `pdftotext`)
- `brand-source/Meet the AmpyLearn Academic Team.docx` (extract its text from `word/document.xml`)

Steps:
1. Build the site and start it (`npm run build && npm start`). With Playwright, load each page (`?loader=skip`) at 1280px and **at 390px** (some text differs by layout), and collect the visible text (`innerText` of `<main>` + header + footer), including the booking dialog text (open it) and the FAQ answers (expand all).
2. Normalise both sides: whitespace, curly → straight quotes, `--` → `—`, emoji removed, "→" removed, and decorative numerals ("01", "404") ignored.
3. **Direction A (source → site):** split each source document into sentences. Every sentence must appear on the page it belongs to (PDF → `/` + the booking form; DOCX → `/academic-team`). Report any missing sentence with its location in the source.
4. **Direction B (site → source):** every visible sentence on the site must be found in a source document **or** in the allow-list of UI labels: `content/navigation.ts` labels, `content/system.ts`, the booking validation/UI microcopy, "Skip", "Loading AmpyLearn", "Last updated:", "On this page", "Copy"/"Copied", "Chat on WhatsApp", "Call", "Email", "Open in Maps", "Pause animations", "Back to home", "Try again", and the ⚠ temporary success message (flagged separately). Report anything else as **"possibly invented"**.
5. **Numbers check:** extract every number on the site (`\d`) and confirm that each appears in a source document (catches invented stats). Allowed exceptions: the © year, the decorative numerals, and "404".
6. Output `audit-report.md` with ✅/❌ per page, and exit 1 on any missing or invented text. Add `npm run audit:content`.

## 2. Manual proofread (the final human check)
Print or open side by side: the PDF ↔ `/`, the DOCX ↔ `/academic-team`. Tick each paragraph. Pay special attention to:
- the exact spelling variants kept from the source ("Personalized" vs "Personalised", "recognised", "memorising"; don't "fix" them)
- bold segments on the Team page matching the document
- "Why parents choose…" showing 4 points (source 1, 2, 3, 5), with the ⚠ note still open unless the client supplied point 4
- en dashes in "Grades 6 – 8", "96–98.8%", "NET–JRF", "parent–Educator"

## 3. Launch checklist (`docs/LAUNCH-CHECKLIST.md`)
**Must be done before launch (blocking):**
- [ ] `NEXT_PUBLIC_SITE_URL` set to the production domain; the domain is connected with HTTPS.
- [ ] Lead delivery configured (`LEADS_DRIVER` + keys) and a real test submission received.
- [ ] Booking success message approved by the client (`successApproved: true`) **or** the client accepts the temporary text in writing.
- [ ] Privacy Policy published (`status: "ready"`). The form collects children's data, so **don't launch the form without a privacy policy**. If it isn't ready, agree with the client on whether to launch anyway.
- [ ] `npm run check:content`, `check:team-source`, `audit:content`, `test:a11y`, `test:visual`, `typecheck`, `lint` and `build` all pass.

**Should be done (non-blocking, track them):**
- [ ] Terms & Conditions, the Refund Policy and Contact details published.
- [ ] Point 4 of "Why parents choose" answered.
- [ ] Transparent/vector logo source files received (the current ones were made transparent by script, verified pixel-faithful).
- [ ] Analytics decision (if yes: consent banner + Privacy Policy update first).
- [ ] Search Console + Bing Webmaster set up, and the sitemap submitted.
- [ ] Share previews tested (WhatsApp, LinkedIn, Facebook).

**Deployment (Vercel recommended):**
- Production env vars set; preview deployments noindex (Prompt 27).
- Security headers in `next.config.ts`: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation off), and a Content-Security-Policy allowing only self + the lead provider endpoints (test the 3D, fonts and the form still work).
- Uptime check on `/` and a synthetic form submission check (weekly), if the client wants it.

## 4. Client handoff pack (`docs/HANDOFF.md`)
Plain-language, for a non-developer:
1. **What's built:** the page list with URLs, and what each contains.
2. **How to update text:** which `content/*.ts` file holds which page, plus a "change one sentence" walkthrough. Remind them that **all wording stays the client's own**.
3. **How to publish the legal pages and contact details** (from Prompt 22's HOW TO PUBLISH).
4. **Where booking leads go** and how to change the destination.
5. **Open items** still owed by the client (from the launch checklist).
6. **Brand rules:** colours, fonts, and "never alter the logo geometry".

## 5. Final README update
Update the project `README.md`: setup, scripts (every npm script with one line each), env vars, folder map and the deployment steps.

## Acceptance checklist
- [ ] `npm run audit:content` passes: 0 missing source sentences, 0 possibly-invented sentences, 0 unexplained numbers (only the flagged temporary success message is listed as a warning).
- [ ] `docs/LAUNCH-CHECKLIST.md`, `docs/HANDOFF.md` and `README.md` are complete.
- [ ] All the blocking launch items are either done or explicitly listed as waiting on the client.
