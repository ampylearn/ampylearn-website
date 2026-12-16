# PROMPT 12: Academic Team Page, Route, Skeleton & Site Links

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. All copy comes from `content/team.ts` (Prompt 11). Reuse the existing design system, motion components (`components/motion/*`), `BookingTrigger`, `EdText`, `Logo` and the layout shell. **Don't duplicate them.**

Goal: create the `/academic-team` route with its **section skeleton**, page rhythm and site-wide links. Prompts 13–20 then fill each section.

## 1. Route & files
```
app/academic-team/page.tsx                    (server component)
components/sections/team/TeamHero.tsx          (Prompt 13)
components/sections/team/TeamHeroVisual.tsx    (Prompt 14)
components/sections/team/Excellence.tsx        (Prompts 15–16)
components/sections/team/Experience.tsx        (Prompt 17)
components/sections/team/ParentsChooseTeam.tsx (Prompt 18)
components/sections/team/StayCurious.tsx       (Prompt 19)
components/sections/team/TeamCta.tsx           (Prompt 20)
```
For now, each section component renders its **real heading and text from content** in a plain, readable, responsive layout (no fancy visuals yet). That way the page is complete and readable at the end of this prompt, and the later prompts only improve the design.

## 2. Page structure & section order (follows the Word document exactly)
| # | Section | id | Heading level | Background |
|---|---|---|---|---|
| 1 | TeamHero | `team-intro` | **h1** "The Brilliant Minds Shaping AmpyLearn Excellence" + subheading (styled as a lead, not a heading tag, or as h2) | white |
| 2 | Excellence | `excellence` | h2 "The Proven Excellence Behind AmpyLearn" | `surface` |
| 3 | Experience | `experience` | h2 "Experience Your Child Can Rely On" | white |
| 4 | ParentsChooseTeam | `why-parents` | h2 "Why parents choose AmpyLearn over every other option" | `surface` |
| 5 | StayCurious | `stay-curious` | h2 "Why Learners Stay Curious Here" | white |
| 6 | TeamCta | (none) | no heading (button + trust line only) | white page bg, brand panel |

Heading rule: exactly **one h1** (the hero). Each section uses an h2; items inside use h3.
Note: in the Word file, "Why parents choose…" is a larger heading (Heading 2) than the others (Heading 3). On the web all section titles are h2 for a clean outline; you may give "Why parents choose…" a slightly larger visual size to respect the source emphasis.

## 3. Metadata
```ts
export const metadata: Metadata = {
  title: team.page.title,               // "Meet the AmpyLearn Academic Team" → "… | AmpyLearn"
  description: <first sentence of hero paragraph 1, verbatim>,
  // "Choosing an Educator means trusting someone with your child's confidence, not only their marks."
  alternates: { canonical: "/academic-team" },
};
```
Don't write a new description. Use only that existing sentence.

## 4. Enable the site links (they were commented out)
- `content/navigation.ts`: un-comment / add `{ label: team.page.navLabel, href: "/academic-team" }`. Place it **after "Educators"** (it belongs with the educators topic) so the order is: Our Approach · Educators · Academic Team · How It Works · Programs · FAQs.
- `components/sections/home/Educators.tsx`: replace the commented link with a real secondary link button using `team.page.homeLinkLabel` ("Meet the AmpyLearn Academic Team →"). Style: outline button with royal text and a gold arrow that slides 4px right on hover (mouse) and press-scales on touch, at least 44px tall. Position it under the team cards, centred on mobile/tablet and left-aligned on laptop+.
- Header: make sure the **nav fits at 1024px** with the extra item. If it doesn't fit, reduce the gaps (laptop: 20px, desktop: 32px) and the font (14.5px at laptop). Never wrap the nav onto 2 lines. Test at 1024, 1180, 1280 and 1440px.
- Header active state: on `/academic-team` the "Academic Team" link is active (use `usePathname`). The section-based IntersectionObserver highlighting only runs on `/`.
- Mobile menu: the numbering becomes 01–06.
- Footer quick links pick up the new item automatically (from `navItems`). Check the footer layout at every breakpoint with 6 items.
- `app/sitemap.ts`: add `/academic-team` to `PAGES`.

## 5. Page-level layout rules (all 4 devices)
- Use the existing `container-ampy` and `section-y` utilities. Sections alternate white / `surface` as in the table above.
- Between same-colour neighbours, add the existing `hairline-gradient` divider.
- `scroll-margin-top` on every section = the header height (so in-page anchors land correctly).
- Text measure: body paragraphs max ~68ch; headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.
- **Mobile (<768):** single column, 20px side padding, headings centred, body left-aligned for readability.
- **Tablet (768–1023):** single column, max content width 680px centred, headings centred.
- **Laptop (1024–1439):** headings left-aligned, multi-column layouts allowed (defined per section later).
- **Desktop (1440+):** same as laptop with a larger max width (1440) and more whitespace. Nothing stretches edge to edge except backgrounds.

## 6. Bold segments helper
Create `components/content/RichSegments.tsx`: it renders `Segment[]` as inline text, with `strong: true` → `<strong className="font-semibold text-ampy-navy">`. Run every string through the existing `EdText` so "(Ed.)" gets the same inline Ed. badge used on the Home page. Use this component everywhere team copy has segments.

## 7. Preloader & motion on this route
- The preloader (Prompt 04B) already runs on the first visit to **any** page. Confirm that its handoff lands on the header logo correctly when the first page visited is `/academic-team`.
- `loaderDone` gates this page's first animations too (the hero in Prompt 13).
- All GSAP code on this page uses `useGSAP` with cleanup. Navigating Home → Team → Home must leave no ScrollTriggers behind (`ScrollTrigger.getAll().length` after each navigation equals only the current page's triggers).

## Acceptance checklist
- [ ] `/academic-team` renders every line of `content/team.ts` in order, readable at 360, 390, 768, 820, 1024, 1280, 1440 and 1920px, with no horizontal scroll.
- [ ] Exactly one h1. The heading outline is h1 → h2 → h3 (check with an outline extension or axe).
- [ ] The header nav fits on one line at 1024px. The active state is correct on both pages. The mobile menu shows 6 items.
- [ ] The Home page Educators section shows "Meet the AmpyLearn Academic Team →" and it navigates correctly.
- [ ] The sitemap lists `/academic-team` (when `NEXT_PUBLIC_SITE_URL` is set).
- [ ] `npm run build`, `npm run typecheck`, `npm run check:content` and `npm run check:team-source` pass.
