# PROMPT 01: Project Setup, Design System & Rules File

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer**. We are building the marketing website for **AmpyLearn**, an online, live, one-on-one mentoring brand for Grades 6–12 in Physics, Chemistry, Mathematics and Biology (PCMB). It is owned by **Learns Excellence Education Private Limited**. The site must look premium, professional and modern, with a **white theme** built on the logo's colours, and use 3D (Three.js), GSAP, Lenis, shadcn/ui and Framer Motion.

This first task is **only the project foundation**. Don't build any page sections yet.

## 1. Create the project
- Run `npx create-next-app@latest ampylearn` with: **TypeScript, ESLint, Tailwind CSS, App Router, `src/` directory = NO, import alias `@/*`, Turbopack = yes**.
- Use the latest stable Next.js (16.x) with React 19.
- Package manager: npm.

## 2. Install dependencies
```
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing
npm i gsap @gsap/react lenis motion
npm i zustand react-hook-form zod @hookform/resolvers libphonenumber-js
npm i lucide-react clsx tailwind-merge class-variance-authority
npm i -D @types/three prettier prettier-plugin-tailwindcss
```
Notes:
- **Framer Motion** is now the `motion` package. Always import from `"motion/react"`.
- **GSAP** (including ScrollTrigger and SplitText) is free. Register plugins once in a client module.
- **Lenis** React bindings come from `"lenis/react"`.
- **R3F v9** is the version that supports React 19.

## 3. shadcn/ui
- Run `npx shadcn@latest init` (style: new-york, base colour: neutral, CSS variables: yes).
- Add: `button dialog sheet form input textarea select checkbox label accordion sonner badge separator tooltip`.
- Map shadcn's CSS variables to our brand tokens (section 5), so `--primary` = Ampy Royal, `--ring` = Ampy Gold, `--background` = white, `--foreground` = Ampy Navy, `--radius` = 1.25rem.

## 4. Fonts (next/font/google, self-hosted)
- **Fraunces** (variable, axes: `opsz`, `SOFT`; weights 400–800, plus italic) → CSS variable `--font-display`, used for headings and quotes.
- **Plus Jakarta Sans** (400, 500, 600, 700, 800) → `--font-sans`, used for body text and UI.
- Use `display: "swap"`. Apply both variables on `<html>`.

## 5. Brand design tokens: `app/globals.css` (Tailwind v4 `@theme`)
These colours were sampled from the actual AmpyLearn logo. Use these exact values:

| Token | Hex | Source in logo | Usage rule |
|---|---|---|---|
| `--color-ampy-navy-950` | `#001050` | darkest "Ampy" shadow | footer bg, deepest text |
| `--color-ampy-navy` | `#032778` | "Ampy" letters, grad cap | **headings + body text** |
| `--color-ampy-royal` | `#0363CB` | climber figure, staircase | **primary buttons, links** |
| `--color-ampy-sky` | `#0090F0` | emblem mid-blue | icons, hover, gradients |
| `--color-ampy-cyan` | `#08D4D4` | "Learn" letters, swoosh | gradients/glows only, **never text on white** |
| `--color-ampy-aqua` | `#0BEBD8` | brightest highlight | particles, shimmer, never text |
| `--color-ampy-gold` | `#EEAB2B` | star + tassel | accent only: sparkles, badges, **focus ring** |
| `--color-ampy-gold-deep` | `#E08000` | tassel shadow | gold gradients |
| `--color-surface` | `#F4F8FF` | — | alternate section bg, cards |
| `--color-border-soft` | `#E2EBF8` | — | borders, dividers |
| `--color-muted-ink` | `#4A5A7A` | — | secondary text |

Also define:
- `--gradient-brand: linear-gradient(90deg,#032778 0%,#0363CB 35%,#08D4D4 75%,#0BEBD8 100%)` (follows the wordmark from left to right)
- `--gradient-brand-deep: linear-gradient(135deg,#001050 0%,#032778 40%,#0363CB 100%)`
- `--shadow-soft: 0 20px 60px -20px rgb(3 39 120 / 0.18)`
- `--shadow-lift: 0 30px 80px -24px rgb(3 99 203 / 0.28)`
- Utility classes: `.text-gradient-brand` (background-clip text), `.glass` (white/70 + `backdrop-blur-xl` + 1px `--color-border-soft` border), `.hairline-gradient` (1px gradient divider).
- `::selection` = cyan at 30% with navy text. Body bg = white, colour = navy.

## 6. Responsive system: ALL 4 DEVICE CLASSES ARE EQUAL PRIORITY
Define these breakpoints in `@theme` (Tailwind v4) and use them everywhere instead of `sm/md/lg/xl`:
```
--breakpoint-tablet: 48rem;   /* 768px  → Tablet (portrait iPad, Android tabs)  */
--breakpoint-laptop: 64rem;   /* 1024px → Laptop / tablet landscape            */
--breakpoint-desktop: 90rem;  /* 1440px → Large desktop                         */
```
- **Mobile** = default (no prefix), 360–767px. Design for it properly, not as a leftover.
- **Tablet** = `tablet:` 768–1023px.
- **Laptop** = `laptop:` 1024–1439px.
- **Desktop** = `desktop:` 1440px+.

Container: `.container-ampy` = `mx-auto w-full px-5 tablet:px-8 laptop:px-12 desktop:px-16 max-w-[1320px] desktop:max-w-[1440px]`.

Fluid type scale (CSS variables using `clamp()`, min at 360px, max at 1440px):
- `--text-display`: clamp(2.5rem, 1.6rem + 4vw, 4.75rem) (hero H1)
- `--text-h2`: clamp(2rem, 1.45rem + 2.4vw, 3.5rem)
- `--text-h3`: clamp(1.375rem, 1.2rem + 0.8vw, 1.875rem)
- `--text-lead`: clamp(1.0625rem, 1rem + 0.35vw, 1.3125rem)
- body 16px on mobile, 17px laptop+. Line-height 1.6 for body, 1.1 for display.

Section rhythm: `--section-y`: clamp(4.5rem, 3rem + 6vw, 9rem) (vertical padding of every section).

**Global responsive rules (put these in CLAUDE.md as well):**
1. Tap targets ≥ 44×44px on touch devices.
2. Hover effects only inside `@media (hover:hover) and (pointer:fine)`. Tablets and phones get tap/press states instead.
3. Never use `100vh` for full-height sections. Use `100svh` / `100dvh`.
4. Respect safe areas: `env(safe-area-inset-*)` on the sticky header and bottom CTA bar.
5. No horizontal overflow at any width from 320px up (`overflow-x: clip` on body as a safety net, but fix the real causes).
6. Images use `next/image` with correct `sizes` for each breakpoint.
7. Tablet landscape (1024–1279px, touch) must work with **touch** (no hover-only reveals).

## 7. Brand assets
- Create `public/brand/` and copy in the two logo files I provide: `ampylearn-logo-wordmark.jpg` (horizontal wordmark) and `ampylearn-logo-emblem.png` (the "AL" emblem with the climber, staircase, swoosh, gold star and graduation cap).
- Create `components/brand/Logo.tsx` with variants `wordmark | emblem`, using `next/image` and `priority` in the header. The wordmark JPG has a white background, so for now render it only on white surfaces. Leave a `// TODO: replace with transparent SVG/PNG when provided` comment.
- Set the emblem as the favicon/app icon (`app/icon.png`, `app/apple-icon.png`). Generate the sizes from the emblem.

## 8. Folder structure (create the empty folders/files with placeholder exports)
```
app/
  layout.tsx  page.tsx  globals.css  icon.png  apple-icon.png
  book/page.tsx                     (placeholder)
  actions/                          (empty for now)
components/
  ui/                               (shadcn)
  brand/Logo.tsx
  layout/                           (Header, Footer, MobileCTA, Loader later)
  sections/home/                    (sections later)
  booking/                          (later)
  three/                            (later)
  motion/                           (later)
content/                            (later: all copy lives here)
lib/  utils.ts (cn helper)  store.ts (later)
hooks/
public/brand/
```

## 9. Root layout (`app/layout.tsx`)
- `<html lang="en-IN">`, font variables, `antialiased`, white body.
- Metadata: `title: { default: "AmpyLearn", template: "%s | AmpyLearn" }`. Leave `description` empty for now (Prompt 10 sets it from the real copy).
- Viewport export: `themeColor: "#FFFFFF"`, `width=device-width, initial-scale=1, viewport-fit=cover`.

## 10. `CLAUDE.md` (project rules file at the repo root). Create it with these exact rules:
```
# AmpyLearn: project rules
## Content
- All visible copy lives in /content/*.ts and is VERBATIM from the client's "AmpyLearn Website content" PDF.
- Never invent, rewrite, shorten or "improve" copy. No new stats, testimonials, names, prices or claims.
- Only short UI labels (nav items, aria-labels, button icons) may be added.
## Brand
- White theme. Text = navy #032778 / royal #0363CB. Cyan #08D4D4, aqua #0BEBD8 and gold #EEAB2B are decorative only (never body text on white).
- Display font Fraunces, body Plus Jakarta Sans.
- Motifs from the logo: ascending staircase, swoosh arc, gold star, climbing figure, graduation cap.
## Responsive (equal priority)
- Breakpoints: mobile default (360–767), tablet: 768, laptop: 1024, desktop: 1440.
- Every component must be checked at 360, 390, 768, 820, 1024, 1280, 1440, 1920px.
- Hover only under (hover:hover); 44px tap targets; 100svh not 100vh; safe-area insets; no horizontal overflow.
## Animation ownership
- Lenis owns scroll. GSAP (+ScrollTrigger/SplitText) owns scroll-linked timelines. Framer Motion ("motion/react") owns component state (hover, open/close, in-view).
- Never animate the same element with both GSAP and Motion.
- Three.js via @react-three/fiber, lazy-loaded, aria-hidden, with a static fallback.
- prefers-reduced-motion: Lenis off, no pin/scrub, static 3D fallback, fades only.
## Code
- TypeScript strict, server components by default, "use client" only where needed.
- Clean up GSAP with useGSAP(); never leave ScrollTriggers alive between routes.
```

## 11. Tooling
- Prettier with `prettier-plugin-tailwindcss`. Scripts: `lint`, `format`, `typecheck` (`tsc --noEmit`).
- `tsconfig`: `"strict": true`.
- `next.config.ts`: `images.formats: ["image/avif","image/webp"]`, `transpilePackages: ["three"]`.

## 12. Temporary home page
`app/page.tsx` shows a **"Design System" preview**, which we will delete in Prompt 10:
- the colour swatches with hex values
- the type scale (display, h2, h3, lead, body) in both fonts
- shadcn Button variants (default = royal, secondary = surface, outline, ghost) plus a **brand gradient button**
- a `.glass` card and a `.text-gradient-brand` sample
- a live breakpoint badge in the corner showing `MOBILE / TABLET / LAPTOP / DESKTOP`

## Acceptance checklist
- [ ] `npm run dev`, `npm run build`, `npm run lint` and `npm run typecheck` all pass with zero errors.
- [ ] Preview page looks correct and has no horizontal scroll at 360, 768, 1024 and 1440px.
- [ ] The breakpoint badge switches correctly at 768, 1024 and 1440.
- [ ] Fonts load with no layout shift. Logo and favicon show.
- [ ] `CLAUDE.md` exists with the rules above.

When finished, give me a short summary of what you set up and any decisions you made.
