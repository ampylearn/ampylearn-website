# PROMPT 05: Hero Section + Three.js "Ascent" 3D Scene

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer, Creative Developer (Three.js/R3F) and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/home.ts → hero`.

Goal: build **Section 1, the Hero**, the most important screen of the site. It must look stunning and load fast on **every device**. The headline is the LCP element, so it must never wait for the 3D.

## 1. Copy (from `content/home.ts`, do not hard-code)
- H1 headline: "When a child feels understood, curiosity leads, and learning becomes discovery."
- Sub-headline: the full paragraph (`hero.subheadline`).
- CTA: "Start Your Free Exploration Session" → `<BookingTrigger variant="primary">`
- Trust line under the button: "No obligation. Discover how your child's mind learns best."

## 2. Files
```
components/sections/home/Hero.tsx              (server wrapper + text)
components/sections/home/HeroText.tsx          (client: animations)
components/three/HeroCanvas.tsx                (client, dynamic import, ssr:false)
components/three/hero/AscentScene.tsx
components/three/hero/GlassStaircase.tsx
components/three/hero/GoldStar.tsx
components/three/hero/SwooshRibbon.tsx
components/three/hero/PCMBSymbols.tsx          (Atom, Molecule, Icosahedron, DNAHelix)
components/three/hero/Particles.tsx
public/hero/hero-fallback.webp                 (static render for low-tier / reduced motion)
```

## 3. Layout per device
| | Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|---|
| Height | `min-h-[100svh]` minus header, content-led (may exceed) | `min-h-[88svh]` | `min-h-[100svh]` | `min-h-[100svh]`, max 1000px |
| Grid | 1 column: text on top, 3D **below** the text as a 320–380px tall band | 1 column, text centred (max 640px), 3D band 420px **behind/below** | 2 columns 55/45: text left, 3D right | 2 columns 50/50, 3D bleeds past the container edge to the right |
| H1 size | `--text-display` (~40–44px), max 4 lines | ~56px, centred | ~64px, left | 72–76px |
| Sub-headline | 16.5px, max-width 100% | 18px, max 620px centred | 19px, max 560px | 20px, max 600px |
| CTA | full width, 56px tall | auto width, centred | auto, left | auto, left |
| Trust line | centred under the button | centred | left, under the button | left |
| 3D quality | tier "mid" (see §6) | "mid" | "high" | "high" |

- Text alignment: **left on laptop+**, **centred on mobile/tablet**.
- Background: pure white + one very soft radial glow (`radial-gradient(circle at 70% 45%, rgba(8,212,212,.12), transparent 60%)`) placed behind the 3D (on mobile behind the 3D band).
- A small decorative "Ed." pill above the H1 is **not allowed** (no new copy). Instead, place a tiny gold `StarBurst` + a short `hairline-gradient` line above the H1 as a purely decorative eyebrow.
- Scroll cue at the bottom centre (laptop+ only): a mouse-outline icon with a bouncing dot, `aria-hidden`.

## 4. Text animation (`HeroText.tsx`)
- The H1 uses `<SplitHeadline trigger="load" highlight={hero.headlineHighlights}>`. Words rise and un-blur with a 0.05 stagger, starting **after the loader is done** (or immediately if the loader is skipped). The words "curiosity" and "discovery." get `.text-gradient-brand` plus a slow 6s gradient-position shimmer.
- Sub-headline: `<Reveal delay={0.5}>`.
- CTA + trust line: `<Reveal delay={0.7}>`. The CTA is a `MagneticButton` on laptop+ and fires a `GoldSparkle` burst on click.
- **Critical:** the H1 is server-rendered as real text and visible to crawlers. Start the animation from `opacity: 1` for the parent and animate only the children, so LCP happens on first paint. Do **not** hide the H1 with CSS before JS loads.

## 5. The 3D scene: "The Ascent" (concept from the logo)
The AmpyLearn logo shows a pupil climbing a **staircase** toward a **gold star**, joined by a **swoosh** arc. Turn that into a calm, premium, *light* 3D scene on a white background:

1. **GlassStaircase:** 6 floating rounded-box steps (`RoundedBox` from drei), each rising and shifting diagonally (like the logo's "A" staircase), with a small gap between steps. Material: `MeshTransmissionMaterial` (thickness 0.6, roughness 0.15, chromaticAberration 0.03, anisotropy 0.2, color tinted from royal `#0363CB` on the bottom step to cyan `#08D4D4` at the top). On **mid** tier use `MeshPhysicalMaterial` (transmission 0.9, roughness 0.2) instead, because it is far cheaper. Each step bobs gently (sin wave, offset per step, amplitude 0.04).
2. **GoldStar:** an 8-point star (an extruded `Shape`) above the top step. Material: emissive gold `#EEAB2B` (intensity 2) + `#E08000` edges. It slowly rotates and twinkles (scale pulse 1 → 1.08). On the high tier, add a soft `Bloom` (postprocessing, luminanceThreshold 0.8, intensity 0.6) **only for the star**. Use selective bloom or emissive tuning so the white background doesn't bloom.
3. **SwooshRibbon:** a thin `TubeGeometry` along a `CatmullRomCurve3` arc from below the first step, sweeping around, to the star. Use a gradient material (navy → cyan → aqua via a custom shader or vertex colours). **Draw-on animation:** reveal 0 → 1 over 1.6s after the loader (animate `drawRange` or a shader uniform).
4. **PCMBSymbols** (4 small low-poly objects in slow orbit around the staircase, white/blue, semi-transparent):
   - Physics: an atom (a small sphere nucleus + 3 elliptical torus orbits with tiny electrons moving)
   - Chemistry: a molecule (3–4 spheres joined by cylinders)
   - Mathematics: a wireframe icosahedron
   - Biology: a short DNA double helix (2 spirals of spheres + rungs)
   On **mobile**, show only 2 of them (atom + DNA) to save performance and clutter.
5. **Particles:** aqua `#0BEBD8` and cyan points drifting slowly upward (`Points` + a small shader). Count: high 600, mid 200, low 0.
6. **Lighting:** an `Environment` preset "city" at low intensity, or a custom lightformer setup (drei `Lightformer`) for clean glass reflections, plus 1 soft key light. Background: transparent (`gl={{ alpha: true }}`) so the page's white shows through.
7. **Camera:** a perspective FOV of 35. Framing per device: mobile shows the staircase smaller and centred, and laptop+ is offset to the right side of its column.

### Interaction
- **Pointer parallax (mouse only):** the whole group rotates toward the cursor (max ±8° Y, ±5° X), with lerp 0.05. **Touch devices:** no pointer tracking. Instead use a very slow automatic sway, plus optional gyroscope tilt **only if** `DeviceOrientationEvent` permission is already granted (never prompt).
- **Scroll (GSAP ScrollTrigger, laptop+):** as the hero scrolls out, write progress to `heroProgress` in the store. In the scene, the camera **rises up the staircase toward the star** (y +1.5, slight dolly in), the steps spread apart slightly, and the canvas fades to 0 opacity at the end. On mobile/tablet, simply fade/scale the band as it leaves (no camera move).

## 6. Performance & quality tiers (use `useDeviceTier`)
| Tier | Who | Settings |
|---|---|---|
| high | laptop/desktop with decent GPU | DPR [1, 1.75], transmission material, bloom on, 600 particles, 4 symbols, antialias |
| mid | tablets, modern phones | DPR [1, 1.5], physical material (no transmission), no postprocessing, 200 particles, 2 symbols on mobile / 4 on tablet |
| low | no WebGL, ≤4 cores, saveData, reduced motion | **no canvas**: show `hero-fallback.webp` (a pre-rendered still of the scene) with a CSS float animation (or static if reduced motion) |

Also:
- Load the canvas with `next/dynamic(() => import(...), { ssr: false, loading: () => <Fallback/> })`. The fallback image shows instantly, and the canvas fades in over it when ready (`onCreated`).
- Mount only when the hero is near the viewport. Use `frameloop="demand"` and invalidate on animation when `heroProgress === 1` (scrolled away) to stop rendering completely.
- `PerformanceMonitor` from drei: if FPS drops, decline to the next lower tier (drop bloom, then particles, then DPR).
- Wrap the canvas in `<div aria-hidden="true" role="presentation">`.
- To create `hero-fallback.webp`: add a dev-only button on `/motion-lab` that captures the canvas (`gl.domElement.toDataURL`) at 1600px wide. Save it to `public/hero/` and optimise it to under 120 KB. Until then, use a soft gradient placeholder.

## 7. Accessibility
- Exactly **one `<h1>`** on the page: this one.
- The CTA is a real `<button>` with a descriptive label (its visible text).
- Contrast: H1 navy on white, sub-headline `muted-ink`/navy-80 (≥ 4.5:1).
- Reduced motion: no split animation, no scroll camera, a static fallback image.

## Acceptance checklist
- [ ] Lighthouse mobile (simulated): **LCP < 2.5s** with the H1 as the LCP element, CLS < 0.05, and the 3D is not blocking.
- [ ] 360px: the headline fits without overflow, the full-width CTA is visible on first screen at 390×844 (headline + CTA visible together if possible; the sub-headline may push the 3D band below the fold, which is fine).
- [ ] 768/820px: centred layout looks intentional, not like a stretched phone.
- [ ] 1024px: the 2-column layout doesn't crush the text (the H1 must not exceed 5 lines). Tune the font sizes.
- [ ] 1440/1920px: the 3D bleeds right elegantly, and the text column is aligned to the container.
- [ ] The scene runs at 60fps on a laptop and ≥ 45fps on a mid phone (Chrome DevTools CPU 4× slowdown test).
- [ ] With WebGL disabled (`chrome://flags` or a test toggle), the fallback image shows and nothing breaks.
- [ ] Scrolling past the hero stops the render loop (check with the Performance panel).
