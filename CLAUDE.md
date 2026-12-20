# AmpyLearn: project rules
## Content
- All visible copy lives in /content/*.ts and is VERBATIM from the client's "AmpyLearn Website content" PDF.
- Wording the client changed later is listed in scripts/lib/sources.mjs.
- Never invent, rewrite, shorten or "improve" copy. No new stats, testimonials, names, prices or claims.
- Only short UI labels (nav items, aria-labels, button icons) may be added.
## Brand
- White theme. Text = navy #032778 / royal #0363CB. Cyan #08D4D4, aqua #0BEBD8 and gold #EEAB2B are decorative only (never body text on white).
- Display font Fraunces, UI Plus Jakarta Sans, paragraphs (`<p>`) Times New Roman. A `<p>` used as a label or tagline sets `font-sans` or `font-display`.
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
## Global responsive rules
- Tap targets ≥ 44×44px on touch devices.
- Hover effects only inside @media (hover:hover) and (pointer:fine). Tablets and phones get tap/press states instead.
- Never use 100vh for full-height sections. Use 100svh / 100dvh.
- Respect safe areas: env(safe-area-inset-*) on the sticky header and bottom CTA bar.
- No horizontal overflow at any width from 320px up (overflow-x: clip on body as a safety net, but fix the real causes).
- Images use next/image with correct sizes for each breakpoint.
- Tablet landscape (1024–1279px, touch) must work with touch (no hover-only reveals).
