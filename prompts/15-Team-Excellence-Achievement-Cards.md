# PROMPT 15: Academic Team Page, "The Proven Excellence Behind AmpyLearn" (Achievement Cards: Layout & Design)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/team.ts → excellence`.

Goal: build the **layout and visual design** of the 10 achievements, the strongest proof on the site. Prompt 16 adds the motion (count-up, reveal, the closing "one child" moment). Build it static-first, so it's complete and readable without any animation.

## 1. Copy (from content)
- h2: "The Proven Excellence Behind AmpyLearn"
- 10 achievements, each = **claim** (segments, bold parts bold) + **benefit** (after the arrow)
- Closing line: "All that excellence, focused on one child: yours."

Rules:
- Render the claim with `RichSegments` so bold/normal parts match the document exactly. For example, item 1: **National Topper & Gold Medalist in Physics** (Indian Association of Physics Teachers); item 5: **99+ percentile in JEE Main Physics** and **JEST qualified**.
- Render the arrow "→" as a **decorative gold arrow icon** (`aria-hidden`) between claim and benefit, and add a visually hidden separator so screen readers read "claim. benefit" naturally.
- **No names, no photos, no university logos, no extra numbers.**

## 2. Icons (replacing the source emojis, decorative only)
The Word file uses emojis as bullets. On the site, show a **custom icon in a medal-style badge** instead (lucide-react icons, brand colours). Keep the emoji in data only.
| # | Source emoji | Icon |
|---|---|---|
| 1 | 🏅 | `Medal` |
| 2 | 🥇 | `Trophy` (icon only; the "1" is already in the text) |
| 3 | 📈 | `TrendingUp` |
| 4 | 🔬 | `Microscope` |
| 5 | 🎯 | `Target` |
| 6 | 👩‍🏫 | `GraduationCap` |
| 7 | 📖 | `BookOpenText` |
| 8 | ⭐ | `Star` |
| 9 | 🩺 | `Stethoscope` |
| 10 | 🏆 | `Award` |
| h2 | 🏆 | a small gold `StarBurst` before the h2 (decorative) |

Badge design: a 56px circle with a 2px gradient ring (royal → cyan), white fill and a navy icon. The 3 featured cards (§3) get a **gold ring** (`#EEAB2B → #E08000`) instead.

## 3. Card design
Each achievement is an `<article>` card:
- `.glass`-style white card, 24px radius, 1px `border-soft`, `--shadow-soft`, 24px padding (mobile) / 28–32px (laptop+).
- Top: the icon badge.
- **Claim** (the main line): Fraunces, 19–22px, navy, with the bold segments semibold and normal segments regular in muted navy.
- A thin `hairline-gradient` divider.
- **Benefit** (the "what it means for your child" line): Plus Jakarta Sans 15.5–16.5px, muted ink, with the gold arrow icon before it.
- **Featured cards** (larger, gold accents): #1 National Topper & Gold Medalist in Physics, #2 All India Rank 1 in CUET PG, #4 CSIR NET–JRF. They are featured by size and accent only, not by any added label.

**The benefit line is always visible.** Don't hide it behind hover or flip on any device. (A flip-only reveal would hide proof from touch users and screen readers; Prompt 16 adds motion that never hides content.)

## 4. Grid per device (bento)
| Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|
| 1 column in document order (1→10); featured cards get the gold ring only | 2 columns: card 1 spans 2 cols (row 1), cards 2 + 3 (row 2), card 4 spans 2 cols (row 3), then cards 5–10 in pairs, so there are no holes | 3-column bento: card 1 spans 2 cols, card 2 is 1 col (row 1); card 3 + card 4 (card 4 spans 2 cols) (row 2); cards 5–10 fill 3 + 3 | 4-column bento: row 1 = card 1 (2 cols) + card 2 + card 3; row 2 = card 4 (2 cols) + card 5 + card 6; row 3 = cards 7, 8, 9, 10 |

- **Reading order must equal document order (1 → 10)** in the DOM and visually (left-to-right, top-to-bottom). Don't use CSS `order` tricks that change it.
- Use CSS grid with `grid-auto-flow: row` (not `dense`, which reorders). Equal row heights within a row; cards stretch.
- Section padding: `section-y`. Background: `surface`.
- The h2 is centred on mobile/tablet and left on laptop+, with the gold StarBurst before it.

## 5. Closing line block
"All that excellence, focused on one child: yours." sits under the grid as a large centred statement:
- Fraunces, 26px mobile / 34px tablet / 44px laptop / 52px desktop, navy, with the word **"yours."** in the brand gradient.
- A small gold `StarBurst` above it, and generous space around it (it's a moment, not a footnote).
- Rendered as a `<p>` (not a heading).

## 6. Accessibility
- The section uses `aria-labelledby` pointing to the h2. Each card is an `<article>` with an accessible name from its claim text.
- Contrast: all text ≥ 4.5:1 on its background. The gold is used only on rings/icons, never on text.
- Icons are `aria-hidden`.

## Acceptance checklist
- [ ] All 10 achievements appear in document order with the exact bold/normal split and the exact benefit text.
- [ ] 360px: single column, comfortable reading, no overflow; the badges and the arrow align with the first line of text.
- [ ] 768/820px: 2 columns with balanced heights; cards 1 and 4 span the width, with no holes.
- [ ] 1024/1280px: the 3-col bento has no gaps or holes; 1440/1920px: the 4-col bento has no holes.
- [ ] Nothing depends on hover. Benefits are always visible.
- [ ] The closing line is a clear, beautiful standalone moment.
