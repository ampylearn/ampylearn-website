# PROMPT 02: Motion Engine (Lenis + GSAP + Motion) & Responsive Device Hooks

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing the AmpyLearn project. Read `CLAUDE.md` first and follow it.

Goal: build the **animation infrastructure and reusable motion components** that every section will use. They must behave correctly on **Mobile, Tablet, Laptop and Desktop**, on touch and mouse, and with reduced motion. No page sections yet.

## 1. Device and capability hooks (`hooks/`)
Create SSR-safe hooks (return a safe default on the server, update after mount, and never cause hydration mismatches):
- `useBreakpoint()` → `"mobile" | "tablet" | "laptop" | "desktop"` using `matchMedia` at 768 / 1024 / 1440.
- `useIsTouch()` → true when `(hover: none) or (pointer: coarse)`.
- `useReducedMotion()` → wraps `prefers-reduced-motion: reduce`. Also export a helper for GSAP code.
- `useDeviceTier()` → `"high" | "mid" | "low"`. It is low if any of these are true: WebGL is unavailable, `navigator.hardwareConcurrency <= 4`, `navigator.deviceMemory <= 4`, `saveData` is on, or reduced motion is on. It is mid for touch tablets/phones that pass the check. Otherwise high. The 3D scenes will use this to decide quality (DPR, particle count, postprocessing on/off, or a static image).
- `useInViewport(ref, rootMargin)` → an IntersectionObserver boolean (used to mount and unmount 3D canvases).

## 2. Global store (`lib/store.ts`, zustand)
```
heroProgress: number            // 0..1 written by GSAP, read by the 3D hero
bookingOpen: boolean; openBooking(prefill?: BookingPrefill); closeBooking()
bookingPrefill: BookingPrefill | null   // type BookingPrefill = { gradeBand?: "6-8" | "9-10" | "11-12" }
loaderDone: boolean; setLoaderDone()
```

## 3. Smooth scroll + GSAP sync (`components/motion/SmoothScroll.tsx`, client)
- Use `ReactLenis` from `lenis/react` with `root`, `autoRaf: false`, `lerp: 0.1`, `smoothWheel: true`, `syncTouch: false` (**keep native touch scrolling on phones and tablets**, which feels right and avoids scroll-jank on iOS).
- Register `ScrollTrigger` and `SplitText` once (`lib/gsap.ts` exporting `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP`).
- Sync: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add((t) => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`.
- **Reduced motion:** don't mount Lenis at all. Native scroll.
- Expose `scrollToSection(id)` that uses `lenis.scrollTo` with an offset equal to the header height (64px on mobile, 72px tablet, 80px laptop+), falling back to `element.scrollIntoView`. Anchor links (`/#faqs`) must work with and without Lenis.
- `ScrollTrigger.config({ ignoreMobileResize: true })` so mobile address-bar show/hide doesn't cause jumps.
- Call `ScrollTrigger.refresh()` after fonts load (`document.fonts.ready`) and after the loader finishes.
- Use `gsap.matchMedia()` as the **standard pattern** for any responsive GSAP animation. Create `lib/gsapMedia.ts` exporting these queries:
  ```
  mobile:  "(max-width: 767px)"
  tablet:  "(min-width: 768px) and (max-width: 1023px)"
  laptopUp:"(min-width: 1024px)"
  reduce:  "(prefers-reduced-motion: reduce)"
  ```
  Write a short doc comment explaining that pinned/horizontal scroll effects are **laptopUp only**, while mobile and tablet get simpler vertical reveals.

Mount `<SmoothScroll>` in `app/layout.tsx` around `{children}`.

## 4. Reusable motion components (`components/motion/`)
Each must be client-side, typed, accessible and responsive, and must respect reduced motion.

1. **`<Reveal>`** (Motion): fade + 24px rise when in view (`whileInView`, `viewport={{ once: true, amount: 0.25 }}`). Props: `delay`, `y`, `as`. Use a smaller travel on mobile (16px). Reduced motion → opacity only.
2. **`<Stagger>` + `<StaggerItem>`**: staggered children (0.08s). Used for card grids.
3. **`<SplitHeadline>`** (GSAP SplitText): splits by words (and lines) and animates `yPercent: 110 → 0, opacity, filter blur(8px → 0)` with a stagger of 0.06. Props: `as` (h1/h2), `trigger: "load" | "inView"`, and `highlight: string[]`, the words that get the `.text-gradient-brand` class. **Must keep real text for SEO and screen readers** (use `aria` on the parent, and revert the split on unmount). Re-split on resize (SplitText `autoSplit`). Reduced motion → no split, plain text.
4. **`<ScrubText>`** (GSAP): word-by-word opacity 0.15 → 1 scrubbed by scroll. Laptop+ scrubs. On mobile/tablet, each paragraph simply fades in.
5. **`<MagneticButton>`** (Motion): follows the cursor within ±10px with a spring. **Only when `(hover:hover)`**. On touch it is a normal button with a `whileTap={{scale:0.97}}` press state.
6. **`<TiltCard>`** (Motion): 3D tilt ±6° following the pointer, plus a light glare highlight. Mouse only. Touch gets a press-scale.
7. **`<CountUp>`**: counts a number when in view. Accepts the raw string from content (for example `"96–98.8%"`), animates only the numeric parts, and keeps the rest as-is. The final text must equal the original string exactly.
8. **`<Marquee>`**: CSS-transform infinite loop of pill items. Duplicate the items for a seamless loop. Pause on hover (mouse) and on `focus-within`. Speed prop. Reduced motion → a static wrapping row.
9. **`<DrawSVGPath>`** (GSAP): animates `stroke-dashoffset` of an SVG path on scroll (scrub) or in view. Used for the logo's "swoosh" lines and staircase lines.
10. **`<GoldSparkle>`** (Motion): a burst of 6–10 tiny 4/8-point gold stars (`#EEAB2B`) radiating from a point and fading. Triggered imperatively (`ref.burst()`). Used on CTA clicks and form success.

## 5. Shared SVG brand motifs (`components/brand/motifs/`)
Hand-draw simple, clean SVG React components inspired by the logo (keep them on-brand and minimal, not copies of the full logo):
- `StarBurst` (8-point gold star with a soft glow)
- `Swoosh` (an arc stroke with a cyan → navy gradient that tapers)
- `StaircaseIcon` (5 ascending steps, royal → cyan)
- `ClimberIcon` (an abstract figure with arms up)
- `GradCap`
Each accepts `className`, `title` (for a11y) or `aria-hidden`.

## 6. Motion lab page (temporary): `app/motion-lab/page.tsx`
Show every component above working, with enough scroll height to test ScrollTrigger. Add the breakpoint badge from Prompt 01. We delete this page in Prompt 10.

## 7. Per-device behaviour summary (must be true)
| Behaviour | Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|---|
| Lenis smooth wheel | n/a (native touch) | native touch / smooth if trackpad | ✅ | ✅ |
| Pinned / horizontal GSAP | ❌ | ❌ | ✅ | ✅ |
| Magnetic / tilt / hover | ❌ (tap states) | ❌ (tap states) | ✅ | ✅ |
| SplitHeadline | ✅ (lighter: words only) | ✅ | ✅ | ✅ |
| ScrubText | fade only | fade only | scrub | scrub |
| Marquee | ✅ slower | ✅ | ✅ | ✅ |

## Acceptance checklist
- [ ] Smooth scrolling on laptop/desktop with no jitter, and ScrollTrigger positions are correct after a resize.
- [ ] On an iPhone/Android emulation (390px), scroll is native with no jumps when the address bar hides.
- [ ] With "Emulate prefers-reduced-motion: reduce" in DevTools, everything is static/fade-only and Lenis is off.
- [ ] No hydration warnings in the console. `npm run build` and `npm run typecheck` pass.
- [ ] Navigating away from `/motion-lab` leaves no ScrollTriggers behind (`ScrollTrigger.getAll().length === 0`).

Summarise what you built and how sections should use each component.
