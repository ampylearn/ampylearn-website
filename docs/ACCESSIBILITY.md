# Accessibility (WCAG 2.2 AA)

## Automated: `npm run test:a11y`

Playwright and axe (`tests/a11y.spec.ts`). Each page is tested at four viewport sizes: 390×844, 820×1180, 1280×800 and 1920×1080. Every size runs twice: with reduced motion and without. The suite also covers:

- the booking dialog and the mobile menu open, then closed with Esc (focus returns to the button that opened them)
- the skip link
- the "Pause animations" switch

It runs against a production build:

```sh
npm run build
npm run test:a11y                    # starts `next start -p 3111` itself
PW_CHANNEL=chrome npm run test:a11y  # uses the installed Chrome instead
```

On a fresh machine or in CI, install the browser first with `npx playwright install --with-deps chromium`.

`/legal-preview` is development only (a 404 in production), so it is not in the suite. The error page uses the same `StatusPage` component as the 404 page, which is tested.

## Manual checks (axe cannot catch these)

Repeat these after any change to layout, motion or forms. The results are from the audit of 18 Dec 2026.

| Check                     | How                                               | Result                                                                                         |
| ------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Tab order                 | Tab through every page at 1280px                  | Logical: the skip link first, then the header, main and footer, with "Pause animations" last.  |
| Focus ring                | Every control                                     | One ring everywhere: gold, with a white gap and a navy edge (`globals.css`, "focus").          |
| Focus not hidden (2.4.11) | Tab through the pinned sections                   | Cards scroll into view. A Tab during a Lenis glide now cancels the glide.                      |
| Esc and focus return      | Dialog, menu, sheet                               | Covered by the test suite.                                                                     |
| Screen reader text        | Accessibility tree in Chrome                      | "(Ed.)", "99+" and "96–98.8%" read whole. Each claim and its benefit are separated by a pause. |
| Preloader                 | Live region                                       | Says "Loading AmpyLearn" once. The logos inside it are silent.                                 |
| Targets ≥ 44px            | Phone and tablet                                  | All pass.                                                                                      |
| Reflow (1.4.10)           | 320px wide, and 200% zoom                         | No sideways scrolling.                                                                         |
| Text size 200% (1.4.4)    | Root font size at 200% on a phone                 | No sideways scrolling. A word wider than the screen breaks instead.                            |
| Landscape phone (740×360) | Header and sticky CTA bar together                | 22% of the screen at most.                                                                     |
| Text contrast             | axe, then pixel sampling over gradients and glows | All ≥ 4.5:1 (≥ 3:1 for large text).                                                            |
| Non-text contrast         | Inputs, chips, steps, dots, focus ring            | All ≥ 3:1.                                                                                     |
| Motion                    | Reduced motion, and the "Pause animations" switch | Loops stop. The 3D scenes show their still images.                                             |
| Flashing                  | Twinkles and glows                                | None faster than 3 per second.                                                                 |

## Rules for new work

- **Text colours:** never cyan or aqua text on white. Gradient words use `text-gradient-text`, not `text-gradient-brand`.
- **Control borders:** a border people need to see uses `border-input`/`bg-control` (`#808ca2`). `border-soft` is for decoration only.
- **Endless animations:**
  - CSS: add the class to the "pause animations" rule in `globals.css`.
  - JavaScript: check `useLoopsPaused()`.
- **Focus styles:** don't add a component-level focus style; the global ring applies everywhere.
- **Sizes in rem:** a fixed width in rem grows with the text size. Add `max-w-full`.

## Known limits

- **Pause switch on touch screens:** it appears only when it receives keyboard focus. Screen-reader users on phones can reach it; sighted touch users can't. They have the system's reduce-motion setting instead.
- **Not tested with real assistive technology:** NVDA and VoiceOver haven't been tried. The screen-reader results above come from Chrome's accessibility tree.
