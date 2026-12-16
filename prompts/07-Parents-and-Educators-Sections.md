# PROMPT 07: Section 3 "Aligned With Your Pupil's Journey" + Section 4 "Young Minds from Premier Universities"

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes from `content/home.ts → parentsChoose` and `→ educators`.

Goal: build two sections that follow the busy Challenges story. **§3 is a calm "breathing" moment**, and **§4 introduces the Educators (Ed.) identity** and the internal teams.

---

## PART A: Section 3: Why Parents Choose (`<section aria-labelledby="parents-title">`)

### Copy
- H2: "Aligned With Your Pupil's Journey—Every Step of the Way"
- Paragraph 1 (contains the emphasis sentence "Studying stops being a daily battle of wills at home.")
- Paragraph 2

### Design
- Background: `--color-surface` (a soft blue-tinted white). Generous vertical padding (`--section-y` × 1.2).
- Centred column, max-width 880px (laptop/desktop) and 100% with 20px padding on mobile.
- H2 in Fraunces with the gradient on "Every Step of the Way".
- Paragraphs set **large** for a reading-moment feel: 20px mobile, 24px tablet, 28px laptop, 30px desktop, line-height 1.5, Fraunces regular (display font for body here only), navy.
- The emphasis sentence is rendered as its own visual line inside paragraph 1 (the same text, only split into a `<span class="block">`), in italic, with a gold underline swoosh drawn under it (`DrawSVGPath`).
- **Background motif:** one large `Swoosh` SVG arc spans the section from bottom-left to top-right behind the text (5% opacity cyan → navy). It draws in on scroll (scrub, laptop+) or plays once in view (mobile/tablet).
- A small gold `StarBurst` sits at the end of the swoosh (twinkles once).

### Motion per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| H2 SplitHeadline in view; paragraphs `<Reveal>` | same as mobile | H2 split; paragraphs `<ScrubText>` (words light from 15% → 100% opacity as you scroll) | same as laptop, slightly slower scrub |
Reduced motion → static, full opacity.

---

## PART B: Section 4: Educators & Internal Teams (`<section id="educators">`)

### Copy
- H2: "Young Minds from Premier Universities, United Under One Roof"
- Paragraph 1, Paragraph 2
- Subjects: Physics, Chemistry, Mathematics, Biology (from content)
- Teams heading: "Supported by Our Specialized Internal Teams:"
- 3 teams with their descriptions:
  - Ampy Excellence Team
  - Ampy Architect Team
  - Ampy Expansion Team & Ampy Talent Team

### Layout per device
| | Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|---|
| Intro block | stacked: H2 → paragraphs → orbit visual (300px) | stacked, orbit visual 420px centred | 2 cols: text left (6/12), orbit right (6/12) | same, 7/5 ratio, more whitespace |
| Teams | 1 column of cards | 2 + 1 layout: two cards side by side, the 3rd spans full width below | 3 equal columns | 3 equal columns |

### B1. The "Ed." badge (design element, no new copy)
Paragraph 2 says "Every mentor carries the title Ed. (Educator)". Wherever "Ed." appears in that paragraph, wrap it in a styled inline badge: navy pill, white "Ed." in Fraunces bold, with a tiny gold dot. Same text, only styled. Screen readers must read it normally.

### B2. PCMB orbit visual: `components/sections/home/educators/SubjectOrbit.tsx`
- Centre: a large circular badge showing "Ed." (Fraunces, 64px) in a glass disc with a gradient ring and a soft gold glow behind it.
- 4 subject chips (Physics, Chemistry, Mathematics, Biology) orbit it on an elliptical path, each with a lucide icon (Atom, FlaskConical, Sigma/Pi, Dna).
- **Build with CSS 3D/Motion (not WebGL)** to keep the GPU free for the hero: the chips sit on a tilted ellipse (`rotateX(60deg)` plane) with counter-rotation so the text faces the viewer. One full orbit takes 24s, linear and infinite.
- Mouse: hovering a chip pauses the orbit and scales the chip to 1.1 with a glow. Touch: tapping a chip pauses for 3s and highlights it.
- Mobile: orbit radius is reduced and the chips are 13px text / 36px tall. If the space is under 320px wide, switch to a static 2×2 grid around the badge.
- Reduced motion: a static layout with the 4 chips at fixed positions.
- Mark the orbit `aria-hidden="true"`. The subjects are already named in paragraph 2, so screen readers lose nothing.

### B3. Team cards: `TeamCard.tsx`
- `.glass` card, 24px radius, `--shadow-soft`. Padding 24px mobile / 32px laptop.
- A top icon in a 56px gradient-ring circle:
  - Excellence → `Award` (with a gold accent)
  - Architect → `DraftingCompass` or `Blocks`
  - Expansion & Talent → `Users` / `Sprout`
- Team name as H3 (Fraunces, 22–24px, navy). Description in body text (muted ink).
- A thin `hairline-gradient` under the title that grows from 0 → 100% width when in view.
- Motion: `<Stagger>` in view. Laptop+: `<TiltCard>` hover tilt with glare. Touch: press-scale.
- Equal heights in the grid (CSS grid `auto-rows-fr` on tablet+).

### B4. Section background
White. A faint large dotted "constellation" pattern in the top-right corner (CSS radial-gradient dots, 4% navy), purely decorative.

### B5. Link to the Academic Team page
Add a **commented-out** secondary button under the teams: `{/* <Link href="/academic-team">Meet the AmpyLearn Academic Team →</Link> — enable when that page is built */}`. The label comes from the team doc's title. Don't render it yet.

### Motion summary
- H2: SplitHeadline in view, with the gradient on "United Under One Roof".
- Paragraphs: Reveal.
- Orbit: fades/scales in, then orbits.
- Team cards: Stagger.

## Acceptance checklist
- [ ] §3 reads like a calm pause: large type, no clutter. The scrub feels natural on laptop/desktop, and it simply fades on mobile/tablet.
- [ ] The "Ed." badge appears inline without breaking line-height or wrapping awkwardly at 360px.
- [ ] The orbit never overlaps the text at 1024px (check the 2-column fit) and is never cut off at 360px.
- [ ] Tablet (768/820): the team cards' 2+1 layout looks balanced, with equal heights.
- [ ] Touch devices: no hover-dependent content, and tapping chips/cards gives feedback.
- [ ] All copy matches `content/home.ts` exactly. No "Meet the Academic Team" link is visible yet.
