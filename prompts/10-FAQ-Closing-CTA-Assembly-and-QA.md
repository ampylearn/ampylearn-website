# PROMPT 10: Section 8 FAQs + Section 9 Closing CTA + Home Page Assembly, SEO & Full Responsive QA

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** finishing the AmpyLearn Home page. Read `CLAUDE.md`. Copy comes from `content/home.ts → faqs`, `→ closing`, and `content/site.ts`.

This prompt has 4 parts: **A** FAQs, **B** Closing CTA, **C** assemble the Home page and SEO, and **D** a full QA pass on every device.

---

## PART A: Section 8: "Questions Parents Ask Before Getting Started" (`<section id="faqs">`)

### Copy
- H2: "Questions Parents Ask Before Getting Started"
- 5 Q&As, exactly as in content:
  1. What do you mean by "Personalized Learning over Customized Learning"?
  2. How does the "Learn By Doing" (LBD) simulation approach work?
  3. Which subjects and grades do you specialize in?
  4. Why do you call students "Pupils" and mentors "Educators" (Ed.)?
  5. Will my pupil have the same Educator consistently?

### Design
- shadcn **Accordion** (`type="single" collapsible`, the first item open by default).
- Each item is a card-like row: a white bg, a 1px `border-soft`, a 20px radius, and 20–28px padding. The open item gets a gradient left border (4px) + `--shadow-soft`.
- Question in Fraunces semibold (19px mobile / 22px laptop+), navy. Answer in body (16–17px), muted ink, max 68ch.
- The trigger icon is a custom "+" that rotates 45° into "×" (Motion spring). Open/close height animates smoothly (Motion `AnimatePresence` with `height: auto`, or Radix's CSS variables `--radix-accordion-content-height`).
- In answers, render "(Ed.)" with the same inline **Ed. badge** style from Prompt 07.

### Layout per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| H2 on top (centred), accordion full width | same, accordion max 680px centred | 2 columns: left 5/12 = **sticky** H2 + a decorative **3D "?"** (see below); right 7/12 = accordion | same with more whitespace |

**Decorative "?" (laptop+ only):** a small glass question mark with a gold rim, floating and slowly rotating. To keep the GPU budget low, **do not open a second WebGL canvas**: use a pre-rendered transparent WebP/PNG (or SVG with gradients) + a CSS float animation, with mouse-parallax tilt via Motion. aria-hidden. Hidden on mobile/tablet.

### SEO
Add `FAQPage` JSON-LD with these exact 5 questions and answers (generated from content, not duplicated by hand).

---

## PART B: Section 9: Closing CTA (`<section aria-labelledby="closing-quote">`)

### Copy
- Quote: "An equation has no meaning until a young mind discovers the truth behind it."
- Attribution: "— In the Spirit of Srinivasa Ramanujan"
- Sub-text: "Give your pupil a student-centric learning space where curiosity leads every session—backed by personalized mentorship and hands-on Learn By Doing simulations."
- Button: "Start Your Free Exploration Session Today"

### Design
- A large rounded panel (radius 32px desktop / 24px mobile) inside the container, with the `--gradient-brand-deep` background blending into cyan at the bottom-right corner. This is the one bold, dark-blue moment on a white site.
- **Background art:** faint animated mathematical line art, a nod to Ramanujan: thin white curves (5–8% opacity) such as a spiral, sine and continued-fraction-like nested arcs, generated as SVG paths that slowly morph/drift (GSAP, 20s loop). Paused when off-screen. Reduced motion → static.
- The quote is a `<blockquote>`: Fraunces italic, white, large (28px mobile / 40px tablet / 52px laptop / 60px desktop), max 20ch per line on desktop, with oversized gold quotation marks as decoration. Use `<figure>` + `<figcaption>` for the attribution (cyan-100 text, small caps feel).
- Sub-text in white/85, lead size, max 640px.
- Button: `<BookingTrigger variant="light">` (white background, navy text, gold star icon), magnetic on laptop+, and a `GoldSparkle` on click.
- The gold `StarBurst` reappears at the top-right of the panel, twinkling: the end of the journey that began in the hero.

### Motion
- The quote is revealed line by line (SplitText lines, in view).
- The panel scales from 0.96 → 1 and the radius morphs slightly as it enters (laptop+ scrub; mobile/tablet in view).
- When this section is visible, the MobileCTA bar hides (already handled in Prompt 04, so verify it).

### Layout per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| panel padding 32/24px, text centred, button full width | padding 56px, centred, auto-width button | padding 80px, text left-aligned in 8/12 cols, line art on the right | padding 96px, max-width 1280 |

---

## PART C: Assemble the Home page (`app/page.tsx`)

1. Remove the temporary design-system preview and delete `/motion-lab` (save the hero fallback image first if it's not done yet).
2. Final order:
   ```
   <Hero />                 §1  (h1)
   <Challenges />           §2  id="approach"
   <ParentsChoose />        §3
   <Educators />            §4  id="educators"
   <Steps />                §5  id="how-it-works"
   <Programs />             §7  id="programs"
   <Faqs />                 §8  id="faqs"
   <ClosingCta />           §9
   ```
   (§6 is the booking form: a dialog plus `/book`.)
3. **Section transitions:** alternate backgrounds white / `surface` so sections are clearly separated: Hero (white) → Challenges (white with surface cards) → Parents (surface) → Educators (white) → Steps (surface) → Programs (white) → FAQs (surface) → Closing (white page bg, dark panel). Add a soft 1px `hairline-gradient` between same-colour neighbours.
4. Lazy-load below-the-fold client components with `next/dynamic` where they are heavy (Challenges' pinned logic, the orbit). Keep the server-rendered text for SEO.
5. Make sure **all ScrollTriggers are created after layout is stable**, and call `ScrollTrigger.refresh()` once after the loader, fonts and images load. Pinned sections must be ordered top to bottom (create them in DOM order) to avoid pin-spacing bugs.
6. Anchors: header links scroll to each id with the correct header offset on every device. Visiting `/#faqs` directly lands correctly after the loader.

### SEO & metadata (`app/layout.tsx` + `app/page.tsx`)
- Title: "AmpyLearn" (home). Description, built only from existing copy: "Live mentoring across core sciences and mathematics (PCMB) for Grades 6 to 12. Start Your Free Exploration Session."
- Open Graph + Twitter card: create `app/opengraph-image.tsx` (1200×630) rendering the white background, the wordmark logo and the hero headline in Fraunces, with the brand gradient bar.
- JSON-LD `EducationalOrganization`: name "AmpyLearn", legalName "Learns Excellence Education Private Limited", logo URL. Leave `url`/`contactPoint` empty until the client provides them (⚠). Plus the `FAQPage` from Part A.
- `app/sitemap.ts` and `app/robots.ts` (the domain comes from the env `NEXT_PUBLIC_SITE_URL`, ⚠ TBD).
- `lang="en-IN"`, canonical URLs.

---

## PART D: Full responsive, accessibility & performance QA pass

Test the **entire Home page** at each of these sizes and fix every issue found. Produce a short report table at the end.

| Device class | Test sizes (W×H) | Input |
|---|---|---|
| Mobile | 360×740, 375×667 (short), 390×844, 430×932, 740×360 (landscape) | touch |
| Tablet | 768×1024, 820×1180, 1024×768 (iPad landscape, touch) | touch |
| Laptop | 1280×720 (short laptop), 1366×768, 1440×900 (MacBook) | mouse/trackpad |
| Desktop | 1920×1080, 2560×1440 | mouse |

### Checklist (for each size)
**Layout**
- [ ] No horizontal scroll anywhere (`document.documentElement.scrollWidth === innerWidth`).
- [ ] No text overflowing cards, no orphaned single words in H1/H2 (use `text-wrap: balance` for headings and `text-wrap: pretty` for paragraphs).
- [ ] Containers are centred with sensible max widths on 1920/2560 (no ultra-long lines; body max ~70ch).
- [ ] Short viewports (1280×720, 375×667, landscape phones): pinned sections fit, and nothing is cut off.

**Interaction**
- [ ] Every hover effect has a touch equivalent. Nothing is hidden behind hover.
- [ ] Tap targets ≥ 44px. The sticky CTA bar doesn't cover content or the footer links.
- [ ] Pinned sections (Challenges, Steps) are smooth on laptop/desktop. On touch tablets at 1024, either smooth or falling back to stacked layouts.
- [ ] The booking dialog/sheet works everywhere (see Prompt 09's checklist).

**Motion**
- [ ] Reduced motion: no pin, no scrub, no split text, a static hero image, and Lenis off. The page is fully readable.
- [ ] No ScrollTrigger markers left in the code. No console errors/warnings. No memory leaks after navigating to `/book` and back.

**Accessibility (axe DevTools or Lighthouse)**
- [ ] Accessibility score 100. Exactly one h1, and the heading order is h1 → h2 → h3.
- [ ] The gold focus ring is visible on every interactive element. The skip link works.
- [ ] All decorative SVG/3D is `aria-hidden`.
- [ ] Colour contrast passes: no cyan/aqua/gold body text.

**Performance (Lighthouse, mobile + desktop, production build `npm run build && npm start`)**
- [ ] Mobile: Performance ≥ 90, LCP < 2.5s (H1), CLS < 0.05, TBT < 200ms.
- [ ] Desktop: Performance ≥ 95.
- [ ] The three.js chunk loads only for the hero and is not in the initial JS for the text (check with `@next/bundle-analyzer`).
- [ ] Images are AVIF/WebP with correct `sizes`. Fonts are self-hosted with no FOIT.
- [ ] The hero render loop stops when scrolled away. Line-art and marquee animations pause off-screen.

**Content integrity**
- [ ] Run `npm run check:content`.
- [ ] Read the whole page top to bottom against the client PDF and confirm every sentence from §1–§9 is present and **identical**: nothing missing, nothing added (except UI labels and the flagged ⚠ temporary success message).

### Final deliverable from you
1. A summary of the changes.
2. The QA report table (size × pass/fail × fixes made).
3. A list of remaining ⚠ client inputs: lead destination, contact details, legal page text, success message, transparent logo, domain.
