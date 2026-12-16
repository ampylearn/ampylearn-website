# PROMPT 14: Academic Team Page, Hero Visual ("Constellation of Minds")

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Creative Developer (Three.js / React Three Fiber) and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Reuse the existing 3D setup patterns from the Home hero (`components/three/HeroCanvas.tsx`, `components/three/hero/config.ts`, `useDeviceTier`, `useInViewport`, `whenNear`), the same tiers, fallback approach and render-loop rules.

Goal: fill the hero's visual slot (`TeamHeroVisual.tsx`) with a calm, elegant **"constellation"**. Several points of light, one per institution group named in the copy, link together around the brand's **gold star**. The message is visual only: *different premier institutions, united under one roof*. It's decorative (`aria-hidden`), adds no new information, and must never compete with the h1.

## 1. Concept & elements
1. **Central gold star:** reuse the existing `GoldStar` component/geometry from the Home hero (same 8-point star, emissive gold `#EEAB2B`), smaller, slowly rotating and twinkling. It represents AmpyLearn.
2. **4 institution nodes:** soft glowing spheres (royal `#0363CB` core, cyan `#08D4D4` halo) placed around the star at different depths, one for each entry in `team.hero.institutions`:
   - IIT (BHU) Varanasi
   - Miranda House and the University of Delhi
   - Banaras Hindu University
   - leading state universities
3. **Connecting lines:** thin glowing lines (drei `<Line>` or `<QuadraticBezierLine>`, gradient royal → cyan) from each node to the star, plus 2 faint lines between neighbouring nodes, forming a constellation shape. Lines draw on (dash offset) one after another after the loader.
4. **Small "student" points:** 30–60 tiny aqua points scattered around and slowly drifting toward the star (the learners benefiting). Fewer on mid tier, none on low tier.
5. **Labels:** each node shows its institution name as a **text pill** using drei `<Html>` (real DOM, crisp at any DPR), styled as `.glass` pills, 13px mobile / 14px laptop, navy text, `aria-hidden` (the names are already in paragraph 2).
   - **No university logos or crests** (they're trademarks and not supplied).
   - Pills must never overlap each other or the canvas edge: compute positions per breakpoint (§3) and clamp them.

## 2. Interaction
- **Mouse (laptop/desktop):** gentle parallax: the whole constellation rotates toward the cursor (max ±6° Y, ±4° X, lerp 0.05). Hovering a node pill brightens that node and its line (pointer events on the `<Html>` pills only).
- **Touch (mobile/tablet):** no pointer tracking; a slow automatic drift instead. Tapping a pill highlights it for 2s.
- **Scroll (laptop+, GSAP):** as the hero scrolls out, the nodes move slightly closer to the star (converging) and the canvas fades. Write the progress to a store value (`teamHeroProgress`) the same way `heroProgress` works on Home.

## 3. Layout per device
| | Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|---|
| Visual size | full-width band, 300px tall, below the text | full-width band, 380px, below the text | right column, `min(44vw, 640px)` square-ish, vertically centred | right column, may bleed past the container to the right |
| Nodes | 4, arranged in a compact diamond; keep the full names (never shorten them), allowing 2 lines inside the pill (max-width 140px) | 4 in a wider diamond, pills max-width 180px | 4 at varied depth, pills on one line where possible | same, more spacing |
| Student points | 25 | 40 | 60 | 60 |
| Quality tier | mid | mid | high | high |

## 4. Performance & fallback (same rules as the Home hero)
- `next/dynamic` with `ssr: false`. Show a **static fallback** first and fade the canvas in when ready.
- Fallback = a pure SVG version of the same constellation (star + 4 nodes + lines + the HTML pills). Build it so it looks good on its own: it's also what **low tier** and **reduced motion** users get permanently.
- Mount only when near the viewport. Stop the render loop when scrolled away (`frameloop="demand"` + invalidate only while animating).
- DPR `[1, 1.75]` high / `[1, 1.5]` mid. `PerformanceMonitor` drops the student points and then the DPR if the FPS falls.
- **Only one WebGL canvas on this page** (this one). Every other effect on the page is SVG/CSS.
- The canvas wrapper is `aria-hidden="true"`.

## 5. Brand integrity
- Use only brand colours. The star must look the same as the Home hero star (same component).
- No text in the visual other than the 4 institution names exactly as written in `team.hero.institutions`.

## Acceptance checklist
- [ ] 360 / 390px: the band shows 4 readable pills with no overlap or clipping; the star stays centred.
- [ ] 768 / 820px: a balanced diamond; pills on 1–2 lines.
- [ ] 1024 / 1280 / 1440 / 1920px: the visual sits beside the text without touching it; the parallax is smooth (60fps).
- [ ] WebGL disabled or reduced motion → the SVG fallback shows, looking finished, not broken.
- [ ] The render loop stops after scrolling past the hero (Performance panel).
- [ ] No new copy, no logos, and the pill text matches the content exactly.
