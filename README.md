# AmpyLearn website

The marketing website for AmpyLearn (AMPYLEARN EXCELLENCE PRIVATE LIMITED): live mentoring in Physics, Chemistry, Mathematics and Biology for Grades 6 to 12.

Built with Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript and Tailwind CSS 4. Motion uses GSAP, Lenis and Motion, and the 3D uses three.js through React Three Fiber.

- **Project rules:** `CLAUDE.md` (content is verbatim, brand, responsive, animation ownership).
- **For the client:** `docs/HANDOFF.md`.
- **Before going live:** `docs/LAUNCH-CHECKLIST.md`.

## Setup

Requires Node.js 22 or later and npm.

```sh
npm install
cp .env.example .env.local      # then fill in what you need (see below)
npm run dev                     # http://localhost:3000
```

For the tests, install Playwright's browser once: `npx playwright install chromium`. Alternatively, use the Chrome you already have: set `PW_CHANNEL=chrome` on every Playwright command.

## Scripts

| Script                      | What it does                                                                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`               | Development server with hot reload.                                                                                                                                                                                    |
| `npm run build`             | Production build. Warns if `NEXT_PUBLIC_SITE_URL` is missing.                                                                                                                                                          |
| `npm run build:strict`      | Production build that **stops** if anything needed for launch is missing (Vercel production builds are strict anyway).                                                                                                 |
| `npm run start`             | Serves the production build (after `build`).                                                                                                                                                                           |
| `npm run analyze`           | Turbopack's bundle analyzer: what each page's JavaScript is made of.                                                                                                                                                   |
| `npm run lint`              | ESLint.                                                                                                                                                                                                                |
| `npm run format`            | Prettier, on every file.                                                                                                                                                                                               |
| `npm run typecheck`         | TypeScript, no output files.                                                                                                                                                                                           |
| `npm run check:content`     | Checks `content/`: counts, no placeholders, legal pages, contact details, share images.                                                                                                                                |
| `npm run check:team-source` | Compares `content/team.ts` with the client's Word document, both ways.                                                                                                                                                 |
| `npm run audit:content`     | **The full content audit:** every page of the built site against both source documents, both ways, plus every number. Writes `audit-report.md`. Needs a build. Add `-- --self-test` to prove that it catches problems. |
| `npm run brand:prepare`     | Makes the transparent logo files in `public/brand/` from the client's originals in `brand-source/`.                                                                                                                    |
| `npm run brand:verify`      | Proves those logo files match the originals pixel for pixel.                                                                                                                                                           |
| `npm run hero:fallback`     | Converts the 3D hero's still image (a transparent PNG) to `public/hero/hero-fallback.webp`.                                                                                                                            |
| `npm run test:leads`        | Unit tests: booking validation and lead delivery.                                                                                                                                                                      |
| `npm run test:preloader`    | Unit tests: the preloader's geometry.                                                                                                                                                                                  |
| `npm run test:a11y`         | Playwright + axe on every page, 4 widths, with and without reduced motion (WCAG 2.2 AA). Needs a build.                                                                                                                |
| `npm run test:visual`       | Full-page screenshot comparison at 390, 820, 1280 and 1920 px. Needs a build. Accept an intended change with `-- --update-snapshots`.                                                                                  |

The Playwright suites start `next start -p 3111` themselves. To point them at a server that's already running, set `PW_BASE_URL`; for the content audit, set `AUDIT_URL`. The visual baselines are from Windows; on Linux CI, create that platform's own once.

## Environment variables

All are listed, with comments, in `.env.example`. Set them in `.env.local` locally, and in the Vercel project settings for production. They are needed **at build time** too.

| Variable                                               | Needed        | What for                                                                                                                                                       |
| ------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                 | Production    | The live address, such as `https://www.example.com`. Used by canonical links, share images, the sitemap and structured data. ⚠ Domain pending from the client. |
| `LEADS_DRIVER`                                         | Production    | Where booking requests go: `email`, `webhook`, `email,webhook`, or `console` (development only).                                                               |
| `RESEND_API_KEY`, `LEADS_TO_EMAIL`, `LEADS_FROM_EMAIL` | For `email`   | Sending through Resend.                                                                                                                                        |
| `LEADS_WEBHOOK_URL`, `LEADS_WEBHOOK_SECRET`            | For `webhook` | Signed JSON to another system.                                                                                                                                 |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`   | Recommended   | One shared spam counter for all server instances.                                                                                                              |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`               | Optional      | Cloudflare's invisible bot check on the form.                                                                                                                  |

Details of the lead settings: `docs/LEADS-SETUP.md`. Never commit `.env*` files other than `.env.example`.

## Folder map

```
app/                 Pages and routes (App Router)
  (home)/            Home page and its share image
  academic-team/     Academic Team page
  book/ contact/     Booking and contact pages
  privacy-policy/ terms/ refund-policy/   Legal pages (template: components/legal)
  legal-preview/     Development only: the legal template with sample text
  actions/           Server action: booking submission
  layout.tsx         Header, footer, metadata, preloader
  sitemap.ts robots.ts opengraph-image.tsx not-found.tsx error.tsx
components/
  sections/          Page sections (home/, team/, shared/)
  layout/            Header, footer, menu, sticky CTA, preloader, route changes
  booking/           Booking form, pop-up, phone field
  three/             3D scenes (lazy-loaded, with still-image fallbacks)
  motion/            Reveal, stagger, smooth scroll and other animation helpers
  legal/ contact/ status/ seo/ brand/ ui/
content/             ALL visible text (verbatim client copy + UI labels)
lib/                 Helpers: GSAP setup, leads, SEO, routes, security headers, store
hooks/               React hooks (breakpoints, reduced motion, in-view…)
public/brand/        Logos (served with a one-year cache: rename to change)
brand-source/        The client's original files: logos, content PDF, team .docx (used by the scripts)
brand-assets/        Logo copies referred to by the planning documents (not used by any script)
scripts/             Content checks, content audit, logo and image preparation
tests/               Playwright: a11y.spec.ts, visual.spec.ts (+ baselines)
docs/                Handoff, launch checklist, accessibility, leads, client requests
```

## Deployment

Vercel is recommended.

1. Import the repository into Vercel. The framework is detected as Next.js, and the build command is `npm run build`.
2. Add the environment variables above for **Production**. With `CI` set (as on Vercel), a build whose lead settings are incomplete stops on purpose.
3. Deploy. Preview deployments are never indexed (`robots.txt` disallows all, and `X-Robots-Tag: noindex`).
4. Connect the domain and wait for HTTPS. Then set `NEXT_PUBLIC_SITE_URL` and redeploy.
5. Work through `docs/LAUNCH-CHECKLIST.md`, including a real test booking.

Production responses carry security headers and a Content-Security-Policy (`lib/securityHeaders.ts`). If you add a third-party script or service, allow it there, then check the browser console for violations.

To roll back, promote the previous deployment in Vercel.

## Content rules, in short

- Visible copy comes only from `content/`, word for word from the client's documents. Don't rewrite, shorten or "fix" it, and that includes spellings.
- Only short UI labels may be added. `npm run audit:content` lists the allowed ones.
- After any text change: `check:content`, `check:team-source`, then `build` and `audit:content`.
