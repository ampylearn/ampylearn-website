# PROMPT 25: 404 (Not Found) & Error Pages

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`.

The source documents don't cover error pages, but every production site needs them. Keep them **minimal**: short UI labels only, no marketing copy, no jokes, no new claims.

## 1. Allowed text (UI labels only)
- 404 heading: "Page not found"
- 404 line: "The page you're looking for doesn't exist or has moved."
- Error heading: "Something went wrong"
- Error line: "Please try again."
- Buttons: "Back to home", "Try again"
- Plus the existing primary CTA `site.primaryCta` (opens booking) and the existing nav links.
Put these labels in `content/system.ts` (so all text still lives in `/content`), with a comment `// UI labels, not client copy`.

## 2. `app/not-found.tsx`
- Uses the normal site layout (header + footer).
- Centre stage: the **emblem logo** (`/brand/emblem.webp`, uniform scale, unchanged), 160px mobile / 200px tablet / 240px laptop+, with the subtle gold glow behind the star anchor (reuse the preloader `Glow` overlay and `anchors.ts`). **The logo itself is never altered.**
- A large outlined "404" in Fraunces (decorative, `aria-hidden`; the h1 is "Page not found").
- Buttons: "Back to home" (primary) + `BookingTrigger` (secondary). Below: the nav links as a simple list of helpful destinations (Our Approach, Educators, Academic Team, How It Works, Programs, FAQs).
- Metadata: title "Page not found", `robots: noindex`.

## 3. `app/error.tsx` (client) and `app/global-error.tsx`
- `error.tsx`: inside the layout; the heading + line + a "Try again" button (calls `reset()`) + "Back to home". Log the error to the console (and to a future monitoring hook, `lib/monitoring.ts`, a no-op stub for now).
- `global-error.tsx`: its own minimal `<html><body>` with inline styles (fonts may not load); white background, navy text, the wordmark logo image, the same labels.
- Never show stack traces to users.

## 4. Per-device layout
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| stacked, centred, buttons full-width, min-height `calc(100svh - header)` | centred, buttons auto-width side by side | centred, the emblem left + text right (2 cols) | same, more whitespace |

## 5. Motion
The emblem fades and scales in (0.96 → 1), the star glow pulses once, and the buttons Reveal. Reduced motion → static.

## Acceptance checklist
- [ ] `/this-does-not-exist` shows the 404 page with a correct 404 HTTP status (check in the Network tab) and noindex.
- [ ] Throwing a test error in a component (temporarily) shows `error.tsx`, and "Try again" recovers.
- [ ] The logo is unaltered (same pixels, uniform scale).
- [ ] It looks right at 360, 768, 1024 and 1440px. The MobileCTA bar doesn't cover the buttons.
