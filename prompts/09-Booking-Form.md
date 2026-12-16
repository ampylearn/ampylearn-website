# PROMPT 09: Section 6, "Start Your Free Exploration Session" Booking Form

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. All labels and options come from `content/booking.ts`.

Goal: build the **lead-capture booking form**. It is the main conversion point of the whole site. The source says: *"When a parent clicks the primary CTA button, a clean pop-up or dedicated page opens with this short, high-conversion form."* Build **both**: a popup (from every CTA) and a dedicated `/book` page. They use the same form component.

## 1. Fields (exact labels, types and options)
| # | Label | Control | Rules |
|---|---|---|---|
| 1 | Parent's Full Name | text input, `autocomplete="name"` | required, 2–80 chars |
| 2 | WhatsApp / Mobile Number | tel input, `inputmode="tel"`, `autocomplete="tel"` + a country-code selector (default 🇮🇳 +91) | required; validate with `libphonenumber-js` (`isValidPhoneNumber`); store as E.164 |
| 3 | Pupil's Name | text input | required, 2–80 chars |
| 4 | Current Grade Level | shadcn Select: Grade 6, Grade 7, Grade 8, Grade 9, Grade 10, Grade 11, Grade 12 | required |
| 5 | School Board | shadcn Select: CBSE / ICSE / State Board / International / Other | required |
| 6 | Primary Focus Area / Subject(s) | multi-select **chips** (checkbox semantics): Physics, Chemistry, Mathematics, Biology, General Science | at least 1 |
| 7 | One Quick Question (Optional): "What is the biggest challenge your pupil currently faces in their studies?" | textarea (4 rows, auto-grow, 500-char limit with a counter) | optional |
| — | Submit button: **Request My Free Exploration Session** | | |

Header inside the popup/page: title **Start Your Free Exploration Session** and the line **No obligation. Discover how your child's mind learns best.**

**Grade prefill:** if `bookingPrefill.gradeBand` is set (from a Programs card), show that band's grades first in the Select and highlight them (for example 9–10 → Grade 9, Grade 10 at the top). **Don't auto-select a value.** The parent still chooses.

## 2. Files
```
components/booking/schema.ts          zod schema (shared client + server)
components/booking/BookingForm.tsx    react-hook-form + shadcn Form
components/booking/SubjectChips.tsx   accessible multi-select chips
components/booking/PhoneField.tsx     country code + number
components/booking/BookingRoot.tsx    REPLACE the placeholder: Dialog (tablet/laptop/desktop) / Sheet (mobile)
components/booking/SuccessState.tsx
app/book/page.tsx                     dedicated page
app/actions/book-session.ts           server action
lib/leads.ts                          delivery adapter (⚠ destination TBD)
```

## 3. Container per device
| | Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|---|
| Popup type | shadcn **Sheet, side="bottom"**, height `92dvh`, rounded top 24px, drag-handle bar, scrolls internally | **Dialog** centred, width 640px, max-height `90dvh`, scrolls internally | **Dialog** 2-panel, 920px wide: left brand panel (36%) + right form (64%) | same as laptop, 980px |
| Field grid | 1 column | 2 columns (name+phone, pupil+grade, board full, subjects full, question full) | 2 columns in the form panel | 2 columns |
| Submit | full width, sticky at the bottom of the sheet with a safe-area inset | full width | full width of the form panel | same |

**Left brand panel (laptop+ only, decorative):** the `--gradient-brand-deep` background, a large faded `StaircaseIcon` + `Swoosh` + gold `StarBurst`, the emblem logo inside a white chip, and the trust line repeated **only if** it is not already shown in the form header (don't duplicate text; move the trust line into this panel on laptop+). No new copy.

**Mobile keyboard handling:** when an input is focused, it must scroll into view above the virtual keyboard (use `dvh` units + `scrollIntoView({block:"center"})` on focus). The sticky submit button must not cover the focused field. Test with an iOS Safari emulation.

**While open:** `lenis.stop()`, body scroll locked, focus trapped, `Esc`/overlay click closes (with a "discard?" check **only if** fields are dirty: use a simple shadcn AlertDialog with the UI microcopy "Discard your details?", Cancel / Discard). Closing returns focus to the CTA that opened it.

## 4. Form UX details
- **Optional 2-step mode** (enable on mobile only, to shorten the visible form): Step A = Parent's Full Name, WhatsApp / Mobile Number. Step B = Pupil's Name, Grade, Board, Subjects, Question. Show a progress bar (2 segments) with a Motion slide transition between steps; "Next" / "Back" buttons (UI labels). Tablet+ shows a single step.
- Inline validation on blur, then on change after the first error. Error text sits under the field in red-600, linked via `aria-describedby`, and the field gets a red ring.
- On a failed submit: focus the first invalid field, and shake it slightly (Motion x keyframes, disabled for reduced motion).
- **SubjectChips:** each chip is a `role="checkbox"` button with `aria-checked`, a 44px min height and an icon (Atom, FlaskConical, Sigma, Dna, Microscope). Selected = royal background, white text and a check icon, with a spring scale animation. Wrap with `role="group"` + `aria-labelledby` pointing to the label. Mobile: chips wrap into 2 columns.
- Select (Grade/Board): shadcn Select works well on touch; make sure the popover isn't clipped inside the Sheet (use the portal).
- Submit button states: default → loading (spinner + `aria-busy`, disabled) → success. Prevent double submit.
- Add a **honeypot** hidden field (`company`) + a minimum time-to-submit check (≥ 3s) to block bots.

## 5. Server action: `app/actions/book-session.ts`
- `"use server"`. Parse with the same zod schema (never trust the client), and normalise the phone to E.164.
- Rate-limit by IP (simple in-memory LRU for now: 5 per 10 minutes; leave a TODO to move to Upstash/Redis in production).
- Call `deliverLead(lead)` from `lib/leads.ts`. **⚠ The destination is not decided yet.** Implement an adapter interface with these drivers:
  - `console` (default in dev: logs the lead)
  - `email` via Resend (env: `RESEND_API_KEY`, `LEADS_TO_EMAIL`)
  - `webhook` (env: `LEADS_WEBHOOK_URL`, for Google Sheets via Apps Script, Zapier or a CRM)
  Choose with `LEADS_DRIVER` in `.env`. Create `.env.example` documenting each variable, and **never commit real keys**.
- Return `{ ok: true }` or `{ ok: false, fieldErrors | message }`. Never leak internal errors.
- Collect **only** the listed fields (children's data needs minimal collection). Don't add tracking IDs to the stored lead beyond a timestamp and the source page path.

## 6. Success state
- Replace the form with: a `GoldSparkle` burst + an animated check inside a gradient circle + a confetti of tiny gold stars (Motion, 1.2s, reduced motion = none).
- **Copy:** the source does not provide success wording. Use `booking.successTitle` / `booking.successMessage` from content. They are `null` now, so render this temporary placeholder and flag it clearly:
  `// ⚠ TEMP COPY, client must approve:` "Thank you! Your request has been received." This is the only temporary text allowed. Keep it in content, not hard-coded.
- A "Close" button (UI label). On `/book`, show a "Back to home" link instead.
- Fire a `booking_submitted` event on `window.dataLayer` if it exists (for analytics later), without personal data.

## 7. Dedicated `/book` page
- Metadata title: "Start Your Free Exploration Session".
- Layout: mobile = form full-width with the header text above; tablet = a centred card 640px; laptop+ = 2 columns: a left brand panel (sticky, the same decorative panel as the dialog, taller, with the hero's 3D `GoldStar` as a small static SVG) + a right form card.
- If a user lands on `/book`, the global header CTA still opens the dialog. That's fine, but hide the MobileCTA bar on `/book`.

## 8. Accessibility checklist
- Every input has a visible `<label>`. Required fields are marked with `aria-required` and a visible "*" (decorative; announce "required" via aria).
- The error summary is announced via an `aria-live="polite"` region on failed submit.
- The colour contrast of the placeholder text is ≥ 4.5:1, or don't use placeholders as labels.
- The Dialog has `aria-labelledby` pointing to the title and `aria-describedby` pointing to the trust line.

## Acceptance checklist
- [ ] Every CTA on the site opens the form. The Programs cards' CTAs reorder the grade options.
- [ ] 360×740 (iPhone SE-ish) and 390×844: a bottom sheet with a 2-step flow, the keyboard never hides the active field, and the submit button is reachable.
- [ ] 768×1024 & 820×1180: a centred dialog with a 2-column grid. Selects open correctly inside the dialog.
- [ ] 1024/1280/1440/1920: a 2-panel dialog, centred and never taller than the viewport (internal scroll).
- [ ] Validation works client- and server-side (test by disabling JS validation).
- [ ] With `LEADS_DRIVER=console`, a submission logs a clean lead object in the terminal.
- [ ] Tab order, Esc, focus return and screen-reader labels all work.
- [ ] Field labels and options match `content/booking.ts` exactly.
