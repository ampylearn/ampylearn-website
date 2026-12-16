# PROMPT 11: Academic Team Page, Content Layer (Verbatim from the Word Document)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer** continuing the AmpyLearn project. Read `CLAUDE.md` first and follow it.

The Home page is finished. We now build the second main page, **"Meet the AmpyLearn Academic Team"** (`/academic-team`). Its only source is the client's Word document *Meet the AmpyLearn Academic Team.docx*. This prompt creates **only the content file** for that page. Prompts 12–20 build the page from it.

## STRICT RULES
- Copy the text below **character for character**: same words, punctuation, capitalisation and spelling (British "recognised", "personalised", "standardised", "individualised", "memorising" must stay).
- Don't add, remove, shorten or reword anything. No new stats, names, photos, testimonials or claims.
- Use real characters: en dash `–` (in "96–98.8%", "Grade 6–12", "NET–JRF", "parent–Educator"), arrow `→`, middle dot `·`, apostrophe `'`.
- The document uses **bold** on certain phrases. Keep that information as data (segments with `strong: true`), because the design uses it.
- The document uses emojis as bullets. Store each emoji exactly (field `emoji`), so we keep a record of the source, but the UI will show custom icons instead (Prompt 15). The emoji is decoration, not text.

## 1. Types: add to `content/types.ts`
```ts
export type Segment = { text: string; strong?: boolean };
export type Achievement = {
  id: string;
  emoji: string;            // source bullet, not rendered as text
  claim: Segment[];         // the part before "→" (bold/normal segments in source order)
  benefit: string;          // the part after "→"
  countUp?: string[];       // numeric strings inside `claim` that may count up (Prompt 16)
};
export type TeamPoint = { id: string; lead: string; body: Segment[] };
export type ParentReason = { id: string; sourceNumber: number; title: string; body: string };
```

## 2. `content/team.ts`: COPY EXACTLY

### page
- `title`: `Meet the AmpyLearn Academic Team` (the document's file title, used for the page's `<title>` and the nav label)
- `navLabel`: `Academic Team` (UI label)
- `homeLinkLabel`: `Meet the AmpyLearn Academic Team →` (link label used on the Home page Educators section)

### hero (document heading 1 + heading 3 + 2 paragraphs)
- `h1`: `The Brilliant Minds Shaping AmpyLearn Excellence`
- `subheading`: `Why AmpyLearn Cares for Your Child's Excellence!`
- `paragraphs`:
  1. `[{ text: "Choosing an Educator means trusting someone with your child's confidence, not only their marks. So we built a team that has done both: excelled at the highest academic level and spent years helping children learn, one at a time." }]`
  2. ```
     [
       { text: "The AmpyLearn Academic Team brings together young Educators (Ed.) from some of India's most respected institutions: " },
       { text: "IIT (BHU) Varanasi, Miranda House and the University of Delhi, Banaras Hindu University", strong: true },
       { text: ", and leading state universities. They sat the same exams your child is preparing for, not long ago, and they came out at the top." }
     ]
     ```
- `institutions` (split from paragraph 2, same words, for the decorative visual in Prompt 14): `["IIT (BHU) Varanasi", "Miranda House and the University of Delhi", "Banaras Hindu University", "leading state universities"]`

### excellence (document heading 3 + 10 list items + closing line)
- `heading`: `The Proven Excellence Behind AmpyLearn` (the 🏆 emoji before it is stored as `headingEmoji: "🏆"`)
- `items`:
  1. emoji `🏅` · claim `[{text:"National Topper & Gold Medalist in Physics", strong:true}, {text:" (Indian Association of Physics Teachers)"}]` · benefit `Your child learns Physics from someone ranked among the best in the country.`
  2. emoji `🥇` · claim `[{text:"All India Rank 1 in CUET PG", strong:true}]` · benefit `Learning from a national No. 1 shows your child what's possible.` · countUp `["1"]`
  3. emoji `📈` · claim `[{text:"Top-300 All India Ranks in IIT JAM Physics", strong:true}, {text:", one of India's toughest science entrance exams"}]` · benefit `Your child learns from mentors who have cracked high-pressure exams, and can teach them how.` · countUp `["300"]`
  4. emoji `🔬` · claim `[{text:"CSIR NET–JRF qualified, with All India Ranks in the top 130", strong:true}]` · benefit `This is India's national benchmark for researchers. Your child learns concepts at their deepest level, not just the textbook surface.` · countUp `["130"]`
  5. emoji `🎯` · claim `[{text:"99+ percentile in JEE Main Physics", strong:true}, {text:" and "}, {text:"JEST qualified", strong:true}]` · benefit `For JEE and NEET aspirants: guidance from those who've already done it.` · countUp `["99"]`
  6. emoji `👩‍🏫` · claim `[{text:"M.Sc. Gold Medalist in Mathematics, with CTET and B.Ed. qualified teachers trained in child development", strong:true}]` · benefit `They understand how your child thinks and learns, not just the subject.`
  7. emoji `📖` · claim `[{text:"Research published in an international Springer journal", strong:true}]` · benefit `Curiosity is built into how we teach, and it rubs off on your child.`
  8. emoji `⭐` · claim `[{text:"CGPAs up to 9.88 and board results of 96–98.8%", strong:true}]` · benefit `They know the study habits that earn top marks, and they'll pass those on.` · countUp `["9.88", "96", "98.8"]`
  9. emoji `🩺` · claim `[{text:"Educators with a medical background", strong:true}, {text:" (Ayurvedic Medicine & Surgery)"}]` · benefit `Biology and Chemistry come alive through real-world, health-based examples.`
  10. emoji `🏆` · claim `[{text:"\"Best Math Mentor\" award for student success", strong:true}]` · benefit `We're recognised not only for what our Educators achieved, but for what their learners achieved.`
- `closingLine`: `All that excellence, focused on one child: yours.`

> Note: in the document, the "→" sits directly after the claim with no space (for example `...Physics Teachers)→ Your child...`). Store claim and benefit separately; the UI renders the arrow (Prompt 15).

### experience (document heading 3 + bold lead + paragraphs + lists + closing triad)
- `heading`: `Experience Your Child Can Rely On`
- `lead`: `Every child deserves an approach designed around their unique potential, not a standardised script.`
- `paragraph1`:
  ```
  [
    { text: "Our Educators (Ed.) bring substantial experience in live virtual instruction and individualised academic mentorship. They have guided students through rigorous national and international examinations. Along the way, they have addressed every form of academic challenge: a student struggling with mathematical concepts, a high achiever whose performance has declined, an aspirant facing pressure before a competitive examination. " },
    { text: "They possess the expertise to restore clarity, confidence and consistent progress.", strong: true }
  ]
  ```
- `challengeExamples` (exact phrases inside paragraph1, used only for inline highlighting, never shown twice): `["a student struggling with mathematical concepts", "a high achiever whose performance has declined", "an aspirant facing pressure before a competitive examination"]`
- `curricula`: `{ label: "Curricula:", items: ["CBSE", "ICSE", "State Boards", "US Curriculum", "Cambridge AS & A Level"] }` (source line: `✅ Curricula: CBSE · ICSE · State Boards · US Curriculum · Cambridge AS & A Level`)
- `examinations`: `{ label: "Examinations:", items: ["JEE Main", "JEE Advanced", "NEET", "CUET"] }` (source line: `✅ Examinations: JEE Main · JEE Advanced · NEET · CUET`)
- `paragraph2`:
  ```
  [
    { text: "This experience now goes entirely into " },
    { text: "your child's personalised, one-on-one AmpyLearn sessions", strong: true },
    { text: ", each designed around your child's way of thinking, their specific learning gaps and their academic goals, wherever in the world your family may be." }
  ]
  ```
- `closingTriad`: `Undivided attention. Unhurried learning. Uncompromising excellence, delivered to your child, wherever they are.`
- `closingTriadParts` (split on the full stops, same words, for staged animation): `["Undivided attention.", "Unhurried learning.", "Uncompromising excellence, delivered to your child, wherever they are."]`

### parentsChoose (document heading 2 + numbered points)
- `heading`: `Why parents choose AmpyLearn over every other option`
- `items` (the document numbers them **1, 2, 3, 5**; there is no point 4):
  1. sourceNumber `1` · title `Educators who were learners recently.` · body `Our team walked the Grade 6–12 path only a few years ago. They remember the confusion, the pressure and the "aha" moments, so your child feels understood rather than lectured.`
  2. sourceNumber `2` · title `Experts in learning, not just subjects.` · body `Our team includes CTET-certified, B.Ed.-trained educators and experienced curriculum designers. Being brilliant at Physics is not enough on its own: they know how to find the gap your child missed years ago and fix it at the root.`
  3. sourceNumber `3` · title `Every board, every goal, one team.` · body `Whether your child needs calm board-exam preparation, strong foundations in Grade 6, or a serious push for JEE or NEET, someone on our team has already guided learners down that road.`
  4. sourceNumber `5` · title `Parents and Educators, One Team.` · body `You know your child best, and our Educators know how to help them learn. Through regular progress updates, parent–Educator meetings and honest feedback, we work as one team. You'll always know where your child stands and what comes next.`
- Add this comment above the array: `// ⚠ CLIENT: the source skips point 4. If a 4th point is supplied, insert it here with sourceNumber 4.`
- Export `PARENTS_NUMBERING: "sequential" as const`. The UI shows display numbers 01–04 in order. The source numbers are kept in data only. (Change to `"source"` if the client wants 1, 2, 3, 5 shown.)

### curious (document heading 3 + 5 list items)
- `heading`: `Why Learners Stay Curious Here` (with `headingEmoji: "💡"`)
- `items` (`lead` = the first sentence, `body` = the rest, exactly):
  1. lead `No judgment, ever.` · body `It's just your child and their Educator (Ed.), so every "silly" question is welcome, and every question leads somewhere new.`
  2. lead `Learning by doing.` · body `Learners explore Physics, Chemistry, Maths and Biology through interactive simulations: they change variables, test ideas and see the results live, instead of memorising.`
  3. lead `Educators they look up to.` · body `It's inspiring to learn from someone who ranks among the nation's best, and who still takes time to ask, "How are you feeling about this chapter?"`
  4. lead `Smart methods, real understanding.` · body `Learners pick up the problem-solving techniques top achievers use, built on solid concepts rather than blind formulas.`
  5. lead `Same Educator, every week.` · body `Working with the same person builds trust, trust builds confidence, and confident learners stay curious.`

### cta (reuses existing Home page copy only; the Word document has no CTA of its own)
- `button`: import `site.primaryCta` → `Start Your Free Exploration Session`
- `trustLine`: import from `content/home.ts → hero.trustLine` → `No obligation. Discover how your child's mind learns best.`

## 3. Extend `scripts/check-content.ts`
Add checks for the team content:
- counts: institutions = 4, achievements = 10, curricula items = 5, examination items = 4, parent reasons = 4, curious items = 5, closingTriadParts = 3
- every `challengeExamples` phrase is found inside `paragraph1` text
- `closingTriadParts.join(" ") === closingTriad`
- every `countUp` string appears inside its achievement's claim text
- the joined text of `institutions` is consistent with the bold segment + "leading state universities" in paragraph 2
- no empty strings, no "Lorem"/"TODO"
- every achievement benefit ends with "." and no claim contains "→"

## 4. `scripts/check-team-source.mjs` (verifies against the Word file itself)
- Unzip `brand-source/Meet the AmpyLearn Academic Team.docx` (ask me to copy the .docx there if it's missing) and extract the plain text of `word/document.xml` (decode `&amp; &quot;` etc.).
- Normalise whitespace, then assert that **every string** in `content/team.ts` appears in the document text, and that **every non-empty paragraph** of the document is covered by the content (ignoring emojis, the "→" join and the "N." prefixes).
- Add `npm run check:team-source`.

## Acceptance checklist
- [ ] `npm run check:content`, `npm run check:team-source` and `npm run typecheck` all pass.
- [ ] Opening `content/team.ts` next to the Word document: identical wording, nothing missing, nothing added beyond the 3 UI labels in "page".
- [ ] No component has been created yet (that starts in Prompt 12).
