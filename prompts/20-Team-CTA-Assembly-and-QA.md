# PROMPT 20: Academic Team Page, Closing CTA, Final Assembly & Page QA

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** finishing the Academic Team page. Read `CLAUDE.md`.

## PART A: Closing CTA band (`TeamCta.tsx`)
The Word document has **no CTA text of its own**, so this band uses **only existing site copy**:
- Button: `site.primaryCta` → "Start Your Free Exploration Session" (`<BookingTrigger variant="primary">`, which opens the existing booking form)
- Trust line under it: `home.hero.trustLine` → "No obligation. Discover how your child's mind learns best."
- **No heading, no quote, no new sentence.**

Design:
- A rounded panel (28px radius) with the `--gradient-brand-deep` background, the same visual family as the Home closing panel but **more compact**: it's a sign-off, not a second hero.
- Decorative only: the gold `StarBurst`, a faint `Swoosh` arc and a small `StaircaseIcon` silhouette at 8% opacity.
- The button is the light variant on the dark panel (white with navy text), magnetic on laptop+, with a `GoldSparkle` on click. The trust line is white/85.
- Padding: mobile 32px 24px, tablet 48px, laptop 64px, desktop 72px. The content is centred on every device.
- Motion: the panel scales 0.97 → 1 and fades in when in view. Reduced motion → fade only.
- **MobileCTA bar:** hide it while this panel is in view (the same rule as the Home closing section) so there are never two CTAs on screen. Check the logic is route-aware.

## PART B: Final assembly (`app/academic-team/page.tsx`)
```
<TeamHero />            h1 + constellation visual
<Excellence />          id="excellence"
<Experience />          id="experience"
<ParentsChooseTeam />   id="why-parents"
<StayCurious />         id="stay-curious"
<TeamCta />
```
- Lazy-load heavy client parts (`next/dynamic`): the constellation canvas, the globe, the converge effect. Keep all text server-rendered.
- Call `ScrollTrigger.refresh()` once after the loader, fonts and images are ready, and create ScrollTriggers in DOM order.
- Background rhythm: white → surface → white → surface → white (+ the dark CTA panel). `hairline-gradient` between same-colour neighbours.
- **Open Graph image:** `app/academic-team/opengraph-image.tsx` (1200×630): white background, the wordmark logo, the h1 text "The Brilliant Minds Shaping AmpyLearn Excellence" in Fraunces, the brand gradient bar and a small gold star. No other text.
- **JSON-LD:** a `BreadcrumbList` (Home → Meet the AmpyLearn Academic Team) and an `AboutPage` with `name` = the page title. **Don't add `Person` schema** (no names were provided) and don't add `award`/`alumniOf` claims beyond what's visible.

## PART C: Page QA (fix everything found, then report)
Test the whole `/academic-team` page at:
| Class | Sizes | Input |
|---|---|---|
| Mobile | 360×740, 375×667, 390×844, 430×932, 740×360 (landscape) | touch |
| Tablet | 768×1024, 820×1180, 1024×768 (touch) | touch |
| Laptop | 1280×720, 1366×768, 1440×900 | mouse |
| Desktop | 1920×1080, 2560×1440 | mouse |

**Content integrity (most important)**
- [ ] Run `npm run check:content` and `npm run check:team-source`.
- [ ] Read the page top to bottom next to the Word document: every heading, paragraph, list item and bold phrase is present **once**, in order, identical. The only extra visible text is the site's existing CTA button + trust line, and the "Academic Team" nav label.
- [ ] No invented numbers, names, logos, testimonials or badges anywhere on the page.

**Layout & interaction**
- [ ] No horizontal overflow at any size. Headings balanced, no orphans.
- [ ] Every hover effect has a touch equivalent. Tap targets ≥ 44px.
- [ ] Sticky elements (the globe, the parents numeral) never overlap the header or the footer.
- [ ] The mobile carousel (Stay Curious) swipes cleanly. The CTA opens the booking form, with the bottom sheet on mobile.

**Motion & performance**
- [ ] Reduced motion: no scrub, no count-up, no converge, a static constellation (SVG fallback), a static globe.
- [ ] Lighthouse (production build `npm run build && npm start`), mobile: Performance ≥ 90, LCP < 2.5s (the h1), CLS < 0.05. Desktop ≥ 95.
- [ ] Only one WebGL canvas on the page, and its render loop stops off-screen.
- [ ] Navigating Home ↔ Team 5 times: no console errors, no orphan ScrollTriggers, no memory growth (Memory panel snapshot).

**Accessibility**
- [ ] axe: 0 violations. One h1. Heading order h1 → h2 → h3.
- [ ] Count-up numbers read correctly in a screen reader (VoiceOver/NVDA quick check).
- [ ] The gold focus ring is visible on every interactive element.

### Report back
1. A summary of the changes.
2. A QA table (size × pass/fail × fixes).
3. The open client items affecting this page: **point 4 of "Why parents choose" is missing in the source.**
