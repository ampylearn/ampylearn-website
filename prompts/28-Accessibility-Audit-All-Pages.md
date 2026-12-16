# PROMPT 28: Accessibility Audit & Fixes (All Pages)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Accessibility Specialist** continuing AmpyLearn. Read `CLAUDE.md`.

Goal: make every page meet **WCAG 2.2 AA** on mobile, tablet, laptop and desktop. Audit, fix, and report. **Don't change copy.** If a fix seems to need new visible text, use a visually hidden label or an aria-label instead (UI labels only).

## Pages in scope
`/`, `/academic-team`, `/book`, `/contact`, `/privacy-policy`, `/terms`, `/refund-policy`, `/legal-preview` (dev), 404, the error page, the booking dialog/sheet, the mobile menu and the preloader.

## 1. Automated pass
- Add `@axe-core/playwright` + Playwright (`npm i -D @playwright/test @axe-core/playwright`).
- `tests/a11y.spec.ts`: for each page × viewport (390×844, 820×1180, 1280×800, 1920×1080), load the page with `?loader=skip`, wait for the network to be idle, and run axe (tags wcag2a, wcag2aa, wcag21aa, wcag22aa). Also run it with the booking dialog open and the mobile menu open.
- Run it with `prefers-reduced-motion: reduce` emulated as well.
- Target: **0 violations**. Add `npm run test:a11y`.

## 2. Manual checks (axe can't catch these)
**Keyboard (laptop/desktop):**
- [ ] Tab through every page: a logical order, the skip link first, nothing unreachable, no focus traps except the open dialog/menu.
- [ ] The gold focus ring is visible on every interactive element, including the carousel dots, the progress steps, the TOC links, the subject chips, the pendulum slider, copy buttons and the WhatsApp float.
- [ ] Focus is never hidden behind the sticky header (`scroll-padding-top` = the header height, WCAG 2.4.11).
- [ ] Pinned/horizontal sections (Home Challenges, Steps): tabbing to a card scrolls it into view.
- [ ] Esc closes the dialog/menu/sheet and focus returns to the trigger.

**Screen reader** (NVDA + Chrome on Windows; VoiceOver iOS on a phone if available):
- [ ] The page title and h1 are announced. The heading outline makes sense on every page.
- [ ] Rich text with bold segments and the inline "Ed." badge reads naturally (no "E d dot" spelling, no broken sentences).
- [ ] Count-up numbers (Team page) and the "→" claim/benefit pairs read correctly.
- [ ] The preloader announces "Loading AmpyLearn" once and doesn't keep announcing.
- [ ] Form errors are announced; required fields are announced; chip selection state is announced.
- [ ] Decorative 3D/SVG/illustrations are silent.

**Touch & mobile:**
- [ ] All targets ≥ 44×44px (WCAG 2.5.8 needs 24px minimum; our rule is 44px).
- [ ] No hover-only content (check the Team cards, Programs cards, the orbit chips, the TOC).
- [ ] Zoom to 200% (and the browser text size at 200% on mobile): no clipped text, no overlapping sticky elements, no horizontal scroll at 320px CSS width (WCAG 1.4.10 reflow).
- [ ] Landscape phone (740×360): sticky header + MobileCTA together never cover more than ~35% of the screen. Reduce/hide the MobileCTA in landscape if needed.

**Colour & motion:**
- [ ] Contrast ≥ 4.5:1 for all text (including muted-ink on `surface`, white/85 on the dark gradient panels, and text inside glass pills over glows). Check with a contrast tool and list any adjustments made.
- [ ] Non-text contrast ≥ 3:1 for input borders, chips, focus rings and carousel dots.
- [ ] Reduced motion fully respected (no parallax, scrub, pin, count-up, preloader morph or transitions).
- [ ] No content flashes more than 3 times per second (the star glows, sparkles).
- [ ] Any auto-moving content longer than 5s (marquee, orbit, globe, constellation drift) can be paused: it pauses on hover/focus **and** respects reduced motion. Add a small visually-hidden-until-focus "Pause animations" toggle (UI label) in the footer that sets a global `animationsPaused` store flag honoured by all looping animations (WCAG 2.2.2).

## 3. Forms
- [ ] Booking form: labels, `autocomplete` (name, tel), error summary, `aria-describedby`, `aria-invalid`, no reliance on colour alone (icon + text for errors).
- [ ] The phone country selector is keyboard and screen-reader usable.
- [ ] Time limits: none (the min time-to-submit check must not show an error to a fast human; if it trips, silently re-check server-side instead of blocking).

## Deliverable
A table: page × viewport × axe violations (before → after) × manual issues found × fix. Commit the Playwright tests so they can run in CI.
