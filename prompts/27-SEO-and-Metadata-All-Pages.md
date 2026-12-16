# PROMPT 27: SEO, Metadata & Social Sharing for All Pages

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer (technical SEO)** continuing AmpyLearn. Read `CLAUDE.md`. **Metadata text must come from existing content only.** Don't write new descriptions, slogans or keywords.

## 1. Domain & base URL
- The build currently warns that `metadataBase` is not set (OG images resolve to localhost). Set `metadataBase: siteUrl` in `app/layout.tsx` when `NEXT_PUBLIC_SITE_URL` is defined.
- In production builds (`NODE_ENV=production` and `VERCEL_ENV=production` or a `--strict` flag), **fail the build** if `NEXT_PUBLIC_SITE_URL` is missing, so share previews never point to localhost. Preview/dev builds only warn.
- ⚠ The domain is pending from the client. Document it in `.env.example`.

## 2. Per-page metadata table (implement exactly; all text from content)
| Route | title | description (verbatim source) | index? |
|---|---|---|---|
| `/` | "AmpyLearn" (default) | `site.description` (existing) | yes |
| `/academic-team` | "Meet the AmpyLearn Academic Team" | first sentence of the Team hero paragraph 1 | yes |
| `/book` | "Start Your Free Exploration Session" | `home.hero.trustLine` | yes |
| `/contact` | "Contact Us" | none until details exist | only when contact details exist (Prompt 23) |
| `/privacy-policy`, `/terms`, `/refund-policy` | footer labels | none while pending | only when status is ready (Prompt 22) |
| 404 / error | "Page not found" / – | none | no |

- `alternates.canonical` on every indexable page.
- Title template `%s | AmpyLearn` (existing). Make sure no title gets a double "AmpyLearn | AmpyLearn".
- `openGraph`: `siteName: "AmpyLearn"`, `locale: "en_IN"`, `type: "website"`, plus the title and description as above. `twitter.card: "summary_large_image"`.

## 3. Open Graph images (1200×630)
- `/` exists (Prompt 10). `/academic-team` exists (Prompt 20).
- Add `/book`: the wordmark, the text "Start Your Free Exploration Session" and the trust line, with the brand gradient bar.
- Default (`app/opengraph-image.tsx`) for the other pages: the wordmark logo + the gradient bar + the gold star, with no extra text.
- Use the self-hosted Fraunces font file (`assets/fonts/Fraunces-SemiBold.ttf`) in `ImageResponse`. **The logos must render unaltered** (uniform scale, `/brand/*.png`).
- Test each with the Facebook Sharing Debugger, the LinkedIn Post Inspector and a WhatsApp share preview, once the domain is live (listed in the report as a post-launch step).

## 4. Structured data (JSON-LD), honest only
- `/`: `EducationalOrganization` (existing) + `FAQPage` (existing) + `WebSite`.
- `/academic-team`: `AboutPage` + `BreadcrumbList` (existing from Prompt 20).
- `/book`: `BreadcrumbList`.
- `/contact`: `ContactPage` + `BreadcrumbList`; `contactPoint` only when details exist.
- Legal pages (when ready): `WebPage` + `BreadcrumbList`.
- **Never add** `Review`, `AggregateRating`, `Course` prices, `Person` or award schema. None of that is in the source content.
- Validate every page with Google's Rich Results Test (list the results in the report).

## 5. Sitemap & robots
- `app/sitemap.ts`: built from a single route registry (`lib/routes.ts`) with `indexable()` rules (the legal/contact status). Include `lastModified` from build time.
- `app/robots.ts`: allow all and point to the sitemap. Disallow `/legal-preview` (dev only anyway) and any API routes.
- Preview deployments (`VERCEL_ENV !== "production"`): `robots` disallow all + `noindex` headers, so staging never gets indexed.

## 6. Technical SEO checks
- One h1 per page; descriptive link text; `lang="en-IN"`.
- Images: meaningful `alt` only on content images (the logo = "AmpyLearn"); decorative images `alt=""`.
- Core Web Vitals pass on every indexable page (checked in Prompt 29).
- No duplicate content: `/book` and the booking popup share the form, which is fine (the popup isn't a URL).

## Acceptance checklist
- [ ] The build has no `metadataBase` warning when the env is set, and fails in strict production mode when it's missing.
- [ ] Every page's `<head>` matches the table (check with view-source or a SEO browser extension).
- [ ] The Rich Results Test passes for every JSON-LD block. No fabricated schema.
- [ ] `sitemap.xml` lists only indexable pages; preview deploys are noindex.
