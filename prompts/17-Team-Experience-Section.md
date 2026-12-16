# PROMPT 17: Academic Team Page, "Experience Your Child Can Rely On"

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/team.ts → experience`.

Goal: build section 3 of the Team page. It shows **range of experience and coverage**: which curricula and exams the Educators have guided learners through, and that sessions reach families "wherever in the world".

## 1. Copy (exact, from content)
- h2: "Experience Your Child Can Rely On"
- Lead (bold in the source): "Every child deserves an approach designed around their unique potential, not a standardised script."
- Paragraph 1 (with its last sentence bold): "Our Educators (Ed.) bring substantial experience in live virtual instruction and individualised academic mentorship. … **They possess the expertise to restore clarity, confidence and consistent progress.**"
- Curricula: label "Curricula:" + CBSE · ICSE · State Boards · US Curriculum · Cambridge AS & A Level
- Examinations: label "Examinations:" + JEE Main · JEE Advanced · NEET · CUET
- Paragraph 2 (with the bold segment): "This experience now goes entirely into **your child's personalised, one-on-one AmpyLearn sessions**, each designed around … wherever in the world your family may be."
- Closing triad (bold in the source): "Undivided attention. Unhurried learning. Uncompromising excellence, delivered to your child, wherever they are."

**Don't repeat any sentence elsewhere** (no chips or cards duplicating the paragraph text).

## 2. Design blocks
### A. Header
h2 + lead. The lead is in Fraunces italic, royal, 20–26px, max 30ch per line on desktop. A thin `Swoosh` motif under the lead (decorative).

### B. Paragraph 1 with inline highlights
The 3 challenge examples (from `experience.challengeExamples`) are **highlighted inline**, not repeated:
- "a student struggling with mathematical concepts"
- "a high achiever whose performance has declined"
- "an aspirant facing pressure before a competitive examination"
Style each as a soft marker highlight (a `surface`-blue background bar behind the text, 0.35em tall at the baseline, drawing left → right when in view) with a tiny icon before each (`Calculator`, `TrendingDown`, `Timer`; decorative, `aria-hidden`). The last sentence is bold, as in the source.

### C. Coverage lists: Curricula & Examinations
Two labelled rows of pills. The label is a small uppercase tag with a check icon (replacing the ✅ emoji), followed by the items as `.glass` pills.
- **Semantics:** each row is a `<ul>` with `aria-labelledby` pointing to its label. Pills are `<li>`.
- **Laptop/Desktop:** 2 rows, static, wrapping, left-aligned. Optionally a gentle infinite `<Marquee>` **only if** it still shows every item fully and pauses on hover/focus. The default is static (with 4–5 items a marquee adds little, and static is more readable).
- **Tablet:** 2 rows, wrapping, centred.
- **Mobile:** each row stacked (label on top, pills wrapping below), with pills at least 40px tall and 14px text.
- Hover (mouse): a pill lifts by 2px and its border becomes the gradient. Touch: no hover dependency.

### D. "Wherever in the world" globe (decorative)
- A small **dotted globe** in brand cyan/royal that slowly rotates, with a gold dot pulsing at India and 5–6 faint arcs going out to other points (the "wherever in the world your family may be" idea).
- **Build it with SVG/Canvas 2D, not WebGL** (this page already has one WebGL canvas in the hero). Use an orthographic projection of a dot-matrix world (precompute dots from a small simplified land mask as a JSON array; keep it < 15 KB).
- Size: mobile 220px, tablet 280px, laptop 340px, desktop 380px. Pause rotation off-screen. Reduced motion → static.
- `aria-hidden`. No country names or labels.

### E. Paragraph 2 + the closing triad
- Paragraph 2 in body size, with its bold segment semibold navy.
- The closing triad as a large statement (Fraunces, 24px mobile → 40px desktop), each part on its own line on tablet+ (from `closingTriadParts`), with the words "Undivided", "Unhurried" and "Uncompromising" in the brand gradient. On mobile the 3 parts stack naturally.
- Render it as a single `<p>` (the line breaks are visual `<span class="block">`), so it reads as one sentence group, exactly like the source.

## 3. Layout per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| A → B → C → D (globe centred) → E, single column | same order, max 680px centred, globe 280px centred between C and E | 2 columns: left 7/12 = A, B, C; right 5/12 = globe (sticky while the left column scrolls, `top: header + 40px`). E spans the full width below | same, 7/5 split, larger type, max width 1440 |

## 4. Motion
- h2: SplitHeadline in view. Lead: Reveal.
- Highlights draw in sequence (0.25s apart) when paragraph 1 is 50% in view.
- Pills: Stagger (0.05s).
- Triad: each part reveals in turn (Motion in view, 0.2s apart). Laptop+ may scrub it with GSAP (light, no pin).
- Reduced motion: everything static and visible.

## Acceptance checklist
- [ ] Every sentence of the experience copy appears **once**, exactly as in content; bold parts are correct.
- [ ] The 3 highlights wrap correctly across lines at 360px (the marker follows the text across line breaks, using `box-decoration-break: clone`).
- [ ] Curricula/Exams pills are readable and never cut off at any width. Screen readers announce "Curricula, list, 5 items".
- [ ] 1024px: the sticky globe doesn't overlap the text. 768px: the globe is centred and the layout is balanced.
- [ ] No WebGL added. The globe pauses off-screen (check CPU in the Performance panel).
