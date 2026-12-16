# PROMPT 26: Multi-Page Navigation, Route Transitions & Scroll Behaviour

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Motion Designer** continuing AmpyLearn. Read `CLAUDE.md`.

The site now has several routes: `/`, `/academic-team`, `/book`, `/contact`, `/privacy-policy`, `/terms` and `/refund-policy`, plus 404. The shell was first built around a single landing page. Goal: make moving **between pages** feel seamless, correct and smooth on **every device**, without breaking Lenis, GSAP or the preloader.

## 1. Header & navigation across routes
- Nav links that point to Home sections (`/#approach` etc.):
  - On `/`: smooth-scroll with `scrollToSection` (existing).
  - On other pages: navigate to `/` and then scroll to the section **after** the Home page has mounted, its ScrollTriggers have refreshed and its fonts are ready. Implement `lib/pendingHash.ts`: store the target hash, and let the Home page consume it on mount (with the correct header offset).
- Active states:
  - `/academic-team` → "Academic Team" active (pathname).
  - `/` → the section-based active state (existing IntersectionObserver), only on `/`.
  - Other pages → none active.
- The mobile menu closes on route change. The header's hide-on-scroll state resets to visible on route change.
- The header CTA and the MobileCTA work on every page. The MobileCTA is hidden on `/book` (existing) and on 404/error pages.

## 2. Scroll restoration & Lenis
- On a forward navigation to a new page: scroll to the top **instantly** (`lenis.scrollTo(0, { immediate: true })` or `window.scrollTo(0,0)` when Lenis is off), before the transition reveals the new page.
- On back/forward (popstate): restore the previous scroll position for that page (store positions per pathname in `sessionStorage`; restore after the page's ScrollTriggers refresh). Test this especially with the pinned Challenges/Steps sections on Home.
- Call `ScrollTrigger.refresh()` after each route's content mounts (once, debounced). Verify that `ScrollTrigger.getAll()` contains only the current page's triggers after every navigation.
- Lenis must be resumed (`lenis.start()`) after any navigation that happened while the menu or booking dialog was open.

## 3. Route transition (subtle, premium)
Use `app/template.tsx` with Motion (or the View Transitions API via `next/navigation` support if stable in our Next.js version; pick one and document why):
- **Exit:** the current page fades to 0 (180ms).
- **Enter:** the new page fades in and rises 12px (320ms, ease-out). The header and footer stay in place (they're outside the template).
- An optional thin gradient progress bar at the top of the viewport during navigation (brand gradient, 2px), only if the navigation takes > 150ms.
- **Reduced motion:** no transition (an instant swap).
- **Mobile:** shorter durations (exit 120ms, enter 240ms) and no translate (fade only), for snappier feel on phones.
- The preloader runs **only on the first visit of a session** (existing rules), never on client-side navigations.

## 4. Prefetch & performance
- `next/link` prefetch stays on for nav links (default viewport prefetch).
- Heavy page-specific chunks (Home 3D, the Team constellation, the globe) must not load on other pages. Verify with the Network tab: going `/contact` → `/` loads the Home hero chunk only then.
- WebGL contexts: when leaving a page, the canvas unmounts and its renderer is disposed (`gl.dispose()`, geometries/materials disposed). Check `chrome://gpu` or watch for "Too many active WebGL contexts" warnings after 10 Home ↔ Team navigations.

## 5. Deep links
- Direct visits to `/#faqs`, `/academic-team#excellence` and `/privacy-policy#<section>` land correctly below the header, after the preloader if it plays.
- Shareable section anchors on the Team page use the section ids from Prompt 12.

## 6. Test matrix
| Scenario | Mobile 390 | Tablet 820 | Laptop 1280 | Desktop 1920 |
|---|---|---|---|---|
| Home → Academic Team (nav) | | | | |
| Academic Team → "FAQs" nav link (lands on the Home FAQ) | | | | |
| Home (scrolled into pinned Challenges) → Team → Back | | | | |
| Footer link → Privacy → Back | | | | |
| Open the mobile menu → tap a page link: menu closes, Lenis resumes on the new page | | | | |
| Open the booking form → close it → navigate: scrolling works on the new page | | | | |
| 10× Home ↔ Team: no WebGL warnings, no orphan triggers | | | | |
Fill in this table in your report.

## Acceptance checklist
- [ ] All the scenarios above pass on all 4 device sizes.
- [ ] No double scroll jumps, no flash of the old page, no layout shift on enter.
- [ ] Back/forward restores the scroll position, including on Home with pinned sections.
- [ ] Reduced motion: instant page swaps; everything else still works.
