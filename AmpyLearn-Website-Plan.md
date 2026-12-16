# AmpyLearn Website: Full Build Plan

**Sources used:** `AmpyLearn Website content (1).pdf` (Master Website Content Package, Launch Edition) and `Meet the AmpyLearn Academic Team.docx`.
**Rule for this build:** every line of copy below comes from those two files, word for word. Nothing is added, made up or inflated. Where the files leave something open (contact details, policy text and so on), this plan marks it as **⚠ NEEDS INPUT** and doesn't invent it.

---

## 0. Things to resolve before building (found while reading the files)

| # | Issue | Where | Suggested action |
|---|---|---|---|
| 1 | The "Why parents choose AmpyLearn" list goes **1, 2, 3, 5**. Item **4 is missing**. | Team doc | Confirm whether a 4th point exists. If not, show 4 items numbered 1–4. |
| 2 | Board coverage reads differently in the two files. The PDF says "CBSE, ICSE, State Boards, and International Curricula". The team doc lists "CBSE · ICSE · State Boards · US Curriculum · Cambridge AS & A Level" and exams "JEE Main · JEE Advanced · NEET · CUET". | PDF §7 vs team doc | No conflict as long as each line stays on its own page. Don't merge them into one new claim. |
| 3 | Spelling is mixed: "Personalized" (PDF §2, §8) and "Personalised" (PDF §7). | PDF | Pick one (Indian/British English → "Personalised") **or** keep it exactly as written. Your call. |
| 4 | Footer links (Privacy Policy, Terms & Conditions, Cancellation & Refund Policy, Contact Us) have **no content**. | PDF §9 | ⚠ NEEDS INPUT: the legal text, plus contact email/phone/WhatsApp/address. |
| 5 | No educator names, photos, testimonials, prices or statistics were provided. | — | Don't add any. The team page uses the achievements list exactly as written, with no names attached. |
| 6 | Where do booking-form submissions go? | PDF §6 | ⚠ NEEDS INPUT: email inbox, Google Sheet, CRM or WhatsApp Business. |
| 7 | The team doc uses emojis as bullets (🏆 🥇 📈 …). | Team doc | Design suggestion: swap them for matching custom icons in brand colours. The text stays the same. |
| 8 | "An Initiative by Learns Excellence Education Private Limited" appears under the PDF title. | PDF top | Use it as a small line in the header/top bar and in the footer. |
| 9 | Domain, social links, Google Analytics/Meta Pixel IDs | — | ⚠ NEEDS INPUT |

---

## 1. Brand system (taken from the logo)

Colours below were **sampled from the actual logo pixels** (both logo files are saved in `brand-assets/`).

### 1.1 Colour tokens

| Token | Hex | Comes from (in the logo) | Use |
|---|---|---|---|
| `--ampy-navy-950` | `#001050` | Deepest shadow of "Ampy" | Footer background, darkest text |
| `--ampy-navy` | `#032778` | "Ampy" letters, graduation cap | **Headings & body text** (13:1 contrast on white ✅) |
| `--ampy-royal` | `#0363CB` | Blue climber figure, staircase | **Primary buttons, links** (5.6:1 on white ✅) |
| `--ampy-sky` | `#0090F0` | Mid-blue glow in the emblem "A" | Gradients, icons, hover states |
| `--ampy-cyan` | `#08D4D4` | "Learn" letters, the swoosh | Gradients, glows, 3D lights. **Not for text** (low contrast) |
| `--ampy-aqua` | `#0BEBD8` | Brightest highlight on "Learn" | Highlights, particles, shimmer |
| `--ampy-gold` | `#EEAB2B` | The star and the tassel | **Accent only**: star sparkles, small badges, focus rings. Navy text on gold = 7:1 ✅ |
| `--ampy-gold-deep` | `#E08000` | Tassel shadow | Gold gradients |
| `--bg` | `#FFFFFF` | — | **Main background (white theme)** |
| `--surface` | `#F4F8FF` | Light tint of the navy | Alternate section backgrounds, cards |
| `--border` | `#E2EBF8` | — | Card borders, dividers |
| `--muted-text` | `#4A5A7A` | — | Secondary text |

**Signature gradient** (follows the wordmark from left to right):
`linear-gradient(90deg, #032778 0%, #0363CB 35%, #08D4D4 75%, #0BEBD8 100%)`
Use it on the headline highlight words, section dividers, the 3D swoosh and the CTA hover glow.

**Accessibility rule:** cyan, aqua and gold never carry body text on white. Text uses navy or royal.

### 1.2 Typography
- **Display / headings:** *Fraunces* (variable serif). It echoes the logo's serif "AmpyLearn" lettering and feels warm and academic.
- **Body / UI:** *Plus Jakarta Sans*. Clean and friendly, easy to read for parents.
- Load both through `next/font` (self-hosted, no layout shift).
- Scale: `clamp()` fluid sizes. Hero H1 runs from ~40px on mobile to ~76px on desktop.

### 1.3 Visual motifs (from the logo, not invented)
1. **Ascending staircase.** The logo's "A" is a staircase. Use it as the metaphor for "bridging gaps step by step".
2. **The swoosh arc.** It connects the learner to the star. Use it as connecting lines between steps and sections.
3. **The gold star.** Use it for "curiosity / discovery" moments: CTA sparkles, the active step.
4. **The climbing figure.** Stands for the pupil, centre of everything (student-centric).
5. **The graduation cap.** Use it sparingly: the loader and the final CTA.

### 1.4 UI style
White, airy, premium. Large whitespace, soft blue-tinted shadows (`0 20px 60px -20px rgba(3,39,120,.18)`), 20–28px corner radius, light **glass cards** (white 70% + backdrop blur + 1px border), and thin gradient hairlines.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | SEO, fast, server actions for the form |
| Styling | **Tailwind CSS v4** | Design tokens live in CSS variables |
| Components | **shadcn/ui** | Dialog (booking popup), Form, Input, Select, Checkbox, Textarea, Accordion (FAQs), Button, Sheet (mobile menu), Sonner (toast) |
| 3D | **Three.js** via **@react-three/fiber** + **@react-three/drei** (+ optional **@react-three/postprocessing** for soft bloom) | Hero scene and 3D accents |
| Scroll animation | **GSAP + ScrollTrigger** (+ SplitText for headline reveals) | Pinned, scrubbed storytelling sections |
| Smooth scroll | **Lenis** (`lenis/react`) | Buttery scroll, synced with GSAP |
| UI motion | **Framer Motion** (`motion` package) | Hover, modal, accordion, in-view reveals, step transitions in the form |
| Forms | **react-hook-form + zod** | Validation |
| Icons | **lucide-react** + a few custom SVGs (star, staircase, swoosh) | |
| Hosting | **Vercel** | |

### 2.1 Animation ownership (prevents the libraries from fighting each other)
- **Lenis** owns the scroll. It is connected to GSAP: `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(t => lenis.raf(t*1000))`, with `gsap.ticker.lagSmoothing(0)`.
- **GSAP** owns *scroll-linked* timelines (pinning, scrubbing, the 3D camera on scroll, text splitting).
- **Framer Motion** owns *component state* animation (hover, tap, open/close, enter/exit, layout).
- **Never animate the same element with both GSAP and Framer Motion.**
- **Three.js** reads scroll progress from a shared store (Zustand) that GSAP writes to.
- Everything respects `prefers-reduced-motion`: Lenis turns off, the 3D scene becomes a static image, and reveals become simple fades.

---

## 3. Sitemap

```
/                      Home (PDF sections 1–9)
/academic-team         "Meet the AmpyLearn Academic Team" (the .docx page)
/book                  Dedicated booking page (same form as the popup)
/privacy-policy        ⚠ content needed
/terms                 ⚠ content needed
/refund-policy         Cancellation & Refund Policy ⚠ content needed
/contact               ⚠ content needed
```

**Header navigation** (labels are short UI wording that points to existing sections):
Logo · Our Approach (→ §2) · Educators (→ §4) · How It Works (→ §5) · Programs (→ §7) · Academic Team (→ /academic-team) · FAQs (→ §8) · **[Start Your Free Exploration Session]** button

**Booking CTA behaviour:** every "Start Your Free Exploration Session" button opens the **shadcn Dialog popup** on desktop and a full-height **Sheet** on mobile. `/book` holds the same form for direct links and ads (the PDF allows "a clean pop-up or dedicated page", so we build both).

---

## 4. HOME PAGE: section by section (full content + design + animation)

> Text in quote blocks is the **exact copy** from the PDF.

### Global: Header
- A thin top line reads: **"An Initiative by Learns Excellence Education Private Limited"**
- Sticky glass header. It hides when you scroll down and reappears when you scroll up (Framer Motion). It gains a shadow after 40px of scroll.
- Logo: `ampylearn-logo-wordmark.jpg` (⚠ ask the designer for a **transparent PNG/SVG** version; the JPG has a white box).
- Mobile: a hamburger opens a shadcn Sheet.

### Global: Page loader (≈1.2s, first visit only)
The emblem's staircase draws itself step by step (SVG stroke animation), the gold star twinkles, then the loader fades into the hero.

---

### §1 HERO

**Content**
> **Headline:** "When a child feels understood, curiosity leads, and learning becomes discovery."
>
> **Sub-headline:** Every child thinks and absorbs ideas differently. At AmpyLearn, our Educators (Ed.) are fiercely student-centric—focusing entirely on how your pupil learns rather than what the teacher is presenting. Through live mentoring across core sciences and mathematics (PCMB) for Grades 6 to 12, we deliver what your child genuinely needs to bridge hidden gaps, spark curiosity, and make learning effortless.
>
> **Primary CTA button:** Start Your Free Exploration Session
>
> **Micro-trust line (below button):** No obligation. Discover how your child's mind learns best.

**Layout:** 2 columns on desktop (text on the left, 3D scene on the right that spreads behind everything). On mobile, the text sits on top of a dimmed, lighter 3D scene.

**3D scene ("The Ascent")** built with R3F:
- A floating **staircase of frosted glass steps** (MeshTransmissionMaterial) in a royal-to-cyan gradient, matching the logo's "A".
- A **glowing gold star** (the logo's star) floats above the top step with soft bloom.
- A **cyan swoosh ribbon** (TubeGeometry along a curve) arcs from the bottom step to the star and animates its draw-on.
- **4 small floating PCMB symbols** circle around the staircase: an atom with orbiting electrons (Physics), a molecule (Chemistry), a wireframe icosahedron / π shape (Maths), and a DNA helix (Biology). They are subtle, low-poly and white/blue.
- Light aqua **particle dust** drifts upward.
- **Mouse parallax:** the scene tilts gently toward the cursor (drei `<PresentationControls>` or a custom lerp).
- **On scroll (GSAP scrub):** the camera climbs the steps toward the star, and the scene fades as §2 enters.
- Background: pure white with a very soft radial cyan glow behind the scene.

**Text animation:**
- Headline: GSAP SplitText, words rise and un-blur in sequence. The words **"curiosity"** and **"discovery"** get the signature gradient fill.
- Sub-headline: fades up after the headline.
- CTA button: magnetic hover (Framer Motion), the gradient shifts on hover, and a small gold star sparkle bursts on click.
- A scroll cue (mouse icon) bounces gently at the bottom.

---

### §2 CORE LEARNING CHALLENGES

**Content**
> **Section title:** Why Good Students Struggle—And How We Make Their Learning Effortless
>
> **Section intro:** Most children don't struggle because subjects are too hard; they struggle because standard classrooms and online tuitions are built around the teacher, not the pupil. We designed AmpyLearn by tackling the top hurdles pupils face head-on:

> **Challenge 1: Teacher-Centric Lectures That Put Minds to Sleep**
> - *What Happens to Your Pupil:* In traditional classrooms and batch tuitions, the entire focus is on the teacher finishing their slides or script. The pupil is treated as a passive spectator, causing attention to drift.
> - *The AmpyLearn Solution:* **Radically Student-Centric Learning.** Our Educators (Ed.) invert the traditional model. Every session revolves around the pupil's active participation, mindset, and voice—turning passive listeners into curious, engaged thinkers.

> **Challenge 2: Giving Them What They "Want" vs. What They Actually "Need"**
> - *What Happens to Your Pupil:* Often, a child (or parent) asks for help with a difficult current-chapter homework problem, while ignoring the rotting foundational gap from two years ago that caused it in the first place.
> - *The AmpyLearn Solution:* **Personalized Over Customized.** Customized learning just gives you what you ask for. Personalized learning gives you what you actually need. Our Educators look beneath surface-level requests, diagnosing root-cause learning gaps and delivering the precise structural support required for true mastery.

> **Challenge 3: Fear of Asking Questions in Front of Peers**
> - *What Happens to Your Pupil:* Most pupils hold back their real doubts because they worry classmates will judge them, turning unasked questions into exam anxiety.
> - *The AmpyLearn Solution:* **100% Private, Judgment-Free Mentorship.** With zero classmates in the room, your pupil enjoys complete psychological safety to pause, question, and explore ideas openly.

> **Challenge 4: Unspotted Learning Gaps from Earlier Grades**
> - *What Happens to Your Pupil:* A child struggling in senior grades is almost always tripping over a small basic missed in earlier years, which batch tuitions never pause to fix.
> - *The AmpyLearn Solution:* **Diagnostic Gap-Mapping & Root-Cause Remediation.** We pinpoint the exact foundational roots your pupil missed and build a step-by-step roadmap to bridge them seamlessly alongside schoolwork.

> **Challenge 5: Abstract Theories & Rote Memorization Without Visualization**
> - *What Happens to Your Pupil:* Under exam pressure, pupils cram formulas and diagrams blindly without ever visualizing how they work in reality—losing interest and forgetting concepts weeks later.
> - *The AmpyLearn Solution:* **Learn By Doing (LBD) Through Interactive Simulations.** Rather than forcing passive memorization, our Educators (Ed.) guide pupils through dedicated simulation platforms. Pupils manipulate variables, test hypotheses, and observe real-time outcomes—turning abstract theories into intuitive, hands-on discoveries.

**Design ("Problem → Solution" scroll story)**
- Desktop: **a pinned section with horizontal scroll** (GSAP ScrollTrigger, `pin: true, scrub`). 5 large cards slide past, with a progress bar (staircase-shaped, 5 steps that fill as you go).
- Each card is split in two:
  - **Left: "What Happens to Your Pupil".** Muted grey-blue tones, slightly desaturated.
  - **Right: "The AmpyLearn Solution".** It lights up in brand gradient as the card reaches the centre. A gold star marks the solution title.
- A small **custom illustration per card**, drawn as an animated SVG or small R3F view:
  1. Teacher-centric → student-centric: a spotlight shifts from a lectern to the pupil figure.
  2. Want vs need: an iceberg, with a small visible tip (homework) and a big hidden base (foundational gap) that lights up.
  3. Fear of asking: a crowd of dots fades away, leaving one-to-one (pupil + Educator) with a speech bubble "?".
  4. Gap-mapping: a stack of foundation blocks with one missing block that slides in and fills the gap.
  5. LBD: a mini *interactive* demo (a pendulum or projectile with a slider the visitor can drag). Captioned as an illustration of the idea, **not** presented as AmpyLearn's actual platform.
- Mobile: a vertical stack. Each card flips from "What happens" to "Solution" on scroll into view (Framer Motion `whileInView`).

---

### §3 WHY PARENTS CHOOSE AMPYLEARN

**Content**
> **Section title:** Aligned With Your Pupil's Journey—Every Step of the Way
>
> **Body:** When learning is strictly student-centric—focusing on what your child needs rather than just what they ask for, powered by hands-on Learn By Doing simulations—something incredible happens. Studying stops being a daily battle of wills at home.
>
> Instead of pushing your child to open a book, you watch them lean in, ask better questions, and take pride in solving tough problems on their own. That is why thoughtful parents conclude that AmpyLearn is the right long-term learning partner for their child.

**Design:** a calm "breathing" section after the busy §2. Large centred serif text on a soft `--surface` background.
- **Scroll-scrubbed text reveal:** each word goes from 15% to 100% opacity as you scroll (GSAP).
- "Studying stops being a daily battle of wills at home." gets its own line in larger type.
- Behind it, the **swoosh line** from the logo draws across the section as you scroll (SVG `stroke-dashoffset`).

---

### §4 WHO GUIDES YOUR PUPIL: EDUCATORS & INTERNAL TEAMS

**Content**
> **Section title:** Young Minds from Premier Universities, United Under One Roof
>
> **Body:** Behind every effortless learning experience is a mentor who prioritizes the learner above all else. AmpyLearn brings together a passionate collective of young academic minds from India's top universities under one roof—united by a single mission: to elevate your pupil's academic journey.
>
> Every mentor carries the title Ed. (Educator), signifying a dedicated guide whose focus is entirely on pupil learning rather than teacher lecturing. Because our Educators have walked the same academic path recently, they relate effortlessly to Grades 6 to 12 pupils, turning intimidating topics in Physics, Chemistry, Mathematics, and Biology (PCMB) into engaging, curiosity-sparking conversations.
>
> **Supported by Our Specialized Internal Teams:**
> - **Ampy Excellence Team:** Ensures every Pupil and Educator (Ed.) maintains the highest standard of mentorship and student-centric focus.
> - **Ampy Architect Team:** Continuously designs interactive learning frameworks, diagnostic gap-remediation roadmaps, and Learn By Doing (LBD) simulation platforms.
> - **Ampy Expansion Team & Ampy Talent Team:** Dedicated to growing our community of exceptional mentors and reaching families who value true personalized education.

**Design**
- Left: title + body. The **"Ed."** title appears as a stylised badge (navy pill with a gold dot), a visual hook for the "Educator" identity.
- Right: **4 PCMB orbit chips** (Physics, Chemistry, Mathematics, Biology) circling a central "Ed." badge in a slow 3D orbit (R3F or CSS 3D). Hovering a chip pauses the orbit.
- Below: **3 team cards** (Excellence / Architect / Expansion & Talent) in a bento grid, with glass cards, an icon, and a 3D tilt on hover (Framer Motion, tilt ±6°).
- A secondary link button **"Meet the Academic Team →"** goes to `/academic-team`. This wording is a link label only, based on the doc's own title.

---

### §5 HOW IT WORKS: 3 SIMPLE STEPS

**Content**
> **Section title:** Experience the Difference in 3 Simple Steps
>
> **Step 1: Start Your Free Exploration Session**
> Tell us your pupil's grade, board, and subjects. We'll schedule a relaxed, zero-pressure exploratory session at a time that fits your family's routine.
>
> **Step 2: See the Student-Centric Connection & Receive Your Roadmap**
> Watch how your Educator focuses entirely on your child's needs rather than rushing through a script. Afterward, we walk you through the specific learning gaps we identified and our personalized plan to fix them.
>
> **Step 3: Watch Fear Turn Into Curiosity Week by Week**
> With consistent weekly mentorship and interactive LBD modules focused on what your child truly needs, you'll see your pupil gain steady confidence and master core concepts effortlessly.

**Design: "The Staircase"** (the logo motif in action)
- The 3 steps sit on an **ascending 3D staircase**, each step higher than the last.
- GSAP pinned scroll: a glowing path (cyan → gold) climbs from step 1 to step 3. Each step "lands" (scale + glow) as the line reaches it, and the gold star appears at step 3.
- Big outlined numerals "01 / 02 / 03" in Fraunces.
- A CTA under step 3: **Start Your Free Exploration Session**.
- Mobile: a vertical timeline with the same line-drawing effect.

---

### §6 BOOKING FORM (popup + /book page)

**Form fields (exact)**

| # | Label | Type | Validation |
|---|---|---|---|
| 1 | Parent's Full Name | Text input | Required, min 2 chars |
| 2 | WhatsApp / Mobile Number | Number input (for instant scheduling) | Required. Default country code +91 with a country picker (the team doc says "wherever in the world your family may be") |
| 3 | Pupil's Name | Text input | Required |
| 4 | Current Grade Level | Dropdown: Grade 6, Grade 7, Grade 8, Grade 9, Grade 10, Grade 11, Grade 12 | Required |
| 5 | School Board | Dropdown: CBSE / ICSE / State Board / International / Other | Required |
| 6 | Primary Focus Area / Subject(s) | Checkbox / multiple selection: Physics, Chemistry, Mathematics, Biology, General Science | At least 1 |
| 7 | One Quick Question (Optional): "What is the biggest challenge your pupil currently faces in their studies?" | Text area (parent notes to help the Educator's mindset mapping) | Optional |
| — | **Submit button:** Request My Free Exploration Session | | |

**Design**
- shadcn **Dialog** (desktop) / **Sheet** (mobile), animated with Framer Motion (scale + blur in, spring).
- Header inside the popup: **Start Your Free Exploration Session** with the micro-trust line **No obligation. Discover how your child's mind learns best.**
- Subjects show as **selectable chips** with icons instead of plain checkboxes (same options, nicer UI).
- Optional: split into 2 short steps (Parent details → Pupil details) with a progress bar. The fields stay exactly the same.
- **Success state:** the gold star bursts with a confetti of tiny stars and a short confirmation (⚠ the confirmation text isn't in the content. Approve wording such as "Thank you! We'll contact you on WhatsApp to schedule your session." before launch).
- **Backend:** a Next.js server action → zod validation → send to ⚠ (email via Resend / Google Sheets / CRM). Add a honeypot field + rate limiting for spam.
- Optional: open a WhatsApp chat after submission (needs the business number ⚠).

---

### §7 PROGRAMS & BOARDS

**Content**
> **Section title:** Personalised Mentorship for Grades 6 to 12
>
> - **Grades 6 – 8 (Igniting Curiosity & Strong Roots):** Eliminating subject fear early by building rock-solid foundations in Mathematics and Science through student-centric, interactive sessions.
> - **Grades 9 – 10 (Board Readiness Without Stress):** Closing lingering foundational gaps and following a calm, structured roadmap across core sciences and mathematics so board exams feel clear, logical, and manageable.
> - **Grades 11 – 12 (Deep Conceptual Mastery in PCMB):** Personalised high-stakes mentorship from top-university Educators. We cut through the complexity of Physics, Chemistry, Mathematics, and Biology using simulations and LBD frameworks tailored to your pupil's exact mindset.
>
> Aligned with CBSE, ICSE, State Boards, and International Curricula.

**Design**
- **3 tall cards** that rise like steps (6–8 low, 9–10 middle, 11–12 high), the staircase motif again.
- The colour grows deeper with each stage: aqua → cyan/sky → royal/navy (the logo gradient).
- Hover: the card lifts, the gradient border animates, and a small 3D icon spins (seedling/roots, a calm roadmap, an atom).
- Each card has a small "Book for this grade" link that opens the form with that grade range pre-selected (UX only, no new copy).
- The board line sits underneath as a **marquee/pill row**: CBSE · ICSE · State Boards · International Curricula.

---

### §8 PARENT FAQs

**Content**
> **Section title:** Questions Parents Ask Before Getting Started
>
> **Q: What do you mean by "Personalized Learning over Customized Learning"?**
> Customization usually means giving a student exactly what they ask for (e.g., just helping with today's homework). Personalization means diagnosing what the student truly needs—uncovering hidden gaps from past grades and building the underlying foundation so they can solve tomorrow's problems independently.
>
> **Q: How does the "Learn By Doing" (LBD) simulation approach work?**
> Instead of memorizing flat formulas from a textbook, pupils use interactive simulation modules during sessions where they can actively test hypotheses, manipulate variables, and visualize scientific or mathematical concepts in real-time. This builds deep, intuitive understanding rather than short-term rote memory.
>
> **Q: Which subjects and grades do you specialize in?**
> We specialize in Grades 6 through 12 across all major boards, with primary academic depth anchored in Physics, Chemistry, Mathematics, and Biology (PCMB).
>
> **Q: Why do you call students "Pupils" and mentors "Educators" (Ed.)?**
> Words define responsibility. Calling our mentors Educators (Ed.) reflects their commitment to understanding how a child thinks and learns—not just lecturing. Calling learners Pupils honors the personal mentorship bond.
>
> **Q: Will my pupil have the same Educator consistently?**
> Yes. True student-centric mindset mapping and trust require continuity. Once paired, your pupil learns with the same dedicated Educator every week.

**Design:** 2 columns. On the left, a sticky title with a small floating 3D "?" made of glass with a gold rim. On the right, a **shadcn Accordion** animated with Framer Motion (height spring; the "+" icon rotates into "×"). The first item is open by default.
**SEO:** add `FAQPage` JSON-LD schema with these exact Q&As.

---

### §9 CLOSING CTA

**Content**
> **Closing quote:** "An equation has no meaning until a young mind discovers the truth behind it."
> — In the Spirit of Srinivasa Ramanujan
>
> **Sub-text:** Give your pupil a student-centric learning space where curiosity leads every session—backed by personalized mentorship and hands-on Learn By Doing simulations.
>
> **Primary button:** Start Your Free Exploration Session Today

**Design:** a full-width rounded panel with the navy → royal → cyan gradient (one of the few dark-ish blocks on a white site, so it stands out).
- Faint animated **mathematical line art** (curves and series patterns) drifts in the background, a nod to Ramanujan, as an SVG or a shader in R3F.
- The quote is set in large italic Fraunces and revealed line by line (GSAP SplitText).
- The gold star returns (the end of the journey started in the hero).
- Button: white with navy text, and a gold sparkle on hover.

### Global: Footer
> AmpyLearn is a brand owned and operated by Learns Excellence Education Private Limited.
> © 2026 AmpyLearn. All rights reserved.
> [Privacy Policy] | [Terms & Conditions] | [Cancellation & Refund Policy] | [Contact Us]

Plus: the logo, "An Initiative by Learns Excellence Education Private Limited", quick links (same as the nav), and ⚠ contact details and social icons once provided. Background: `--ampy-navy-950` with a subtle grid. The year can update automatically.

### Global: Floating elements
- **Sticky mobile CTA bar** (bottom): "Start Your Free Exploration Session". It appears after the hero leaves the screen.
- ⚠ An optional WhatsApp floating button (needs the number).

---

## 5. ACADEMIC TEAM PAGE (`/academic-team`), all content from the .docx

> Page/document title: **Meet the AmpyLearn Academic Team**

### T1. Page hero
> **H1:** The Brilliant Minds Shaping AmpyLearn Excellence
> **Sub-heading:** Why AmpyLearn Cares for Your Child's Excellence!
>
> Choosing an Educator means trusting someone with your child's confidence, not only their marks. So we built a team that has done both: excelled at the highest academic level and spent years helping children learn, one at a time.
>
> The AmpyLearn Academic Team brings together young Educators (Ed.) from some of India's most respected institutions: IIT (BHU) Varanasi, Miranda House and the University of Delhi, Banaras Hindu University, and leading state universities. They sat the same exams your child is preparing for, not long ago, and they came out at the top.

**Design:** a white hero with a 3D **constellation**. Glowing nodes (one per institution named) link into a constellation shape, and the gold star sits at its centre. Institution names appear as elegant text pills: IIT (BHU) Varanasi · Miranda House & University of Delhi · Banaras Hindu University · Leading state universities. Names in text only. **No university logos** unless you have permission to use them.

### T2. Achievements
> **Heading:** 🏆 The Proven Excellence Behind AmpyLearn
>
> 1. 🏅 **National Topper & Gold Medalist in Physics (Indian Association of Physics Teachers)** → Your child learns Physics from someone ranked among the best in the country.
> 2. 🥇 **All India Rank 1 in CUET PG** → Learning from a national No. 1 shows your child what's possible.
> 3. 📈 **Top-300 All India Ranks in IIT JAM Physics, one of India's toughest science entrance exams** → Your child learns from mentors who have cracked high-pressure exams, and can teach them how.
> 4. 🔬 **CSIR NET–JRF qualified, with All India Ranks in the top 130** → This is India's national benchmark for researchers. Your child learns concepts at their deepest level, not just the textbook surface.
> 5. 🎯 **99+ percentile in JEE Main Physics and JEST qualified** → For JEE and NEET aspirants: guidance from those who've already done it.
> 6. 👩‍🏫 **M.Sc. Gold Medalist in Mathematics, with CTET and B.Ed. qualified teachers trained in child development** → They understand how your child thinks and learns, not just the subject.
> 7. 📖 **Research published in an international Springer journal** → Curiosity is built into how we teach, and it rubs off on your child.
> 8. ⭐ **CGPAs up to 9.88 and board results of 96–98.8%** → They know the study habits that earn top marks, and they'll pass those on.
> 9. 🩺 **Educators with a medical background (Ayurvedic Medicine & Surgery)** → Biology and Chemistry come alive through real-world, health-based examples.
> 10. 🏆 **"Best Math Mentor" award for student success** → We're recognised not only for what our Educators achieved, but for what their learners achieved.
>
> **Closing line:** All that excellence, focused on one child: yours.

**Design:** a **bento grid of 10 "achievement medals"**.
- Each card: a custom icon (replacing the emoji), the **achievement** in bold navy on the front, and the **"→ what it means for your child"** line underneath (or revealed on hover/tap with a 3D card flip, Framer Motion `rotateY`).
- Featured larger cards: #1 (National Topper), #2 (AIR 1 CUET PG) and #4 (CSIR NET–JRF), with a gold medal accent.
- Numbers such as "1", "Top-300", "Top 130", "99+", "9.88" and "96–98.8%" **count up** when they scroll into view (only the numbers already in the text, no new stats).
- "All that excellence, focused on one child: yours." is a big centred line. All the cards converge into one glowing point (GSAP), the "one child" moment.

### T3. Experience
> **Heading:** Experience Your Child Can Rely On
> **Sub:** Every child deserves an approach designed around their unique potential, not a standardised script.
>
> Our Educators (Ed.) bring substantial experience in live virtual instruction and individualised academic mentorship. They have guided students through rigorous national and international examinations. Along the way, they have addressed every form of academic challenge: a student struggling with mathematical concepts, a high achiever whose performance has declined, an aspirant facing pressure before a competitive examination. They possess the expertise to restore clarity, confidence and consistent progress.
>
> ✅ **Curricula:** CBSE · ICSE · State Boards · US Curriculum · Cambridge AS & A Level
> ✅ **Examinations:** JEE Main · JEE Advanced · NEET · CUET
>
> This experience now goes entirely into your child's personalised, one-on-one AmpyLearn sessions, each designed around your child's way of thinking, their specific learning gaps and their academic goals, wherever in the world your family may be.
>
> **Undivided attention. Unhurried learning. Uncompromising excellence, delivered to your child, wherever they are.**

**Design:**
- The three challenge examples (struggling with maths concepts / high achiever whose performance declined / aspirant under pressure) appear as 3 small illustrated chips.
- Curricula and Examinations show as **two infinite marquee rows** of pills, moving in opposite directions.
- A small **rotating 3D globe** (dotted, in brand cyan) illustrates "wherever in the world your family may be".
- The "Undivided… Unhurried… Uncompromising…" triad is revealed one word-group at a time, with the gradient sweeping across.

### T4. Why parents choose AmpyLearn
> **Heading:** Why parents choose AmpyLearn over every other option
>
> 1. **Educators who were learners recently.** Our team walked the Grade 6–12 path only a few years ago. They remember the confusion, the pressure and the "aha" moments, so your child feels understood rather than lectured.
> 2. **Experts in learning, not just subjects.** Our team includes CTET-certified, B.Ed.-trained educators and experienced curriculum designers. Being brilliant at Physics is not enough on its own: they know how to find the gap your child missed years ago and fix it at the root.
> 3. **Every board, every goal, one team.** Whether your child needs calm board-exam preparation, strong foundations in Grade 6, or a serious push for JEE or NEET, someone on our team has already guided learners down that road.
> 5. **Parents and Educators, One Team.** You know your child best, and our Educators know how to help them learn. Through regular progress updates, parent–Educator meetings and honest feedback, we work as one team. You'll always know where your child stands and what comes next.
>
> ⚠ Item 4 is missing in the source (see §0, issue #1).

**Design:** a numbered list on a pinned scroll (GSAP). The number on the left stays sticky and changes as each point scrolls in on the right. A staircase line again links them.

### T5. Why learners stay curious
> **Heading:** 💡 Why Learners Stay Curious Here
>
> - **No judgment, ever.** It's just your child and their Educator (Ed.), so every "silly" question is welcome, and every question leads somewhere new.
> - **Learning by doing.** Learners explore Physics, Chemistry, Maths and Biology through interactive simulations: they change variables, test ideas and see the results live, instead of memorising.
> - **Educators they look up to.** It's inspiring to learn from someone who ranks among the nation's best, and who still takes time to ask, "How are you feeling about this chapter?"
> - **Smart methods, real understanding.** Learners pick up the problem-solving techniques top achievers use, built on solid concepts rather than blind formulas.
> - **Same Educator, every week.** Working with the same person builds trust, trust builds confidence, and confident learners stay curious.

**Design:** 5 glass cards in a soft horizontal carousel (drag with Framer Motion) on mobile and a 5-column/bento layout on desktop. Each card has a light bulb or spark icon that glows gold on hover.

### T6. Page CTA + footer
Reuse the closing CTA button **"Start Your Free Exploration Session"** (existing copy) and the global footer.

---

## 6. 3D & animation: performance and quality rules

1. **Lazy-load every `<Canvas>`** with `next/dynamic({ ssr:false })`, and only mount it when near the viewport (IntersectionObserver). Show a static fallback image meanwhile.
2. Keep **one main WebGL canvas** per page where possible. Small accents use SVG/CSS 3D instead of extra canvases.
3. `dpr={[1, 1.75]}`, `<AdaptiveDpr>` and `<PerformanceMonitor>` from drei. Lower particle counts on mobile.
4. Use `frameloop="demand"` when the scene is off-screen.
5. Models: build them in code (geometry) or keep GLB files **< 300 KB** with Draco/Meshopt compression and KTX2 textures.
6. `prefers-reduced-motion` → Lenis off, a static hero image, no scrubbing or pinning, simple fades only.
7. Low-end device check (`navigator.hardwareConcurrency <= 4` or a failed WebGL test) → static hero image.
8. Targets: **Lighthouse ≥ 90 on mobile Performance, 100 on Accessibility/SEO, LCP < 2.5s, CLS < 0.05**. The LCP element is the hero headline text, not the canvas.
9. Clean up GSAP with `useGSAP()` (`@gsap/react`) so animations don't leak between routes.

---

## 7. Accessibility, SEO & compliance

- Semantic HTML: one `<h1>` per page, ordered headings, `<section aria-labelledby>`.
- All 3D canvases have `aria-hidden="true"`, and the content never depends on the canvas.
- Visible keyboard focus rings (gold `#EEAB2B` outline), focus trapped inside the booking dialog, and `Esc` closes it.
- Form: labels, error messages linked with `aria-describedby`, and `inputmode="tel"` for the phone field.
- Colour contrast as defined in §1.1.
- **SEO:** a title and description per page, built only from existing copy. For example, Home description: "Live mentoring across core sciences and mathematics (PCMB) for Grades 6 to 12. Start Your Free Exploration Session." Plus Open Graph image (logo + hero line), `sitemap.xml`, `robots.txt`, JSON-LD (`EducationalOrganization` with the legal name "Learns Excellence Education Private Limited", and `FAQPage`).
- Cookie/consent banner only if analytics is added. Decline-by-default for non-essential cookies.
- Privacy Policy must cover form data (names, phone number, child details) ⚠ text needed. Children's data means extra care: collect only the listed fields.

---

## 8. Project structure

```
ampylearn/
├─ app/
│  ├─ layout.tsx               fonts, Lenis provider, header, footer, booking dialog
│  ├─ page.tsx                 Home (§1–§9)
│  ├─ academic-team/page.tsx
│  ├─ book/page.tsx
│  ├─ privacy-policy/ terms/ refund-policy/ contact/
│  └─ actions/book-session.ts  server action
├─ components/
│  ├─ ui/                      shadcn components
│  ├─ layout/                  Header, Footer, MobileCTA, Loader
│  ├─ sections/home/           Hero, Challenges, ParentsChoose, Educators, Steps, Programs, FAQ, ClosingCTA
│  ├─ sections/team/           TeamHero, Achievements, Experience, WhyParents, StayCurious
│  ├─ booking/                 BookingDialog, BookingForm, schema.ts
│  ├─ three/                   HeroScene, Staircase, GoldStar, Swoosh, PCMBSymbols, Constellation, Globe
│  └─ motion/                  Reveal, SplitHeadline, MagneticButton, TiltCard, CountUp, Marquee
├─ content/                    home.ts, team.ts, form.ts  ← ALL copy lives here, verbatim
├─ lib/                        lenis-gsap.ts, store.ts (scroll progress), utils.ts
├─ public/brand/               logo files, og-image
└─ styles/globals.css          design tokens (§1)
```
**Important:** put all copy in `content/*.ts`, never hard-coded inside components. That makes it easy to check against the source files and update later.

---

## 9. Build phases (suggested order)

| Phase | Work | Output |
|---|---|---|
| **0. Setup** (Day 1) | Next.js + TS + Tailwind v4 + shadcn init, fonts, tokens, Lenis+GSAP wiring, ESLint/Prettier | Empty site with theme |
| **1. Content layer** (Day 1) | Put every line of this plan's copy into `content/*.ts`, then proofread it against the PDF and doc | Single source of truth |
| **2. Static layout** (Days 2–4) | All Home sections + the Team page, responsive, no animation yet | Fully readable site |
| **3. Booking form** (Day 5) | Dialog + /book, validation, server action, success state | Working lead capture |
| **4. Motion pass** (Days 6–8) | Framer Motion reveals/hover, GSAP pinned sections, SplitText, staircase timelines | Animated site |
| **5. 3D pass** (Days 9–12) | Hero "Ascent" scene, Ed. orbit, Team constellation, globe, Ramanujan line art | 3D experience |
| **6. Polish** (Days 13–14) | Loader, micro-interactions, reduced-motion, mobile tuning | Premium feel |
| **7. QA & launch** (Days 15–16) | Lighthouse, accessibility audit, cross-browser/devices, SEO, analytics, legal pages | Live site |

---

## 10. Content coverage checklist (nothing missed)

**PDF**
- [x] Title line "AmpyLearn — Master Website Content Package" (internal doc title, not shown on the site) + "An Initiative by Learns Excellence Education Private Limited" → header/footer
- [x] §1 Hero: headline, sub-headline, CTA, micro-trust line
- [x] §2 Title, intro, 5 challenges × (what happens + solution)
- [x] §3 Title + 2 paragraphs
- [x] §4 Title, 2 paragraphs, 3 internal team entries
- [x] §5 Title + 3 steps
- [x] §6 All 7 form fields with options + submit label + popup/page behaviour
- [x] §7 Title, 3 grade bands, boards line
- [x] §8 Title + 5 FAQs
- [x] §9 Quote + attribution, sub-text, button, footer legal line, copyright, 4 footer links

**Academic Team doc**
- [x] H1 + sub-heading + 2 intro paragraphs (with the 4 institution groups)
- [x] "The Proven Excellence" heading + all 10 achievements with their "→" lines
- [x] "All that excellence, focused on one child: yours."
- [x] "Experience Your Child Can Rely On" + sub + paragraph + Curricula + Examinations + paragraph + closing triad
- [x] "Why parents choose…" items 1, 2, 3, 5 (4 missing ⚠)
- [x] "Why Learners Stay Curious Here" 5 points
- [x] Logos (wordmark + emblem), saved in `brand-assets/`

---

## 11. What I need from you before/while building
1. Item 4 of "Why parents choose" (or confirm there isn't one).
2. A **transparent PNG or SVG** of both logos.
3. Where form leads should go (email / Google Sheet / CRM / WhatsApp).
4. Contact details (email, phone/WhatsApp, address) and social links.
5. Text for Privacy Policy, Terms & Conditions, Cancellation & Refund Policy.
6. The form success message wording.
7. "Personalized" vs "Personalised": one spelling, or keep both as written.
8. Domain name and analytics IDs (if any).
