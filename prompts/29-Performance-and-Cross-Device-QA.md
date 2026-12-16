# PROMPT 29: Performance Optimisation & Cross-Device / Cross-Browser QA (All Pages)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Performance Engineer and QA Lead** continuing AmpyLearn. Read `CLAUDE.md`. **No copy changes.**

Goal: every page is fast and flawless on **mobile, tablet, laptop and desktop**, across the major browsers.

## 1. Performance budgets (production build: `npm run build && npm start`)
| Metric | Mobile (Lighthouse, Moto G Power, slow 4G) | Desktop |
|---|---|---|
| Performance score | ≥ 90 on every indexable page | ≥ 95 |
| LCP | < 2.5s (the h1 text on Home and Team) | < 1.5s |
| CLS | < 0.05 | < 0.05 |
| INP (field) / TBT (lab) | TBT < 200ms | TBT < 100ms |
| First-load JS per route | ≤ 180 KB gzipped for `/academic-team`, `/contact` and the legal pages; Home may exceed this only because of the lazy 3D chunk, which must load **after** LCP | same |

Run Lighthouse 3 times per page and use the median. Record the results in a table.

## 2. Optimisation checklist
- **Bundles:** add `@next/bundle-analyzer` (`ANALYZE=true npm run build`). Confirm three.js / R3F / drei / postprocessing appear only in the lazy hero/constellation chunks; GSAP plugins aren't duplicated; lucide icons are tree-shaken (named imports only); no lodash/moment-style heavy deps.
- **drei:** import only what's used (deep imports if needed). Remove unused postprocessing effects.
- **Images:** every `next/image` has correct `sizes` for the 4 breakpoints; the hero fallback and logos are AVIF/WebP with explicit width/height; no image is larger than 2× its rendered size.
- **Fonts:** only the needed weights/axes; the Fraunces italic stays non-preloaded (already); `font-display: swap`; check there's no FOUT-induced CLS (use `size-adjust`/fallback metrics via `next/font` `adjustFontFallback`).
- **CSS:** no unused large CSS; the motion CSS is scoped per component.
- **Third parties:** none yet. If analytics are added later, load them with `next/script strategy="lazyOnload"` after consent.
- **Caching:** static pages are prerendered (they are); `public/brand/*` and `public/hero/*` get long-cache immutable headers (`next.config.ts` `headers()`), with filenames versioned if they change.
- **3D runtime:** cap DPR, `PerformanceMonitor` active, render loops paused off-screen, textures/geometries disposed on unmount (check `renderer.info.memory` before/after navigating away).
- **Main-thread work:** no `scroll` listeners without passive/RAF throttling; IntersectionObserver preferred; `ScrollTrigger` count per page logged in dev.

## 3. Cross-device matrix (real devices where possible, otherwise emulation + BrowserStack/LambdaTest)
| Device class | Devices / sizes | Browsers |
|---|---|---|
| Mobile | iPhone SE (375×667), iPhone 15 (393×852), Pixel 7 (412×915), a low-end Android (360×740, 4× CPU throttle) | iOS Safari, Chrome Android, Samsung Internet |
| Tablet | iPad 10th gen (820×1180) portrait + landscape, iPad Mini (768×1024), an Android tablet (800×1280) | iPadOS Safari, Chrome |
| Laptop | 1280×720, 1366×768, MacBook Air (1440×900) | Chrome, Edge, Safari, Firefox |
| Desktop | 1920×1080, 2560×1440 | Chrome, Edge, Firefox, Safari |

For each page in the matrix, check:
- [ ] Layout: no overflow, correct breakpoint behaviour, no overlapping sticky elements, safe areas respected (notch, home indicator, iPad Stage Manager windows).
- [ ] Preloader: correct size, smooth, handoff lands on the header logo (first visit; clear storage between tests).
- [ ] Scroll: Lenis smooth on wheel/trackpad, native on touch; pinned sections OK on laptop+ and correctly replaced on touch tablets.
- [ ] 3D: renders, or falls back gracefully (test Safari with WebGL issues, and Firefox).
- [ ] Booking: the dialog/sheet opens, the virtual keyboard doesn't hide fields (iOS Safari especially), submit works.
- [ ] Orientation change mid-page (phones/tablets): no broken pins, no stuck animations.
- [ ] iOS Safari: `100svh`/`dvh` sections behave as the address bar shows/hides; no rubber-band glitches with fixed elements.
- [ ] Firefox: `mask-image`, `backdrop-filter` and `@property` fallbacks look acceptable.

## 4. Automated visual regression
Add Playwright screenshot tests (`tests/visual.spec.ts`) for each page at 390, 820, 1280 and 1920 widths, with `?loader=skip` and reduced motion (stable screenshots). Commit baselines. Add `npm run test:visual`.

## Deliverable
1. The Lighthouse table (page × mobile/desktop × score/LCP/CLS/TBT), before → after.
2. The bundle analysis summary (route → first-load JS).
3. The cross-device matrix with pass/fail and the fixes made.
4. Remaining known issues (if any) with a severity level.
