# PROMPT 04: Layout Shell (Top Line, Header, Mobile Menu, Footer, Mobile CTA)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`. Use only copy from `/content` (`site.ts`, `navigation.ts`). Use the motion components from `components/motion` and the store from `lib/store.ts`.

Goal: build the **global layout shell** that wraps every page, perfect on Mobile, Tablet, Laptop and Desktop.

## 1. Initiative top line: `components/layout/TopLine.tsx`
- Text: `site.initiativeLine` → "An Initiative by Learns Excellence Education Private Limited".
- A 32px-tall strip with the `--gradient-brand-deep` background, white text at 12–13px, letter-spacing 0.02em, centred, with a tiny gold `StarBurst` icon before the text.
- It scrolls away with the page (it is **not** sticky), so the sticky header sits at the very top after scrolling.
- Mobile: font 11.5px, and it may wrap onto 2 lines at 360px; height grows to fit. Make sure it never truncates mid-word.

## 2. Header: `components/layout/Header.tsx` (client)
**Structure:** Logo (left) · nav links (centre/right) · primary CTA button (right) · hamburger (mobile/tablet).

**Behaviour:**
- `position: sticky; top: 0`. Uses `.glass` (white/70 + blur) **only after scroll > 24px**. Before that, the background is transparent over the white hero.
- **Hide on scroll down, show on scroll up** (Motion `animate={{ y }}`, with a 300ms spring), but **always visible** when the mobile menu is open or when focus is inside the header.
- A thin `.hairline-gradient` bottom border appears once scrolled.
- **Active section highlighting:** use IntersectionObserver on `#approach #educators #how-it-works #programs #faqs`. The active link gets royal text and an animated underline (Motion `layoutId="nav-underline"`) shaped like a short swoosh.
- Nav links call `scrollToSection(id)` when on `/`, or navigate to `/#id` from other pages.
- CTA → `openBooking()`; it wraps `<MagneticButton>` (laptop+ only) and fires `<GoldSparkle>` on click.
- Skip link: "Skip to content" → `#main`, visually hidden until focused.
- Give the header logo wrapper the attribute **`data-header-logo`**. The preloader in Prompt 04B flies its wordmark onto this element.

**Per-device spec:**
| | Mobile (<768) | Tablet (768–1023) | Laptop (1024–1439) | Desktop (1440+) |
|---|---|---|---|---|
| Height | 64px | 72px | 80px | 84px |
| Logo | wordmark, height 30px | wordmark 34px | wordmark 38px | wordmark 42px |
| Nav links | in menu | in menu | inline, gap 28px, 15px | inline, gap 36px, 16px |
| CTA | **not in the header**: header shows only logo + hamburger; the CTA lives in the menu and the sticky bottom bar (no shortened text) | full CTA text in a compact button (14px), plus hamburger | full CTA | full CTA, larger |
| Safe area | `padding-top: env(safe-area-inset-top)` | same | — | — |

Note: no new copy. On mobile the header shows the logo + hamburger only. The CTA lives in the menu and in the sticky bottom bar (section 4).

## 3. Mobile / tablet menu: shadcn `Sheet` (side = right, full-width on mobile, 420px on tablet)
- Opens from the hamburger (animated 3-line → X icon with Motion). Focus is trapped, `Esc` closes it, and the body scroll is locked (also stop Lenis: `lenis.stop()`/`start()`).
- Content: logo; nav links as large 28px Fraunces items with numbers `01–05`, staggered in (Motion, 0.06s); a full-width CTA button at the bottom; `site.initiativeLine` in small muted text.
- Tapping a link closes the sheet **then** scrolls (wait for the close animation, ~250ms).
- A soft decorative `Swoosh` + `StarBurst` in the background corner (aria-hidden).
- Landscape phones (height < 500px): the menu content scrolls internally, with a smaller font (22px).

## 4. Sticky mobile CTA bar: `components/layout/MobileCTA.tsx`
- **Mobile and tablet only** (hidden at laptop+).
- Appears (slides up, Motion) **after the hero's CTA scrolls out of view**, and hides again when the footer or the closing CTA section is visible (avoids a duplicate CTA). Hidden while the booking sheet or menu is open.
- A full-width royal → navy gradient button "Start Your Free Exploration Session" (`site.primaryCta`), 52px tall, with a small gold star icon. Container padding includes `env(safe-area-inset-bottom)`.
- Add `padding-bottom` to `<main>` on mobile/tablet equal to the bar height so it never covers content.

## 5. Footer: `components/layout/Footer.tsx`
Copy (from `site.ts` only):
- `footerLegal` → "AmpyLearn is a brand owned and operated by Learns Excellence Education Private Limited."
- `copyright` with the current year → "© 2026 AmpyLearn. All rights reserved."
- Links: Privacy Policy | Terms & Conditions | Cancellation & Refund Policy | Contact Us
- `initiativeLine`
- Quick links = the same nav items.
- Contact/social: render **only if not null** (they're ⚠ pending).

Design:
- Background `--color-ampy-navy-950`, with a very subtle dotted grid and a large faded `Swoosh` arc across the top edge. White/80 text.
- Logo: the wordmark JPG has a white background, so place it inside a white rounded "chip" (`rounded-2xl bg-white p-3`) on the dark footer. TODO: use the transparent version when available.
- Links: underline-from-left on hover (mouse), and a visible gold focus ring.

Per-device layout:
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| single column, centred; logo → quick links (2-col grid) → legal links stacked with separators hidden → legal text → copyright | 2 columns: brand block left, quick links right; legal row below | 3 columns: brand / quick links / legal links; bottom bar with copyright left + legal text right | same as laptop with more whitespace, max width 1440 |

## 6. Page loader: built in Prompt 04B
- **Don't build a loader in this prompt.** The animated emblem → wordmark preloader is a separate prompt (**04B**), run right after this one.
- For now, just make sure the store's `loaderDone` flag defaults to `true`, so nothing waits for a loader that doesn't exist yet. Prompt 04B changes this.

## 7. Booking provider placeholder: `components/booking/BookingRoot.tsx`
- Listens to `bookingOpen` in the store. For now render a simple shadcn `Dialog` with the title `Start Your Free Exploration Session` and the text "Form coming in Prompt 09". **Prompt 09 replaces it.**
- Also export a `<BookingTrigger>` button component (variants: `primary`, `light`, `compact`, `full`) that every CTA on the site will reuse. It accepts an optional `prefill`.

## 8. Wire up `app/layout.tsx`
`<TopLine/> <Header/> <main id="main">{children}</main> <Footer/> <MobileCTA/> <BookingRoot/> <Toaster/>` inside `<SmoothScroll>`.

## 9. Placeholder legal routes
Create `/privacy-policy`, `/terms`, `/refund-policy` and `/contact` pages with the page title only (the link label) and a neutral line "Content coming soon." in muted text. They use the same layout. (⚠ Real content comes from the client.)

## Acceptance checklist
- [ ] At **360px**: header = logo + hamburger, no overflow; the menu opens full-width; the bottom CTA appears after scrolling past the hero area (test with a tall dummy page) and respects the iPhone safe area.
- [ ] At **768px & 820px**: header shows the compact CTA + hamburger; the menu is 420px wide.
- [ ] At **1024px**: inline nav + CTA fit on one line without wrapping (reduce gaps if needed); no hamburger.
- [ ] At **1440 / 1920px**: content is centred with a max width, nothing stretched.
- [ ] Keyboard: Tab order is logical, the skip link works, the menu traps focus, and the gold focus ring is visible everywhere.
- [ ] Hide-on-scroll works with Lenis and with native touch scroll.
- [ ] `npm run build` passes.
