# PROMPT 03: Content Layer (All Home Page Copy, Verbatim)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer** continuing the AmpyLearn project. Read `CLAUDE.md` first.

Goal: create the **single source of truth for all Home page copy** as typed TypeScript data in `/content`. Components will import from here and **never hard-code text**.

## STRICT RULES
- Copy the text below **character for character**. Don't fix, shorten, rephrase, re-capitalise or "improve" anything.
- Use real typographic characters: em dash `—`, en dash `–` (in "Grades 6 – 8"), curly quotes are optional but must be consistent (use straight `"` in TS strings, escaped).
- Keep the client's spelling exactly ("Personalized" in some places, "Personalised" in others, exactly as given).
- Add nothing that isn't here.

## 1. `content/types.ts`
Define types: `HeroContent`, `Challenge { id, number, title, whatHappens, solutionTitle, solutionBody }`, `TeamEntry`, `Step`, `FormField` / `SelectOption`, `ProgramBand { id, grades, tagline, body, gradeOptions }`, `Faq { id, question, answer }`, `ClosingContent`, `SiteContent`, `NavItem`.

## 2. `content/site.ts`
```ts
export const site = {
  brand: "AmpyLearn",
  initiativeLine: "An Initiative by Learns Excellence Education Private Limited",
  legalName: "Learns Excellence Education Private Limited",
  footerLegal: "AmpyLearn is a brand owned and operated by Learns Excellence Education Private Limited.",
  copyright: "© {year} AmpyLearn. All rights reserved.", // {year} replaced at render; source says 2026
  footerLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Cancellation & Refund Policy", href: "/refund-policy" },
    { label: "Contact Us", href: "/contact" },
  ],
  primaryCta: "Start Your Free Exploration Session",
  // ⚠ NEEDS CLIENT INPUT, leave as null and render nothing when null:
  contact: { email: null, phone: null, whatsapp: null, address: null },
  social: [],
};
```
## 3. `content/navigation.ts` (UI labels only, each points at an existing section)
```
Our Approach → /#approach      (Section 2)
Educators    → /#educators     (Section 4)
How It Works → /#how-it-works  (Section 5)
Programs     → /#programs      (Section 7)
FAQs         → /#faqs          (Section 8)
CTA button   → opens booking: "Start Your Free Exploration Session"
```
(An "Academic Team" link will be added later when that page exists. Leave a commented-out entry.)

## 4. `content/home.ts`: COPY EXACTLY

### hero
- headline: `When a child feels understood, curiosity leads, and learning becomes discovery.`
- headlineHighlights: `["curiosity", "discovery."]` (styling only)
- subheadline: `Every child thinks and absorbs ideas differently. At AmpyLearn, our Educators (Ed.) are fiercely student-centric—focusing entirely on how your pupil learns rather than what the teacher is presenting. Through live mentoring across core sciences and mathematics (PCMB) for Grades 6 to 12, we deliver what your child genuinely needs to bridge hidden gaps, spark curiosity, and make learning effortless.`
- cta: `Start Your Free Exploration Session`
- trustLine: `No obligation. Discover how your child's mind learns best.`

### challenges (anchor id `approach`)
- title: `Why Good Students Struggle—And How We Make Their Learning Effortless`
- intro: `Most children don't struggle because subjects are too hard; they struggle because standard classrooms and online tuitions are built around the teacher, not the pupil. We designed AmpyLearn by tackling the top hurdles pupils face head-on:`
- labels (from source): `whatHappensLabel: "What Happens to Your Pupil"`, `solutionLabel: "The AmpyLearn Solution"`
- items:
  1. title `Challenge 1: Teacher-Centric Lectures That Put Minds to Sleep`
     whatHappens `In traditional classrooms and batch tuitions, the entire focus is on the teacher finishing their slides or script. The pupil is treated as a passive spectator, causing attention to drift.`
     solutionTitle `Radically Student-Centric Learning.`
     solutionBody `Our Educators (Ed.) invert the traditional model. Every session revolves around the pupil's active participation, mindset, and voice—turning passive listeners into curious, engaged thinkers.`
  2. title `Challenge 2: Giving Them What They "Want" vs. What They Actually "Need"`
     whatHappens `Often, a child (or parent) asks for help with a difficult current-chapter homework problem, while ignoring the rotting foundational gap from two years ago that caused it in the first place.`
     solutionTitle `Personalized Over Customized.`
     solutionBody `Customized learning just gives you what you ask for. Personalized learning gives you what you actually need. Our Educators look beneath surface-level requests, diagnosing root-cause learning gaps and delivering the precise structural support required for true mastery.`
  3. title `Challenge 3: Fear of Asking Questions in Front of Peers`
     whatHappens `Most pupils hold back their real doubts because they worry classmates will judge them, turning unasked questions into exam anxiety.`
     solutionTitle `100% Private, Judgment-Free Mentorship.`
     solutionBody `With zero classmates in the room, your pupil enjoys complete psychological safety to pause, question, and explore ideas openly.`
  4. title `Challenge 4: Unspotted Learning Gaps from Earlier Grades`
     whatHappens `A child struggling in senior grades is almost always tripping over a small basic missed in earlier years, which batch tuitions never pause to fix.`
     solutionTitle `Diagnostic Gap-Mapping & Root-Cause Remediation.`
     solutionBody `We pinpoint the exact foundational roots your pupil missed and build a step-by-step roadmap to bridge them seamlessly alongside schoolwork.`
  5. title `Challenge 5: Abstract Theories & Rote Memorization Without Visualization`
     whatHappens `Under exam pressure, pupils cram formulas and diagrams blindly without ever visualizing how they work in reality—losing interest and forgetting concepts weeks later.`
     solutionTitle `Learn By Doing (LBD) Through Interactive Simulations.`
     solutionBody `Rather than forcing passive memorization, our Educators (Ed.) guide pupils through dedicated simulation platforms. Pupils manipulate variables, test hypotheses, and observe real-time outcomes—turning abstract theories into intuitive, hands-on discoveries.`
  Also store `number` (1–5) and a `shortTitle` **derived only by splitting off the "Challenge N: " prefix** (for example `Teacher-Centric Lectures That Put Minds to Sleep`), so the UI can show the number and the title separately.

### parentsChoose
- title: `Aligned With Your Pupil's Journey—Every Step of the Way`
- paragraphs:
  1. `When learning is strictly student-centric—focusing on what your child needs rather than just what they ask for, powered by hands-on Learn By Doing simulations—something incredible happens. Studying stops being a daily battle of wills at home.`
  2. `Instead of pushing your child to open a book, you watch them lean in, ask better questions, and take pride in solving tough problems on their own. That is why thoughtful parents conclude that AmpyLearn is the right long-term learning partner for their child.`
- emphasisSentence: `Studying stops being a daily battle of wills at home.` (styling only, already inside paragraph 1)

### educators (anchor id `educators`)
- title: `Young Minds from Premier Universities, United Under One Roof`
- paragraphs:
  1. `Behind every effortless learning experience is a mentor who prioritizes the learner above all else. AmpyLearn brings together a passionate collective of young academic minds from India's top universities under one roof—united by a single mission: to elevate your pupil's academic journey.`
  2. `Every mentor carries the title Ed. (Educator), signifying a dedicated guide whose focus is entirely on pupil learning rather than teacher lecturing. Because our Educators have walked the same academic path recently, they relate effortlessly to Grades 6 to 12 pupils, turning intimidating topics in Physics, Chemistry, Mathematics, and Biology (PCMB) into engaging, curiosity-sparking conversations.`
- subjects (labels already in the copy): `["Physics", "Chemistry", "Mathematics", "Biology"]`
- teamsHeading: `Supported by Our Specialized Internal Teams:`
- teams:
  - `Ampy Excellence Team` → `Ensures every Pupil and Educator (Ed.) maintains the highest standard of mentorship and student-centric focus.`
  - `Ampy Architect Team` → `Continuously designs interactive learning frameworks, diagnostic gap-remediation roadmaps, and Learn By Doing (LBD) simulation platforms.`
  - `Ampy Expansion Team & Ampy Talent Team` → `Dedicated to growing our community of exceptional mentors and reaching families who value true personalized education.`

### steps (anchor id `how-it-works`)
- title: `Experience the Difference in 3 Simple Steps`
- items:
  1. `Step 1: Start Your Free Exploration Session` → `Tell us your pupil's grade, board, and subjects. We'll schedule a relaxed, zero-pressure exploratory session at a time that fits your family's routine.`
  2. `Step 2: See the Student-Centric Connection & Receive Your Roadmap` → `Watch how your Educator focuses entirely on your child's needs rather than rushing through a script. Afterward, we walk you through the specific learning gaps we identified and our personalized plan to fix them.`
  3. `Step 3: Watch Fear Turn Into Curiosity Week by Week` → `With consistent weekly mentorship and interactive LBD modules focused on what your child truly needs, you'll see your pupil gain steady confidence and master core concepts effortlessly.`
  Store `number` and `shortTitle` (split off "Step N: ").

### programs (anchor id `programs`)
- title: `Personalised Mentorship for Grades 6 to 12`
- bands:
  - grades `Grades 6 – 8`, tagline `Igniting Curiosity & Strong Roots`, body `Eliminating subject fear early by building rock-solid foundations in Mathematics and Science through student-centric, interactive sessions.`, gradeOptions `["Grade 6","Grade 7","Grade 8"]`
  - grades `Grades 9 – 10`, tagline `Board Readiness Without Stress`, body `Closing lingering foundational gaps and following a calm, structured roadmap across core sciences and mathematics so board exams feel clear, logical, and manageable.`, gradeOptions `["Grade 9","Grade 10"]`
  - grades `Grades 11 – 12`, tagline `Deep Conceptual Mastery in PCMB`, body `Personalised high-stakes mentorship from top-university Educators. We cut through the complexity of Physics, Chemistry, Mathematics, and Biology using simulations and LBD frameworks tailored to your pupil's exact mindset.`, gradeOptions `["Grade 11","Grade 12"]`
- boardsLine: `Aligned with CBSE, ICSE, State Boards, and International Curricula.`
- boardsPills (split from the line above, no new items): `["CBSE","ICSE","State Boards","International Curricula"]`

### faqs (anchor id `faqs`)
- title: `Questions Parents Ask Before Getting Started`
- items:
  1. Q `What do you mean by "Personalized Learning over Customized Learning"?`
     A `Customization usually means giving a student exactly what they ask for (e.g., just helping with today's homework). Personalization means diagnosing what the student truly needs—uncovering hidden gaps from past grades and building the underlying foundation so they can solve tomorrow's problems independently.`
  2. Q `How does the "Learn By Doing" (LBD) simulation approach work?`
     A `Instead of memorizing flat formulas from a textbook, pupils use interactive simulation modules during sessions where they can actively test hypotheses, manipulate variables, and visualize scientific or mathematical concepts in real-time. This builds deep, intuitive understanding rather than short-term rote memory.`
  3. Q `Which subjects and grades do you specialize in?`
     A `We specialize in Grades 6 through 12 across all major boards, with primary academic depth anchored in Physics, Chemistry, Mathematics, and Biology (PCMB).`
  4. Q `Why do you call students "Pupils" and mentors "Educators" (Ed.)?`
     A `Words define responsibility. Calling our mentors Educators (Ed.) reflects their commitment to understanding how a child thinks and learns—not just lecturing. Calling learners Pupils honors the personal mentorship bond.`
  5. Q `Will my pupil have the same Educator consistently?`
     A `Yes. True student-centric mindset mapping and trust require continuity. Once paired, your pupil learns with the same dedicated Educator every week.`

### closing
- quote: `An equation has no meaning until a young mind discovers the truth behind it.`
- attribution: `— In the Spirit of Srinivasa Ramanujan`
- subtext: `Give your pupil a student-centric learning space where curiosity leads every session—backed by personalized mentorship and hands-on Learn By Doing simulations.`
- cta: `Start Your Free Exploration Session Today`

## 5. `content/booking.ts` (form copy, exact)
```
title: "Start Your Free Exploration Session"          // reuses CTA text
trustLine: "No obligation. Discover how your child's mind learns best."
fields:
  parentName:  label "Parent's Full Name"            type text     required
  phone:       label "WhatsApp / Mobile Number"      type tel      required   helper: none
  pupilName:   label "Pupil's Name"                  type text     required
  grade:       label "Current Grade Level"           type select   required   options: Grade 6, Grade 7, Grade 8, Grade 9, Grade 10, Grade 11, Grade 12
  board:       label "School Board"                  type select   required   options: CBSE, ICSE, State Board, International, Other
  subjects:    label "Primary Focus Area / Subject(s)" type multi  required(min 1) options: Physics, Chemistry, Mathematics, Biology, General Science
  challenge:   label "One Quick Question (Optional)" question: "What is the biggest challenge your pupil currently faces in their studies?"  type textarea optional
submit: "Request My Free Exploration Session"
// ⚠ NEEDS CLIENT APPROVAL, not in source:
successTitle: null
successMessage: null
```
Validation error messages are UI microcopy you may write, but keep them short and neutral, for example "Please enter the parent's full name."

## 6. Content integrity test
Create `content/__check__.ts` (or a simple node script `scripts/check-content.mjs`) that:
- counts challenges = 5, steps = 3, bands = 3, faqs = 5, teams = 3, grade options = 7, board options = 5, subject options = 5
- asserts that no string contains "Lorem", "TODO" or an empty value (except the ⚠ nulls)
Run it from `npm run check:content`.

## Acceptance checklist
- [ ] All files type-check, and `npm run check:content` passes.
- [ ] I can open `content/home.ts` and compare it side by side with the PDF: identical wording.
- [ ] No component contains hard-coded copy.
