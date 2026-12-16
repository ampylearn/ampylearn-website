# PROMPT 08: Section 5 "3 Simple Steps" (Staircase) + Section 7 "Programs & Boards"

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes from `content/home.ts → steps` and `→ programs`.

Note on order: in the final page, the section order is §1 Hero → §2 Challenges → §3 Parents → §4 Educators → **§5 Steps** → **§7 Programs** → §8 FAQs → §9 Closing. Section 6 (the booking form) is not a visible page section. It is the popup/page built in Prompt 09.

---

## PART A: Section 5: "Experience the Difference in 3 Simple Steps" (`<section id="how-it-works">`)

### Copy
- H2: "Experience the Difference in 3 Simple Steps"
- 3 steps (number, shortTitle, body):
  1. Start Your Free Exploration Session
  2. See the Student-Centric Connection & Receive Your Roadmap
  3. Watch Fear Turn Into Curiosity Week by Week
- After step 3: `<BookingTrigger variant="primary">` "Start Your Free Exploration Session" (existing CTA text).

Keep the "Step 1:" / "Step 2:" / "Step 3:" prefix visible as a small label above each shortTitle (it's in the source), with the big numeral as decoration.

### Concept: "The Staircase" (logo motif)
The 3 steps sit on an **ascending staircase**: step 1 low, step 2 higher, step 3 highest, topped by the gold star. A glowing path (cyan → gold) climbs through them as you scroll.

### Layout & motion per device
**Laptop (1024–1439) & Desktop (1440+):**
- Pinned section (GSAP, `laptopUp`, not `reduce`), pin length ≈ 150% of the viewport height, scrub.
- An SVG staircase spans the width: 3 large step blocks rising from left to right (step 1 at the bottom-left, step 3 at the top-right). Each step block holds a card: a big outlined numeral "01/02/03" (Fraunces 120px desktop / 96px laptop), the "Step N" label, H3 shortTitle, and body.
- The climbing path (`DrawSVGPath`, gradient stroke 3px) draws along the stair edge with scroll progress. As it reaches each step: that card "lands" (y 30 → 0, opacity .3 → 1, a glow appears), and the numeral fills from outline to gradient.
- At step 3, the gold `StarBurst` pops above it with a `GoldSparkle` burst, and the CTA button fades in under step 3.
- A small `ClimberIcon` travels along the path (optional, subtle) as a nod to the logo's climber.
- Short laptops (height < 700px): reduce the numerals to 72px and tighten the spacing so nothing overflows.

**Tablet (768–1023):**
- No pin. A vertical timeline offset like stairs: each card is indented further to the right (0 / 8% / 16%) to suggest ascending steps.
- A vertical gradient line on the left draws as you scroll (`DrawSVGPath` scrub, which is fine on tablet because it doesn't pin). Each node dot turns gold when its card is 50% in view.
- The CTA is centred after step 3.

**Mobile (<768):**
- A vertical timeline: a line on the left (20px from the edge) with the numerals in circles (44px) on the line. Cards are full-width to its right.
- Each card uses `<Reveal>`, and the node fills when in view.
- Numerals 40px. H3 20px. Body 16px.
- The CTA is full-width after step 3.

**Reduced motion:** a static staircase/timeline, all steps fully visible.

---

## PART B: Section 7: "Personalised Mentorship for Grades 6 to 12" (`<section id="programs">`)

### Copy
- H2: "Personalised Mentorship for Grades 6 to 12"
- 3 bands: the grades label, the tagline (in brackets in the source, shown here as a subtitle), and the body
  - Grades 6 – 8 · Igniting Curiosity & Strong Roots
  - Grades 9 – 10 · Board Readiness Without Stress
  - Grades 11 – 12 · Deep Conceptual Mastery in PCMB
- The boards line: "Aligned with CBSE, ICSE, State Boards, and International Curricula."

### Card design: "rising cards" (staircase again, subtle)
- 3 tall cards. On laptop+ they are offset vertically: card 1 `translateY(48px)`, card 2 `24px`, card 3 `0` (so they ascend).
- **Colour progression** following the logo gradient:
  - Card 1 (6–8): an aqua → cyan accent (top border 4px + icon ring), light aqua tint background `#F0FDFC`
  - Card 2 (9–10): a cyan → sky accent, tint `#EFF8FF`
  - Card 3 (11–12): a royal → navy accent, tint `#EEF3FD`
  - Text is always navy (accessible). The accents are decorative only.
- Each card contains:
  - An icon in a gradient circle: 6–8 `Sprout`, 9–10 `Route`/`Map`, 11–12 `Atom`. On laptop+ hover, the icon does a gentle 3D spin (`rotateY 360`, 1.2s) via Motion.
  - The grades label large in Fraunces (32–40px), e.g. "Grades 6 – 8".
  - The tagline as a pill/subtitle in royal.
  - The body.
  - A bottom action: `<BookingTrigger variant="compact" prefill={{ gradeBand: band.id }}>`. **Button text = "Start Your Free Exploration Session"** (existing copy; don't invent "Book for this grade"). Prefill means the booking form will **pre-filter/suggest** that band's grade options (Prompt 09 handles it).
- Hover (mouse): lift -8px, `--shadow-lift`, and an animated gradient border. Touch: a press state.

### Boards row
- The sentence "Aligned with CBSE, ICSE, State Boards, and International Curricula." centred under the cards, in lead size.
- Below it, the 4 pills (CBSE · ICSE · State Boards · International Curricula) as glass pills with a small check icon:
  - Laptop+: a static centred row (only 4 items, so a marquee would look sparse).
  - Mobile: a 2×2 grid of pills (no marquee, which would hurt readability).

### Layout per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| 1 column, full-width cards, no vertical offset; cards stagger in | **horizontal snap carousel**: each card 78% wide, `scroll-snap-type: x mandatory`, with peek of the next card + 3 dot indicators; **or** a 3-column grid if width ≥ 900px. Choose the carousel at 768–899 and the grid at 900–1023 | 3 columns with an ascending offset | 3 columns, max-width 1280, larger padding |

Carousel requirements (tablet): native CSS scroll-snap (works with touch); dots are buttons (`aria-label="Show card N"` UI label); keyboard arrows work; no JS scroll hijacking.

### Motion
- H2: SplitHeadline in view, with the gradient on "Grades 6 to 12".
- Cards: Stagger (0.12s). On laptop+, cards also rise into their offsets with a GSAP scroll-scrub (light, no pin).
- Boards pills: Stagger.

## Acceptance checklist
- [ ] Steps pin works at 1280×800 and 1440×900, the path draws smoothly, all 3 steps land, and the CTA appears. There is no empty gap after unpinning.
- [ ] At 1024×768 (touch), the pin is usable, or falls back to the tablet timeline for `(pointer: coarse)`.
- [ ] Tablet 768: the programs carousel snaps cleanly with a visible peek. At 900–1023: a 3-column grid without crushed text.
- [ ] Mobile 360: the timeline line and numerals align perfectly, and the cards don't overflow.
- [ ] The grade card CTA opens the booking dialog (still a placeholder) and the store receives the prefill.
- [ ] Copy matches content exactly (including the "Step 1:" labels and the en dash in "Grades 6 – 8").
