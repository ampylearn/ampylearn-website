# PROMPT 06: Section 2, "Why Good Students Struggle" (5 Challenges → Solutions)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. All copy comes from `content/home.ts → challenges` (title, intro, labels, 5 items).

Goal: build **Section 2** (`<section id="approach">`) as a **"Problem → Solution" story**. It's the heart of the brand message: each pupil problem transforms into the AmpyLearn solution.

## 1. Copy used (from content, do not hard-code)
- H2: "Why Good Students Struggle—And How We Make Their Learning Effortless"
- Intro paragraph.
- For each of the 5 challenges: number, shortTitle, the "What Happens to Your Pupil" label + text, and the "The AmpyLearn Solution" label + solutionTitle + solutionBody.

## 2. Files
```
components/sections/home/Challenges.tsx            (server: header + data)
components/sections/home/challenges/ChallengesDesktop.tsx   (client, pinned horizontal)
components/sections/home/challenges/ChallengesStack.tsx     (client, mobile/tablet)
components/sections/home/challenges/ChallengeCard.tsx
components/sections/home/challenges/illustrations/   (5 animated SVG illustrations)
components/sections/home/challenges/LbdMiniSim.tsx   (interactive pendulum, card 5)
```
Render **both** layouts in the DOM with CSS display control (`hidden laptop:block` / `laptop:hidden`), **or** pick one with `useBreakpoint` after mount, with a CSS fallback so the content is never missing for SEO. Recommended approach: the cards are shared markup, and only the wrapper animation differs, set up via `gsap.matchMedia()`.

## 3. Section header (all devices)
- An eyebrow decoration: `StaircaseIcon` (small) + `hairline-gradient` (decorative only).
- H2 with `<SplitHeadline trigger="inView">`. The words "Effortless" get the gradient.
- Intro in `--text-lead`, muted ink, max-width 720px.
- Alignment: centred on mobile/tablet, left on laptop+ (with the intro beside the H2 in a 2-column header on desktop 1440+: H2 left 7 cols, intro right 5 cols, bottom-aligned).

## 4. Card design (shared)
Each card is a large rounded (28px) container split into two halves:

**A. "What Happens to Your Pupil"** (the problem)
- Background: `--color-surface` with a slight grey desaturation; text `muted-ink`.
- Label as a small uppercase tag with a muted dot.
- Big outlined number "01"–"05" (Fraunces, 96px desktop / 64px mobile, stroke-only royal at 25% opacity).
- The challenge shortTitle as H3 (navy).
- The whatHappens text.

**B. "The AmpyLearn Solution"** (the transformation)
- Background: white with a `--shadow-lift` and a 1px gradient border (brand gradient, via a mask technique).
- Label tag in royal with a **gold StarBurst** icon.
- solutionTitle in Fraunces semibold, with the brand gradient text.
- solutionBody in navy.
- The illustration (section 6) sits at the top of this half.

**Transformation effect:** half B starts at `opacity .35, saturate(0), scale .97` and "switches on" (full colour, glow, star twinkle) when the card becomes active. Active means centred in the horizontal track on laptop+, or 55% in view on mobile/tablet.

## 5. Layout & motion per device

### Laptop (1024–1439) & Desktop (1440+): pinned horizontal scroll (GSAP)
- `gsap.matchMedia()` with the `laptopUp` query (and not `reduce`).
- Pin the section (`pin: true`, `scrub: 1`, `anticipatePin: 1`). The track of 5 cards translates on X. The total scroll distance is `track.scrollWidth - window.innerWidth + padding` (recalculated with `invalidateOnRefresh: true`).
- Card size: laptop `min(78vw, 980px)` wide × `min(72svh, 600px)` tall, with halves side-by-side 45/55. Desktop: `min(70vw, 1120px)` × `min(70svh, 640px)`.
- Use `containerAnimation` ScrollTriggers per card to switch the active state.
- **Progress indicator:** a fixed bar at the bottom of the pinned area shaped like **5 ascending steps** (the logo staircase). Each step fills with the gradient as its card becomes active, and labels show "01 … 05". Clicking a step scrolls (Lenis) to that card's position.
- If the viewport height is < 680px on a laptop (a short screen), reduce the card height and the illustration size. Never let the card overflow vertically.
- Keyboard: when a card gets focus (tab), scroll the page so it's visible (the focus handler computes the scroll position).

### Tablet (768–1023): vertical stack, 2-row cards
- No pin. Each card is full-width, with half A on top and half B below (or side-by-side 50/50 if width ≥ 900px).
- Each card enters with `<Reveal>`. The "switch on" of half B triggers at 55% in view (Motion `whileInView`), with a 0.3s delay after half A.
- A sticky mini progress indicator (5 small steps) at the top under the header, visible only while the section is in view.

### Mobile (<768): vertical stack, compact
- Each card: half A (number, title, problem) → a downward-flowing `Swoosh` connector arrow → half B (solution).
- The number is 56px outlined. H3 is 22px. Body is 16px.
- The illustration is 140px tall on mobile and placed in half B above the solution title.
- Cards are spaced 24px apart. The transformation triggers in view, as on tablet.
- **No horizontal scrolling and no pinning on phones.**

### Reduced motion (all devices)
- No pin and no transitions: all cards render in their "active" solution state, stacked.

## 6. Illustrations (one per challenge, lightweight animated SVG, aria-hidden)
Use brand colours and keep them minimal and elegant. They animate when the card becomes active.
1. **Teacher-centric → student-centric:** a lectern with a spotlight cone. On activation, the spotlight swings from the lectern to a pupil figure (`ClimberIcon`), and the pupil glows.
2. **Want vs. Need:** an iceberg. A small tip above the waterline (labelled visually by an icon of a book page) and a big hidden base below. On activation, the base lights up in cyan/royal from bottom to top.
3. **Fear of asking:** a cluster of ~12 grey dots (classmates) around a central dot. On activation, the grey dots fade and drift away, leaving 2 dots (pupil + Educator) joined by a line and a speech bubble with "?".
4. **Gap-mapping:** a stack of foundation blocks (like a wall/staircase) with **one missing block** low in the stack. On activation, the missing block slides in and glows gold, and the stack straightens.
5. **LBD simulations:** `LbdMiniSim`, a **tiny interactive pendulum** in SVG/canvas:
   - A slider (shadcn Slider or native range, label "Length", accessible) changes the length; the period updates live.
   - Add a small caption from **existing copy only**: reuse the phrase "Learn By Doing (LBD)" as its accessible name. No other new marketing text.
   - It is an illustration of the idea and must not claim to be AmpyLearn's platform.
   - Touch-friendly: the slider thumb is ≥ 44px; on desktop, dragging inside the pinned track must not scroll the page (`pointerdown` stops propagation).
   - It is paused when off-screen.

## 7. Accessibility
- The section uses `aria-labelledby` pointing to the H2. Each card is an `<article>` with `aria-labelledby` pointing to its H3.
- The DOM order is the same as the visual order. Pinning does not change the reading order.
- The progress steps are `<button>`s with `aria-label="Go to challenge N"` (UI label) and `aria-current` on the active one.

## Acceptance checklist
- [ ] **1280×800 and 1440×900:** the pin starts exactly when the section top hits the header bottom, the 5 cards scroll horizontally, the progress steps fill, and the section releases cleanly into §3 with no jump.
- [ ] **1024×768** (iPad landscape, touch): the pin still works with touch scrolling and the card fits in height. If it feels bad on a touch device, fall back to the tablet stack for `(pointer: coarse)` even at 1024+.
- [ ] **820×1180 and 768×1024:** a clean vertical stack with the transformation effect and a sticky progress indicator.
- [ ] **360×740 and 390×844:** no overflow, readable cards, the illustration doesn't crowd the text, and the pendulum slider is usable with a thumb.
- [ ] Resizing between breakpoints doesn't break the layout (matchMedia reverts properly).
- [ ] All copy matches `content/home.ts` exactly.
