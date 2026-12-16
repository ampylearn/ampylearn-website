# PROMPT 13: Academic Team Page, Hero Section (Text & Layout)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/team.ts → hero`.

Goal: design the **first screen of the Academic Team page**. It must feel premium and trustworthy, clearly part of the same site as the Home hero, but calmer: this page is about **people and proof**, not the product pitch. The decorative visual on the right comes in Prompt 14; leave a slot for it.

## 1. Copy (from content; never hard-code)
- **h1:** "The Brilliant Minds Shaping AmpyLearn Excellence"
- **Subheading:** "Why AmpyLearn Cares for Your Child's Excellence!"
- **Paragraph 1:** "Choosing an Educator means trusting someone with your child's confidence, not only their marks. So we built a team that has done both: excelled at the highest academic level and spent years helping children learn, one at a time."
- **Paragraph 2** (as segments, the bold part bold): "The AmpyLearn Academic Team brings together young Educators (Ed.) from some of India's most respected institutions: **IIT (BHU) Varanasi, Miranda House and the University of Delhi, Banaras Hindu University**, and leading state universities. They sat the same exams your child is preparing for, not long ago, and they came out at the top."

No CTA button in this hero (the Word document has none here). No eyebrow text, badges or stats beyond the copy above.

## 2. Layout per device
| | Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|---|
| Height | content-led (no forced height) | content-led, min `70svh` | min `88svh`, max 900px | min `90svh`, max 980px |
| Grid | 1 col: text → visual (Prompt 14) as a 300px band | 1 col, text centred (max 640px), visual band 380px below | 2 cols 56/44: text left, visual right | 2 cols 52/48, the visual may bleed right |
| h1 | `--text-display`, ~38–42px, max 4 lines, centred | ~52px, centred | ~60px, left | 68–72px, left |
| Subheading | 18px, Fraunces italic, royal, centred | 20px | 22px, left | 24px |
| Paragraphs | 16.5px, left-aligned (better for reading than centred) | 18px, centred block of max 620px, text left-aligned inside | 18–19px, max 56ch | 20px, max 58ch |

- **Background:** white + one soft radial glow placed behind the visual slot (`rgba(8,212,212,.10)` on the right on laptop+, behind the band on mobile/tablet).
- **Decorative eyebrow** (no text): the small gold `StarBurst` + a short `hairline-gradient` line above the h1, the same as the Home hero for consistency.
- **The bold institution names** in paragraph 2 get `font-semibold text-ampy-navy` plus a very subtle gradient underline (1px, brand gradient, 60% opacity) that draws in from left to right on reveal. The text stays the same.
- The "(Ed.)" in paragraph 2 shows as the existing inline **Ed. badge** (via `RichSegments`/`EdText`).
- A scroll cue (mouse outline, aria-hidden) at the bottom on laptop+ only, the same component as the Home hero if one exists; reuse it.

## 3. Motion
- h1: the existing `<SplitHeadline trigger="load">`. Start after `loaderDone`. Gradient highlight on the word **"Excellence"** only (pass `highlight={["Excellence"]}`).
- Subheading: `<Reveal delay={0.35}>`.
- Paragraphs: `<Reveal delay={0.5}>` and `<Reveal delay={0.62}>`.
- Institution underline: draws after paragraph 2 appears (CSS `background-size` transition, triggered by an in-view class), 0.8s.
- **LCP rule:** the h1 is server-rendered real text and visible on first paint. Don't hide it with CSS before JS (the same rule as the Home hero).
- Reduced motion: no split, no underline animation, simple opacity fades.

## 4. Accessibility & SEO
- One h1 (this one). The subheading is a `<p>` styled as a lead, or an `<h2>` if you decide the outline needs it, but then don't use h2 styling for anything else above section 2.
- Contrast: all text navy/royal/muted-ink on white (≥ 4.5:1).
- The visual slot is `aria-hidden` (Prompt 14 fills it).

## Acceptance checklist
- [ ] 360×740: the h1 fits in ≤ 4 lines with no overflow; the subheading and first paragraph are visible without scrolling far; the paragraph is left-aligned and comfortable to read.
- [ ] 768 / 820: the centred layout looks intentional, with a max text width of ~640px.
- [ ] 1024: the 2-column layout doesn't crush the h1 (≤ 5 lines); tune the sizes if needed.
- [ ] 1440 / 1920: aligned to the container, nothing stretched.
- [ ] The bold names and the Ed. badge render correctly, and the copy matches `content/team.ts` exactly.
- [ ] Lighthouse: the LCP element is the h1 text.
