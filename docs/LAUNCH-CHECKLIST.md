# Launch checklist

For whoever launches the site. Tick each line, and write down who confirmed it and when.

Status as of 18 Dec 2026: the site is built and every check passes. **Launch is blocked only by items the client still has to supply** (marked 🟡).

Legend: ✅ done · 🟡 waiting on the client · ⬜ to do at launch

## Must be done before launch (blocking)

| #   | Item                                                                                                                                        | Status                             | Notes                                                                                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `NEXT_PUBLIC_SITE_URL` set to the production domain, and the domain connected with HTTPS                                                    | 🟡 client: domain not yet given    | Production builds on Vercel stop if it is missing (`lib/siteUrl.ts`).                                                                                                                                                                                                                                                             |
| 2   | Lead delivery configured (`LEADS_DRIVER` and its keys), and **a real test submission received** at the chosen inbox or system               | 🟡 client: email, webhook or both? | How to set it up: `docs/LEADS-SETUP.md`. Without it, the live form shows parents an error rather than losing their request.                                                                                                                                                                                                       |
| 3   | Booking success message approved (`successApproved: true` in `content/booking.ts`), **or** the client accepts the temporary text in writing | 🟡 client                          | Temporary text: "Thank you! Your request has been received." `npm run audit:content` lists it as a warning until it is approved.                                                                                                                                                                                                  |
| 4   | Privacy Policy published (`status: "ready"` in `content/legal/privacy-policy.ts`)                                                           | 🟡 client: text not yet supplied   | **The form collects children's names and a parent's phone number. Do not launch the form without a privacy policy.** If the text is not ready in time, the client must decide, in writing, whether to launch anyway (for example with the form turned off). Publishing steps: `docs/CLIENT-CONTENT-REQUEST.md`, "HOW TO PUBLISH". |
| 5   | All checks pass on the launch build                                                                                                         | ✅ 18 Dec 2026                     | See the table below. Run them again on the final build.                                                                                                                                                                                                                                                                           |

### Checks (item 5)

Run them on the exact code you deploy, after `npm run build`.

| Command                                 | Result on 18 Dec 2026                                               |
| --------------------------------------- | ------------------------------------------------------------------- |
| `npm run typecheck`                     | ✅                                                                  |
| `npm run lint`                          | ✅                                                                  |
| `npm run build`                         | ✅                                                                  |
| `npm run check:content`                 | ✅                                                                  |
| `npm run check:team-source`             | ✅ 101 strings, 32 paragraphs                                       |
| `npm run audit:content`                 | ✅ 0 missing, 0 invented, 0 unexplained numbers; 1 warning (item 3) |
| `npm run test:a11y`                     | ✅ 92 runs, 0 axe violations (4 skipped: no menu on laptop/desktop) |
| `npm run test:visual`                   | ✅ 32/32 screenshots match                                          |
| `npm run test:leads` / `test:preloader` | ✅ 17/17, 3/3                                                       |
| `npm run brand:verify`                  | ✅ both logos pixel-faithful                                        |

## Should be done (not blocking; track them)

| Item                                                                     | Status          | Notes                                                                                                                                  |
| ------------------------------------------------------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Terms & Conditions published                                             | 🟡 client       | Until then: "Content coming soon", not indexed, not in the sitemap.                                                                    |
| Cancellation & Refund Policy published                                   | 🟡 client       | Same as above.                                                                                                                         |
| Contact details (email, phone, WhatsApp, address, hours, social)         | 🟡 client       | `content/site.ts`, `contact`. The Contact page, footer and WhatsApp button appear by themselves.                                       |
| Point 4 of "Why parents choose…" (Academic Team page)                    | 🟡 client       | The document jumps from 3 to 5; the page shows four points, numbered 01–04.                                                            |
| Transparent or vector logo source files                                  | 🟡 client       | The current ones were made transparent by script and verified pixel-faithful (`npm run brand:verify`).                                 |
| Analytics: yes or no?                                                    | 🟡 client       | If yes: a consent banner and a Privacy Policy update **first**, then load it with `next/script` `strategy="lazyOnload"` after consent. |
| Google Search Console and Bing Webmaster Tools set up, sitemap submitted | ⬜ after launch | `https://<domain>/sitemap.xml`                                                                                                         |
| Rich Results Test on `/`, `/academic-team`, `/book`, `/contact`          | ⬜ after launch | Needs the live domain.                                                                                                                 |
| Share previews tested in WhatsApp, LinkedIn and Facebook                 | ⬜ after launch | Facebook Sharing Debugger, LinkedIn Post Inspector, a WhatsApp message to yourself.                                                    |
| Preloader on phones (mobile LCP ≈ 6 s in Lighthouse)                     | 🟡 decision     | Options are in the Prompt 29 report: CSS-started reveal, once per session, or none on phones.                                          |

## Deployment (Vercel recommended)

1. **Import the repository** in Vercel (framework: Next.js; build command `npm run build`).
2. **Set the environment variables** for _Production_ (see `README.md`, "Environment variables"). The build needs them too: on Vercel, `CI` is set, so a build with incomplete lead settings stops.
3. **Preview deployments are never indexed:** `robots.txt` disallows everything and every response says `X-Robots-Tag: noindex` (automatic, from `VERCEL_ENV`).
4. **Security headers** are sent in production (`lib/securityHeaders.ts`):
   - `Strict-Transport-Security`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy` (camera, microphone, geolocation off)
   - `X-Frame-Options: DENY`
   - a Content-Security-Policy that allows this site only, plus Cloudflare when Turnstile is on

   Verified on 18 Dec 2026: no violations on any page, 3D, fonts and the booking form work. **Test again with Turnstile switched on** if it is used.

5. **Connect the domain**, wait for HTTPS, then set `NEXT_PUBLIC_SITE_URL` and redeploy.
6. **Smoke test on the live domain:**
   - every page loads
   - the booking form delivers a real test request (item 2)
   - `view-source:` shows the canonical link and `og:image` pointing at the domain
7. **Optional monitoring**, if the client wants it:
   - an uptime check on `/`
   - a weekly synthetic form submission (with an agreed test name, so it can be ignored)

## Rolling back

Vercel keeps every deployment: open the project, choose the previous production deployment and select **Promote to Production**. The domain switches back within seconds.
