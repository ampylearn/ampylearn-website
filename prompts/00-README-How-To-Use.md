# AmpyLearn: Build Prompts (Full Website)

These prompts build the whole AmpyLearn website. **Part 1 (01–10, plus 04B)** builds the setup and the Home page (done). **Part 2 (11–30)** builds the Academic Team page, the legal/contact pages, and the site-wide finishing work. Paste them **one at a time, in order** into your AI coding assistant (Claude Code, Cursor and so on), all inside the same project folder.

| # | File | What it builds |
|---|---|---|
| 01 | `01-Project-Setup.md` | Next.js project, all packages, shadcn, fonts, brand tokens, breakpoints, folder structure, `CLAUDE.md` rules file |
| 02 | `02-Motion-Engine-and-Responsive-Hooks.md` | Lenis + GSAP wiring, reduced-motion, device-tier hooks, reusable motion components |
| 03 | `03-Content-Layer.md` | Every line of website copy as typed data (verbatim from the PDF) |
| 04 | `04-Layout-Shell-Header-Footer.md` | Top line, sticky header, mobile menu, footer, mobile sticky CTA, booking-dialog provider |
| **04B** | `04B-Animated-Preloader-Emblem-to-Wordmark.md` | Animated preloader: the emblem comes alive, then transforms into the AmpyLearn wordmark and flies into the header (logo geometry untouched) |
| 05 | `05-Hero-Section-and-3D-Scene.md` | §1 Hero + the Three.js "Ascent" staircase scene |
| 06 | `06-Challenges-Section.md` | §2 Five challenges, a pinned horizontal story on desktop, stacked on mobile |
| 07 | `07-Parents-and-Educators-Sections.md` | §3 Why parents choose + §4 Educators & internal teams |
| 08 | `08-Steps-and-Programs-Sections.md` | §5 Three steps staircase + §7 Programs & boards |
| 09 | `09-Booking-Form.md` | §6 Booking form: Dialog (desktop/tablet), Sheet (mobile), `/book` page, server action |
| 10 | `10-FAQ-Closing-CTA-Assembly-and-QA.md` | §8 FAQ + §9 Closing CTA + page assembly, SEO, and a full responsive and performance QA pass |

### Part 2: Remaining pages & finishing

**Academic Team page** (source: *Meet the AmpyLearn Academic Team.docx*)

| # | File | What it builds |
|---|---|---|
| 11 | `11-Team-Content-Layer.md` | Every line of the Word document as typed data + checks against the .docx itself |
| 12 | `12-Team-Page-Route-and-Skeleton.md` | `/academic-team` route, section order, nav + Home link enabled, sitemap |
| 13 | `13-Team-Hero-Section.md` | Hero: h1, subheading, 2 intro paragraphs |
| 14 | `14-Team-Hero-Constellation-Visual.md` | 3D "constellation" of the 4 institution groups around the gold star |
| 15 | `15-Team-Excellence-Achievement-Cards.md` | The 10 achievements: bento card layout & design |
| 16 | `16-Team-Excellence-Motion.md` | Count-up numbers, card reveals, the "one child: yours." moment |
| 17 | `17-Team-Experience-Section.md` | "Experience Your Child Can Rely On": highlights, curricula/exams, globe, closing triad |
| 18 | `18-Team-Why-Parents-Choose.md` | The 4 reasons (source numbered 1, 2, 3, 5) with a sticky numeral |
| 19 | `19-Team-Why-Learners-Stay-Curious.md` | 5 curiosity cards, a carousel on mobile |
| 20 | `20-Team-CTA-Assembly-and-QA.md` | CTA band (existing copy only), assembly, OG image, page QA |

**Legal, contact & system pages** (no client text yet, so these build templates that show the client's text once supplied, and never invent it)

| # | File | What it builds |
|---|---|---|
| 21 | `21-Legal-Page-Template.md` | Content-driven legal template: TOC, print styles, a placeholder while pending |
| 22 | `22-Legal-Pages-Wiring-and-Client-Request.md` | Privacy / Terms / Refund wired up + a `CLIENT-CONTENT-REQUEST.md` question list |
| 23 | `23-Contact-Page.md` | Contact page showing only the details the client provides |
| 24 | `24-Booking-Leads-Delivery-and-Success-Message.md` | Real lead delivery (email/webhook), spam protection, success message handling |
| 25 | `25-Not-Found-and-Error-Pages.md` | 404 and error pages (UI labels only) |

**Site-wide finishing**

| # | File | What it builds |
|---|---|---|
| 26 | `26-Multi-Page-Navigation-and-Transitions.md` | Navigation between pages, route transitions, scroll restoration |
| 27 | `27-SEO-and-Metadata-All-Pages.md` | Metadata, OG images, honest structured data, sitemap/robots |
| 28 | `28-Accessibility-Audit-All-Pages.md` | WCAG 2.2 AA audit + automated axe tests |
| 29 | `29-Performance-and-Cross-Device-QA.md` | Performance budgets, bundle checks, device/browser matrix, visual tests |
| 30 | `30-Final-Content-Audit-and-Launch.md` | Two-way content audit (sources ↔ site), launch checklist, client handoff |

## Rules that apply to every prompt
1. **Copy is verbatim.** Every visible sentence comes from *AmpyLearn Website content.pdf* (Home, booking) or *Meet the AmpyLearn Academic Team.docx* (Academic Team page). The assistant must not add, rewrite or "improve" it. The only extras allowed are short UI labels (nav links, aria-labels), and those are listed in the prompts.
2. **All 4 device classes are first-class.** Every prompt includes a per-device spec for **Mobile (360–767px)**, **Tablet (768–1023px)**, **Laptop (1024–1439px)** and **Desktop (1440px+)**. Nothing is "desktop first, then shrink".
3. **After each prompt**, run `npm run dev`, check the result at **360, 390, 768, 820, 1024, 1280, 1440 and 1920px** wide (Chrome DevTools → device toolbar), then run `npm run build` before moving on.
4. If the assistant asks something the prompt doesn't answer, check `AmpyLearn-Website-Plan.md` §0 and §11 (open questions).

## Before you start
- Install Node.js **20.9+** (22 LTS recommended).
- Keep `brand-assets/ampylearn-logo-wordmark.jpg` and `brand-assets/ampylearn-logo-emblem.png` handy. Prompt 01 copies them into the project.
- Better still: ask your designer for **transparent PNG/SVG** versions of both logos. If you get them, drop them into `public/brand/` with the same names but a `.png`/`.svg` extension.

## Still needed from the client (marked ⚠ in the prompts; the build works without them)
- Where form leads go (email / Google Sheet / CRM)
- Contact details and social links
- Text for Privacy Policy, Terms & Conditions, Cancellation & Refund Policy
- Wording of the success message after the form is submitted
- Point 4 of "Why parents choose AmpyLearn over every other option" (the Word document skips from 3 to 5)
- The production domain (for share previews and the sitemap)
