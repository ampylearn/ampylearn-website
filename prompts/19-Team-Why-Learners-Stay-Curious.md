# PROMPT 19: Academic Team Page, "Why Learners Stay Curious Here"

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Copy comes only from `content/team.ts → curious`.

Goal: build section 5, the last content section of the Team page. It turns from the **parents' view** to the **learner's experience**, so the tone is lighter and warmer.

## 1. Copy (exact)
- h2: "Why Learners Stay Curious Here" (the 💡 source emoji becomes a decorative glowing `Lightbulb` icon before the heading)
- 5 points, each = `lead` (first sentence, emphasised) + `body`:
  1. **No judgment, ever.** It's just your child and their Educator (Ed.), so every "silly" question is welcome, and every question leads somewhere new.
  2. **Learning by doing.** Learners explore Physics, Chemistry, Maths and Biology through interactive simulations: …
  3. **Educators they look up to.** It's inspiring to learn from someone who ranks among the nation's best, and who still takes time to ask, "How are you feeling about this chapter?"
  4. **Smart methods, real understanding.** …
  5. **Same Educator, every week.** …
- "(Ed.)" in point 1 → the inline Ed. badge.
- In point 3, the quoted question "How are you feeling about this chapter?" may be styled as a soft speech-bubble highlight **inline** (same text, same place; no duplication).

## 2. Card design
- 5 cards, `.glass` on white, 24px radius, `--shadow-soft`.
- Each card has a decorative icon in a 52px circle (aria-hidden). The icon softly **glows gold on hover/press**, the "spark of curiosity":
  1 `MessageCircleQuestion` · 2 `FlaskConical` · 3 `Star` · 4 `Lightbulb` · 5 `CalendarCheck`
- The lead is an h3 (Fraunces semibold, 21–24px, navy). The body is 16–17px, muted ink.
- A thin gradient bar at the top of each card (4px), each card a different point along the brand gradient (aqua → cyan → sky → royal → navy), echoing the logo's colour flow from card 1 to card 5.

## 3. Layout per device
| Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|
| **Swipeable carousel** (native CSS scroll-snap, each card 86% wide with a peek of the next), with 5 dot buttons below (`aria-label="Show point N"`, UI label). It is a normal horizontal scroll list underneath, so it also works with a keyboard and with reduced motion, and the scroll is never hijacked by JS | 2-column grid; card 5 spans both columns, centred at max 60% width | **Bento**: row 1 = cards 1, 2, 3 (3 cols); row 2 = cards 4, 5 each spanning 1.5 cols (use a 6-column grid: 2+2+2 / 3+3) | same as laptop, larger padding, max width 1320 |

Carousel requirements (mobile):
- `scroll-snap-type: x mandatory`, `scroll-padding` = the container padding, `overscroll-behavior-x: contain`.
- The cards are an `<ul>` with `<li>`, keyboard-focusable cards (`tabIndex=0` only if needed), and arrow keys move between cards.
- The dots reflect the current card (IntersectionObserver inside the scroller) and scroll to a card on tap (`scrollIntoView({inline:"start"})`).
- No Lenis interference: add `data-lenis-prevent` on the horizontal scroller.

## 4. Motion
- h2: SplitHeadline in view, the gradient on "Curious". The Lightbulb icon "switches on" (opacity + gold glow) when the h2 enters.
- Cards: Stagger (0.08s), rise 24px.
- Mouse: `<TiltCard>` ±5°, and the icon glow on hover. Touch: a press state + the icon glow on press.
- Reduced motion: static, no glow animation (the glow can be a static soft gold).

## Acceptance checklist
- [ ] All 5 points, exact text, in source order. The leads are h3s.
- [ ] 360/390: the carousel snaps cleanly, the dots work, the next card peeks, there's no vertical scroll lock, and swiping isn't hijacked by Lenis.
- [ ] 768/820: the 2-col grid, card 5 centred, balanced heights.
- [ ] 1024/1280/1440/1920: the bento is 3 + 2 with no holes, equal heights per row.
- [ ] No hover-only content, and every point is reachable by keyboard.
