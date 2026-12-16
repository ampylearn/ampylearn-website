# PROMPT 18: Academic Team Page, "Why parents choose AmpyLearn over every other option"

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/team.ts → parentsChoose`.

Goal: build section 4 of the Team page. These are the **reasons parents choose AmpyLearn**: 4 points (the source numbers them 1, 2, 3, 5, and point 4 doesn't exist in the document).

## 1. Copy & numbering
- h2: "Why parents choose AmpyLearn over every other option" (in the Word file this is the largest sub-heading, so give it slightly bigger type than the other h2s on the page: +10%)
- 4 items: `title` (bold in the source) + `body`:
  1. Educators who were learners recently.
  2. Experts in learning, not just subjects.
  3. Every board, every goal, one team.
  4. Parents and Educators, One Team. *(source number 5)*
- **Numbering:** follow `PARENTS_NUMBERING` from content. The default `"sequential"` shows big decorative numerals **01, 02, 03, 04**. If it's set to `"source"`, show 01, 02, 03, 05. The numerals are decorative (`aria-hidden`). Use an `<ol>` so assistive tech announces the order.
- Keep the `// ⚠ CLIENT` note visible in code. If the client adds point 4, the layout must handle 5 items without changes (test with a temporary 5th item, then remove it).

## 2. Concept: "the staircase of reasons"
Reuse the site's staircase motif: each reason is a step, rising as you go down the list. A thin gradient line climbs through the numerals.

## 3. Layout & motion per device
### Laptop (1024–1439) & Desktop (1440+): sticky numeral + scrolling reasons
- 2 columns. **Left (4/12): sticky** (`top: header + 48px`), showing a very large numeral (Fraunces 160px laptop / 200px desktop, outlined royal stroke → gradient fill) that **changes** to the active reason's number (01 → 04) with a vertical roll transition (Motion `AnimatePresence`, y ±40%). Under it, a vertical progress staircase: 4 small steps that fill with the gradient as each reason becomes active.
- **Right (8/12):** the 4 reasons stacked, each taking roughly 60–70svh of scroll space (so each gets a moment), with a title (Fraunces 28–32px, navy, bold as in the source) and body (18–19px, muted ink, max 56ch).
- The active reason is the one crossing the viewport centre (IntersectionObserver or ScrollTrigger). Show it in navy with a gradient accent bar; show inactive reasons in muted-ink. **Don't fade inactive text with low opacity**: every reason must stay readable at ≥ 4.5:1 contrast.
- **No pinning** (sticky CSS is enough and is more robust than a GSAP pin here).
- Short laptops (height < 720px): reduce the numeral to 120px and the per-item spacing to 50svh.

### Tablet (768–1023)
- Single column, max 680px. Each reason is a card with its numeral (72px, outlined) at the top-left, offset like stairs: card N is indented `N × 4%` from the left (max 12%).
- A vertical gradient line on the left connects the numerals and draws as you scroll (`DrawSVGPath` scrub is fine without a pin).
- Cards: Reveal in view.

### Mobile (<768)
- A vertical timeline: the numeral in a 48px circle on a left line, the card to the right, full width.
- Title 20–22px, body 16px.
- Cards: Reveal in view. The circle fills gold → royal when its card is 50% in view.

### Reduced motion
Everything static, the first numeral shown (laptop) or all numerals shown (tablet/mobile), no roll transitions.

## 4. Details
- In reason 2, the words "CTET-certified, B.Ed.-trained educators and experienced curriculum designers" are part of the body. Don't style them as badges or extract them; plain text only.
- Optional icons: **either all 4 reasons get a small decorative icon (aria-hidden) or none do.** If used: `Sparkles` (1), `Brain` (2), `Layers` (3), `Handshake` (4).

## Acceptance checklist
- [ ] 4 reasons, exact copy, titles bold, in the source order. The numbering follows `PARENTS_NUMBERING`.
- [ ] Laptop/desktop: the sticky numeral changes at the right moments when scrolling up and down, with no flicker; it works at 1024×768, 1280×720, 1440×900 and 1920×1080.
- [ ] Inactive reasons stay readable (contrast ≥ 4.5:1).
- [ ] Tablet/mobile: stair offsets and the timeline line are aligned; no overflow at 360px.
- [ ] A temporary 5th item renders correctly (then remove it).
