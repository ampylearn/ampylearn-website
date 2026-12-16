# PROMPT 04B: Animated Preloader (Emblem → Wordmark Transition)

> Run this **after Prompt 04** and **before Prompt 05**. It **replaces** the simple loader in Prompt 04 §6.
> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer, Motion Designer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md` first.

Goal: build a premium **animated preloader**. It opens with the **AmpyLearn emblem** (the "AL" mark with the climber, staircase, swoosh, gold star and graduation cap), brings it to life, **transitions smoothly into the full "AmpyLearn" wordmark**, animates the wordmark, and finally **flies the wordmark into the header logo position** as the page is revealed. It must work well on **Mobile, Tablet, Laptop and Desktop**.

---

## 0. LOGO INTEGRITY: NON-NEGOTIABLE RULES

The client requires that **the geometry and every aspect of both logos stay exactly as supplied**. So:

**❌ NEVER:**
- redraw, trace, vectorise, recreate or "approximate" the logos in SVG/CSS/3D
- crop out, separate, move, rotate, bend or re-time individual parts (don't detach the star, swing the tassel, slide the climber, or animate single letters out of place)
- stretch, skew or scale non-uniformly. Aspect ratio is locked: emblem **1:1 (1254×1254)**, wordmark **1600:533 (≈3.002:1)**
- re-colour, hue-shift, saturate or recolour gradients, or apply any lasting CSS filter
- add text, taglines or new marks inside the logo

**✅ ALLOWED** (each logo is always the full, original image, treated as one rigid piece):
- **uniform** scale and translate of the whole logo image
- opacity and a *transitional* blur (it must end at exactly `blur(0)`)
- **reveal masks** (`mask-image` / `clip-path`) that uncover the logo, ending fully uncovered
- **light effects layered above or behind** the logo: glows, a shine sweep, sparkles, a travelling light-spark. They are overlays, not edits, and **all of them fade to 0** by the end
- the overlay shine may be clipped to the logo's own silhouette (using the logo's alpha as a mask), so light appears to glide over the artwork

**Final-frame rule:** every resting frame (emblem hold, wordmark hold, header handoff) must show the logo pixel-identical to the source, at a uniform scale, with **no overlays, filters or masks still applied**.

---

## 1. Asset preparation (do this first)

### 1.1 What's wrong with the current files (measured)
| File | Size | Problem |
|---|---|---|
| `ampylearn-logo-emblem.png` | 1254×1254, RGBA, 1.34 MB | **Every pixel has a constant alpha of 76 (≈30%)** and the background is opaque white, so it's not truly transparent. In a browser it will look **washed out**. |
| `ampylearn-logo-wordmark.jpg` | 1600×533, RGB JPEG, 157 KB | No transparency (white background box, JPEG noise around the edges). |

### 1.2 `scripts/prepare-logo-assets.mjs` (use `sharp`: `npm i -D sharp`)
Fix the files **without changing the artwork**:
1. **Emblem: restore full opacity.** Discard the broken alpha channel (`.removeAlpha()`), which restores the true, full-strength colours.
2. **Both logos: remove the white background with "colour-to-alpha against white"** (the same maths as GIMP's *Colour to Alpha*), **not** a hard threshold or a flood fill. For each pixel with channels `c ∈ {r,g,b}` (0–1):
   - `a = max( (1-r), (1-g), (1-b) )`, the minimum opacity needed to reproduce the pixel on white
   - if `a < 0.012` (≈ 3/255) → fully transparent. This removes JPEG speckle in the background while staying inside the fidelity tolerance in §1.3.
   - else the new colour is `c' = (c - (1 - a)) / a`
   This keeps anti-aliased edges, the emblem's soft blue floor shadow and the star's glow, and **composited back onto white it reproduces the original image exactly**.
3. Trim nothing. **Keep the original canvas size and padding** so all the coordinates in §3 stay valid.
4. Export to `public/brand/`:
   - `emblem.webp` at 640×640 and `emblem@2x.webp` at 1254×1254 (WebP, quality 92, alphaQuality 100)
   - `wordmark.webp` at 800×267 and `wordmark@2x.webp` at 1600×533
   - `emblem.png` and `wordmark.png` full-size transparent fallbacks (and for use as `mask-image`)
   - `emblem-mask.png` and `wordmark-mask.png`: alpha-only silhouettes (white on transparent, 512px / 800px wide) used to clip the shine
   - Size budget: each `.webp` at 1x **≤ 60 KB**.
5. Use **lossless or near-lossless** settings near the edges. No resampling other than the 1x downscale (Lanczos3).

### 1.3 `scripts/verify-logo-fidelity.mjs` (the proof that nothing changed)
- Composite each new transparent PNG onto pure white and compare it with the original. For the emblem, the original with alpha forced to 255; for the wordmark, the JPEG.
- **Pass:** per-channel max difference ≤ 3 and mean ≤ 0.5, with identical dimensions. Print the result, and fail the script (exit 1) otherwise.
- Add `npm run brand:prepare` and `npm run brand:verify` scripts.

> If the client later supplies the **original vector or layered source files**, regenerate the same outputs from them. The rules in §0 still apply.

### 1.4 Header logo
Update `components/brand/Logo.tsx` (from Prompt 01) to use the new transparent `wordmark.webp` (with `srcSet` @2x). Also update the footer: the white "chip" behind the logo is no longer needed if the transparent wordmark reads well on navy. If contrast is weak on the dark footer, **keep the white chip**. Don't recolour the logo.

---

## 2. Experience & timeline

The story follows the logo's own meaning: **the pupil climbs the staircase → reaches the star → becomes AmpyLearn.**

### 2.1 Full sequence (first visit), laptop/desktop timings
| Time (s) | Beat | What happens |
|---|---|---|
| 0.00–0.15 | **Canvas** | A white screen. A very soft radial glow (`rgba(8,212,212,.10)`) fades in at the centre. |
| 0.15–1.05 | **Climb reveal** | The emblem is uncovered by a soft-edged diagonal mask sweeping **from bottom-left to top-right**, the same direction as the staircase → climber → star. At the same time: uniform scale 0.94 → 1, opacity 0 → 1, blur 6px → 0. |
| 0.70–1.10 | **Step light** | A thin band of light runs **up the staircase steps** (a shine overlay clipped by `emblem-mask.png` **and** a staircase region mask, §3), so each step seems to light up in turn. |
| 1.05–1.45 | **Star ignition** | A gold radial glow (`#EEAB2B` → transparent) blooms **behind** the star anchor (scale 0 → 1.3 → 1, opacity 0 → .7 → 0), and a thin 4-ray lens-flare SVG overlay rotates 0 → 45° and fades. The logo's own star is untouched. |
| 1.10–1.50 | **Shine sweep** | A soft white diagonal highlight (25% opacity) glides across the whole emblem, clipped to its silhouette. |
| 1.45–1.65 | **Breath** | A short hold (the emblem rests at exactly its final pixels, with no overlays). |
| 1.65–2.55 | **Transform → wordmark** | See §2.2 (shared-element transition anchored on the climber). |
| 2.55–3.05 | **Wordmark alive** | ① A **light-spark travels along the wordmark's swoosh arc** from the climber's hand to the star (an overlay dot with a cyan → gold fading trail, following an invisible SVG path tuned to the arc, §3). ② On arrival, the star ignition glow repeats on the wordmark's star (smaller). ③ The shine sweep runs left → right across "AmpyLearn", clipped to `wordmark-mask.png`. |
| 3.05–3.20 | **Hold** | The clean wordmark (no overlays). |
| 3.20–3.80 | **Handoff & reveal** | The wordmark scales and moves (FLIP) **exactly onto the header logo's position**. The white loader background fades out at the same time, revealing the page. At the end, the header logo becomes visible and the loader is removed; the swap happens on the same frame, so you never see two logos or a jump. |

Total ≈ **3.8s on laptop/desktop**. See §5 for the per-device timing scale.

### 2.2 The emblem → wordmark transition (shared-element morph)
Both logos contain the **same climbing figure**. Use the climber's head as the shared anchor so the emblem appears to *become* the wordmark:
1. Compute the target transform (see §3 for the maths): uniform scale `s` and translate `(dx, dy)` so that the **emblem's climber head lands exactly on the wordmark's climber head**, at the **same head size**.
2. **0–100% (0.9s, ease `power3.inOut`):** the emblem animates to that transform.
3. **35–85%:** the wordmark (already positioned at its resting place, opacity 0) is revealed by a **radial mask growing outward from the climber head** (a soft-edged circle, radius 0 → enough to cover the whole wordmark), and its opacity goes 0 → 1. The wordmark seems to *emanate from the pupil*.
4. **40–80%:** the emblem fades out (opacity → 0, with a slight blur of 0 → 4px; blur only on high tier).
5. **The star's journey (overlay only):** a glowing gold spark starts at the emblem star's on-screen position and travels along a gentle bezier arc to the wordmark star's position. It arrives at 100%, followed by the wordmark star glow (beat ② in §2.1). It must read clearly as *light*, not as the logo's star being moved.
6. When the transition finishes, the emblem element is removed. Only the clean wordmark remains.

### 2.3 Short version (returning visitors)
- **Same browser session** (`sessionStorage.ampyLoaderSeen`): **no loader at all**.
- **Visited within the last 7 days** (`localStorage.ampyLoaderLast`), new session: a **1.2s short version**: wordmark fade-in + one shine sweep → handoff to the header.
- Otherwise: the full sequence.

### 2.4 Skip & safety
- A small **"Skip"** text button (UI label; bottom-right, 44px tap target, muted ink, gold focus ring) appears after 0.8s. Clicking it, pressing `Esc`/`Enter`/`Space`, or tapping anywhere on the loader jumps straight to the handoff beat (0.4s).
- **Hard cap:** if anything stalls, the loader exits after **5s** no matter what.
- **CSS failsafe:** if JS never runs, a CSS `@keyframes` hides the overlay after 6s, and `<noscript><style>#ampy-preloader{display:none}</style></noscript>`.

---

## 3. Measured logo anchors (use these numbers)

All coordinates were measured on the **original files** and are given as **fractions of the image width/height** (they stay valid at any display size, because the canvas is not trimmed). Put them in `components/layout/preloader/anchors.ts`:

```ts
// Emblem: 1254 × 1254 (aspect 1)
export const EMBLEM = {
  aspect: 1,
  head:  { x: 0.4761, y: 0.2536, d: 0.0646 },   // climber head centre (597,318), head ≈ 81px tall
  star:  { x: 0.7432, y: 0.1148 },               // gold star centroid (932,144); star box x 829–1039, y 26–258
  content: { x0: 0.026, y0: 0.016, x1: 0.944, y1: 0.933 }, // non-white bounds (32–1184, 20–1170)
  staircaseRegion: [[0.07,0.81],[0.38,0.43],[0.47,0.46],[0.18,0.84]], // polygon for the "step light", APPROXIMATE, tune in debug
};
// Wordmark: 1600 × 533 (aspect 3.002)
export const WORDMARK = {
  aspect: 1600 / 533,
  head:  { x: 0.1931, y: 0.2758, d: 0.0844 },   // climber head centre (309,147), head ≈ 45px tall
  star:  { x: 0.5356, y: 0.1820 },               // gold star centroid (857,97); star box x 791–1062, y 35–169
  content: { x0: 0.016, y0: 0.056, x1: 0.983, y1: 0.901 }, // (26–1572, 30–480)
  // swoosh arc for the light-spark: climber hand → arc peak → star. APPROXIMATE, tune in debug
  swooshPath: [[0.215,0.235],[0.30,0.17],[0.40,0.12],[0.47,0.115],[0.52,0.15]],
};
```
(Native head-size ratio: wordmark/emblem ≈ 45/81 = 0.556, consistent with the star-size ratio ≈ 0.58.)

### 3.1 Transform maths (runs on mount and on resize)
Let the rendered emblem box be `E` (its width in px, square) at the top-left `(ex, ey)`, and the rendered wordmark box `Wd × Wd/aspect` at `(wx, wy)`.
- Emblem head on screen: `hE = (ex + EMBLEM.head.x·E, ey + EMBLEM.head.y·E)`, head size `dE = EMBLEM.head.d·E`
- Wordmark head on screen: `hW = (wx + WORDMARK.head.x·Wd, wy + WORDMARK.head.y·(Wd/aspect))`, head size `dW = WORDMARK.head.d·(Wd/aspect)`
- **Scale** `s = dW / dE` (uniform)
- With `transform-origin` set to the emblem head point, **translate** = `hW − hE`.
Use the same approach for the **header handoff**: read `getBoundingClientRect()` of the header logo element (`[data-header-logo]`, which Prompt 04's header must expose), then compute a uniform scale `= headerRect.width / loaderWordmarkRect.width` and the centre-to-centre translate.

### 3.2 Debug mode (for tuning)
- `?loader=force` replays the loader regardless of storage.
- `?loader=debug` plays at 0.25× speed (`timeline.timeScale(0.25)`), outlines both image boxes, draws crosshairs on the head/star anchors, draws the staircase polygon and the swoosh path, and shows a scrubber (`input[type=range]`) bound to `timeline.progress()`.
- Tune `staircaseRegion` and `swooshPath` until the step light sits on the steps and the spark rides the arc. **Don't touch the anchor numbers for head/star** (they were measured).

---

## 4. Architecture & files

```
components/layout/preloader/
  PreloaderShell.tsx     SERVER component: the overlay markup, rendered in the initial HTML
  Preloader.tsx          CLIENT: builds and runs the GSAP timeline, handles skip/handoff
  anchors.ts             measured coordinates (§3)
  transforms.ts          the morph + FLIP maths (pure functions, unit-tested)
  overlays/
    Glow.tsx             radial glow (gold / cyan)
    LensFlare.tsx        thin 4-ray SVG flare
    Shine.tsx            diagonal highlight clipped by a mask image
    Spark.tsx            travelling light dot + trail (SVG path / motion path)
  preloader.css
scripts/prepare-logo-assets.mjs
scripts/verify-logo-fidelity.mjs
```

### 4.1 Render early (no flash of page content)
- `PreloaderShell` is rendered **server-side** in `app/layout.tsx` as the last child of `<body>` (fixed, `inset:0`, `z-index: 100`, white background) with the emblem `<img>` already in place at opacity 0. That way it exists in the very first paint, before hydration.
- Add a tiny **inline script in `<head>`** (via `next/script` with `strategy="beforeInteractive"`, or a raw `<script>` in the layout) that reads `sessionStorage`/`localStorage` and sets `document.documentElement.dataset.loader = "full" | "short" | "skip"` **before paint**. CSS hides the shell instantly when the value is `skip`.
- `<link rel="preload" as="image" fetchpriority="high">` for `emblem.webp` and `wordmark.webp` (with `imagesrcset` for @2x).
- Wait for the **emblem image `decode()`** before starting the timeline (max wait 600ms, then start anyway).
- During the loader: `<main>` gets the `inert` attribute, Lenis is stopped, `document.body.style.overflow = "hidden"`, and `history.scrollRestoration = "manual"` (restore it after). After exit, remove `inert`, start Lenis, call `setLoaderDone()` (store from Prompt 02) and then `ScrollTrigger.refresh()`. The hero H1 animation (Prompt 05) starts on `loaderDone`.
- Prompt 04 left the store's `loaderDone` defaulting to `true`. Change it: set the initial value from `document.documentElement.dataset.loader` (`skip` → `true`, `full`/`short` → `false`), so the hero waits only when a loader is actually playing.
- The header logo (`[data-header-logo]`) has `opacity: 0` while `data-loader` is `full`/`short`, and becomes visible on the handoff frame.

### 4.2 Animation technique
- **GSAP timeline** (`useGSAP`, cleaned up on unmount). Animate only `transform`, `opacity`, `filter` (blur, high tier only), `mask-position` / `mask-size` and CSS custom properties.
- **Climb reveal mask:** `mask-image: linear-gradient(225deg, transparent 0%, transparent 40%, #000 60%, #000 100%)` with `mask-size: 300% 300%`, animating `mask-position` so the opaque area sweeps from bottom-left to top-right. Include the `-webkit-mask-*` prefixes for Safari.
- **Radial reveal mask (wordmark):** `mask-image: radial-gradient(circle at var(--hx) var(--hy), #000 var(--r), transparent calc(var(--r) + 8%))`, animating `--r` (register it with `@property` as `<percentage>` for smooth interpolation; fall back to animating opacity only if `@property` is unsupported).
- **Shine clipped to the logo:** an absolutely positioned layer the size of the logo, with `mask-image: url(/brand/emblem-mask.png)` (or the wordmark mask) and `mask-size: 100% 100%`. Inside it, a 30%-wide diagonal white gradient band translates across, with `mix-blend-mode: screen` and opacity ≤ 0.35.
- **Step light:** the same as the shine, with an additional `clip-path: polygon(...)` from `staircaseRegion` and the band travelling bottom-left → top-right.
- **Spark:** an SVG `<path>` built from `swooshPath` (catmull-rom → cubic bezier) in a viewBox matching the wordmark box. The dot moves with GSAP `MotionPathPlugin` (free; register it), plus a trail drawn with `stroke-dasharray` following behind it.
- **Glows** are `radial-gradient` divs placed **behind** the logo (`z-index` below the image) at the anchor positions, so they never cover or tint the artwork.
- **No WebGL** in the preloader: it must be instant and must not wait for the three.js chunk.

---

## 5. Responsive spec (all 4 device classes)

Stage: `position: fixed; inset: 0; height: 100dvh;` content centred with flexbox. Padding respects `env(safe-area-inset-*)`.

| | Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|---|
| Emblem size | `min(56vw, 34dvh, 220px)` | `min(36vw, 32dvh, 280px)` | `min(24vw, 34dvh, 300px)` | `min(22vw, 34dvh, 340px)` |
| Wordmark width | `min(84vw, 360px)` | `min(68vw, 520px)` | `min(46vw, 600px)` | `min(42vw, 680px)` |
| Timeline speed | ×0.85 (≈3.2s total) | ×0.9 | ×1 (≈3.8s) | ×1 |
| Blur during transitions | off | off | on | on |
| Step light, lens flare | on | on | on | on |
| Spark trail | dot only (no long trail) | full | full | full |
| Skip button | bottom-centre, above the safe area | bottom-right | bottom-right | bottom-right |
| Handoff target | header wordmark (30px tall, Prompt 04) | 34px | 38px | 42px |

- **Landscape phones** (`max-height: 500px`): emblem `min(40dvh, 160px)`, wordmark `min(60vw, 3·40dvh)`. Timings are the same as mobile.
- **Very large screens (2560px):** cap the sizes as above. The glow scales with the logo, not the viewport.
- **Resize/orientation change mid-animation:** recompute the transforms (§3.1) and `timeline.invalidate()`. If the beat is already past the morph, jump to the wordmark hold.
- **Low device tier** (`useDeviceTier() === "low"`, Prompt 02): no blur, no lens flare, no step light. Use the short version timings.
- **`prefers-reduced-motion: reduce`:** no movement at all. The wordmark fades in (0.3s), holds 0.4s, and the overlay fades out (0.3s). No emblem morph, no spark, no shine.

---

## 6. Accessibility
- The overlay has `role="status"`, `aria-live="polite"` and a visually hidden label "Loading AmpyLearn" (UI text). The logo images have `alt="AmpyLearn"`. Decorative overlays are `aria-hidden="true"`.
- The Skip button is focusable immediately when it appears (don't steal focus; it's reachable with the first Tab).
- After exit, focus stays at the document start, so the skip link from Prompt 04 is the first Tab stop.
- No flashing: glows peak ≤ 0.7 opacity and nothing flashes more than 3 times per second.

---

## 7. Performance targets
- The preloader adds **≤ 8 KB gzipped JS** (beyond GSAP, already loaded) and **≤ 120 KB** of images (both 1x WebPs).
- 60fps on laptop/desktop, ≥ 50fps on a mid-range phone (Chrome DevTools: 4× CPU throttle, mobile emulation).
- **No layout shift** when the loader exits (CLS contribution 0). The page underneath is fully laid out the whole time.
- The page content is SSR'd under the overlay, so the loader never delays HTML, CSS or data loading. Measure LCP with and without the loader and report both.

---

## 8. Acceptance checklist
**Logo integrity**
- [ ] `npm run brand:verify` passes (max diff ≤ 3, mean ≤ 0.5, same dimensions).
- [ ] Freeze the timeline at the emblem hold, the wordmark hold and the handoff end (debug scrubber): screenshots show the logos exactly as supplied, at a uniform scale, with no overlays, masks or filters left.
- [ ] No part of either logo moves independently at any point (the star, the tassel, the climber and the letters stay fixed within their image).
- [ ] The emblem no longer looks washed out (the alpha issue is fixed).

**Transition quality**
- [ ] The climber's head stays visually locked in place during the morph (check in debug mode with crosshairs) at 390, 820, 1280 and 1920px.
- [ ] The spark rides the swoosh arc and arrives at the star as the star glow fires.
- [ ] The handoff lands exactly on the header logo with no jump or double logo. Test with a `/#faqs` URL as well.

**Devices**
- [ ] 360×740, 390×844, 430×932 and 740×360 (landscape): sized correctly, centred, the Skip button clear of the home indicator, smooth.
- [ ] 768×1024, 820×1180 and 1024×768: correct sizes, and tapping anywhere skips.
- [ ] 1280×720, 1440×900, 1920×1080 and 2560×1440: crisp (@2x assets on retina), centred, capped sizes.
- [ ] Rotating a phone mid-animation recovers cleanly.

**Behaviour**
- [ ] First visit = full, reload in the same tab = none, new session within 7 days = short.
- [ ] Reduced motion = a simple fade. Low tier = a light version. JS disabled = no loader (noscript) and the page is usable.
- [ ] The hero H1 animation starts only after the loader finishes. `ScrollTrigger.refresh()` runs after exit.
- [ ] No console errors, no hydration warnings, and `npm run build` passes.

When finished, report: the fidelity-check numbers, the final timings per device, the measured LCP with and without the loader, and any anchor values you tuned (staircase polygon and swoosh path only).
