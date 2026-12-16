# PROMPT 16: Academic Team Page, Excellence Motion (Count-Up, Reveal & the "One Child" Moment)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Motion Designer** continuing AmpyLearn. Read `CLAUDE.md`. Work on the section built in Prompt 15 (`Excellence.tsx`). **Don't change any copy or the card order.** This prompt adds motion only.

Golden rule: **motion never hides content.** Every card, claim and benefit is fully visible in the server HTML and with JS disabled. Animations only enhance the arrival.

## 1. Card entrance
- Use the existing `<Stagger>` / `<StaggerItem>` (Motion). Each card rises 24px (16px on mobile) and fades in, with a stagger of 0.07s, `viewport={{ once: true, amount: 0.2 }}`.
- The icon badge does a small spring "pop" (scale 0.8 → 1) 0.15s after its card.
- The gradient divider inside each card draws from 0 → 100% width (CSS transform `scaleX`, origin left) after the card arrives.
- The featured cards' gold rings get a single slow shimmer (a conic-gradient rotation, 1.6s, once).

## 2. Count-up numbers (only the numbers already in the text)
Use the existing `<CountUp>` component (it animates only the numeric parts and **must end on the exact original string**). Apply it inside the claim text, to the strings listed in each item's `countUp` field:
| Item | Text in claim | Animated part(s) | Final text (must match exactly) |
|---|---|---|---|
| 2 | All India Rank 1 in CUET PG | `1` (a quick tick 0 → 1 is enough) | "1" |
| 3 | Top-300 All India Ranks… | `300` | "Top-300" |
| 4 | …in the top 130 | `130` | "top 130" |
| 5 | 99+ percentile… | `99` (the "+" stays static) | "99+" |
| 8 | CGPAs up to 9.88 and board results of 96–98.8% | `9.88` (2 decimals), `96`, `98.8` (1 decimal) | "9.88", "96–98.8%" |

Rules:
- Split the segment text around the number and wrap only the number in `<CountUp>`. The surrounding characters (`Top-`, `+`, `–`, `%`) never change.
- **Accessibility:** the visible animating number is `aria-hidden`, and a visually hidden span holds the final value, so screen readers always read the true text. Also set `font-variant-numeric: tabular-nums` so the width doesn't jump.
- Duration: 1.2s ease-out, triggered once when the card is 40% in view.
- Reduced motion → no counting; show the final numbers.
- Make sure that SSR/no-JS output already shows the **final** numbers (count-up starts from 0 only after hydration, and only if the card isn't yet in view).

## 3. Section heading
- h2: the existing `<SplitHeadline trigger="inView">`, with the gradient on "Excellence".
- The gold StarBurst before the h2 twinkles once when it enters.

## 4. The "All that excellence, focused on one child: yours." moment
This line is the emotional payoff of the section. Make it feel like **all 10 achievements converge into one child**.

**Laptop & Desktop (≥1024, not reduced motion):** a GSAP ScrollTrigger scrub, **no pin**:
- As the closing line scrolls into the middle of the viewport, 10 small glowing dots (one per card, `aria-hidden`, absolutely positioned overlay) fly from the centre of each card's icon badge toward a single point just above the closing line, where the gold StarBurst sits.
- When they arrive, the StarBurst brightens (scale 1 → 1.2 → 1), and the closing line reveals word by word (SplitText words, opacity/translate), with "yours." getting the gradient last.
- The dots fade out on arrival. The cards themselves **don't move** (so the content stays stable).
- Compute the start/end positions with `getBoundingClientRect` on refresh (`invalidateOnRefresh: true`), and recalculate on resize.

**Tablet (768–1023):** a simpler version: on entering the view, the StarBurst pops, then the line reveals word by word (Motion, no scrub, no flying dots).

**Mobile (<768):** the StarBurst fades in, and the line fades up as one block (lighter and faster on small screens).

**Reduced motion:** a static line and a static star.

## 5. Hover & touch polish on cards
- **Mouse only** (`(hover:hover) and (pointer:fine)`): the existing `<TiltCard>` with ±4° tilt (subtle; these are text-heavy) and a soft glare. The icon badge rotates 8° and the ring brightens.
- **Touch:** a press state only (scale 0.98, 120ms). No tilt.
- No hover-only information anywhere.

## 6. Performance
- Animate only `transform` and `opacity` (and `background-position` for the shimmer).
- The flying dots are a single absolutely positioned layer with 10 `div`s, created only on laptop+.
- All GSAP inside `useGSAP` with `gsap.matchMedia()` (from `lib/gsapMedia.ts`), so it reverts cleanly when crossing breakpoints and on route change.

## Acceptance checklist
- [ ] With JS disabled: all 10 cards, all final numbers and the closing line are visible.
- [ ] Count-ups end on exactly "1", "Top-300", "top 130", "99+", "9.88" and "96–98.8%" (inspect the DOM text after the animation).
- [ ] 1280×800 / 1440×900: the converge effect lines up with the star at different scroll speeds and after a window resize.
- [ ] 768/820: the tablet version plays once, smoothly. 360/390: a light fade, no jank (4× CPU throttle test).
- [ ] Reduced motion: no counting, no flying dots, nothing animates except opacity fades.
- [ ] Navigating away and back leaves no orphan ScrollTriggers.
