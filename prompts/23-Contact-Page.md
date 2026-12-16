# PROMPT 23: Contact Us Page (Data-Driven, Shows Only What the Client Provides)

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend Engineer and Senior UI/UX Designer** continuing AmpyLearn. Read `CLAUDE.md`.

## Background
"Contact Us" is a footer link in the PDF, but **no contact details exist in either source document**. `content/site.ts` has `contact: { email: null, phone: null, whatsapp: null, address: null }` and `social: []`. **Never invent an email, phone number, address, map, hours or social handle.** The page must look complete now and grow automatically as the client fills in values.

## 1. Extend the content model (`content/site.ts` + types), with every value `null` until supplied
```ts
contact: {
  email: string | null;
  phone: string | null;        // E.164, e.g. "+91XXXXXXXXXX"
  whatsapp: string | null;     // E.164
  address: string | null;      // multi-line allowed ("\n")
  hours: string | null;        // client's exact wording
  mapUrl: string | null;       // a Google Maps share link supplied by the client
}
social: { platform: "instagram" | "facebook" | "youtube" | "linkedin" | "x"; url: string }[]
```
Update `scripts/check-content.ts` `MAY_BE_EMPTY` for the new nullable fields, and validate the formats when present (email regex, E.164 via `libphonenumber-js`, URLs that are https).

## 2. Page layout: `app/contact/page.tsx`
**Always shown (uses only existing copy):**
- h1: "Contact Us" (the footer label from `site.footerLinks`)
- The booking card: a highlighted panel with `site.primaryCta` as the button and `home.hero.trustLine` under it. It's the primary way to reach AmpyLearn today, so present it as the main action.
- The legal line from the footer is already in the footer; don't repeat it.

**Shown only when the value exists** (each its own card, in this order):
| Card | Icon | Action (UI label) | Link |
|---|---|---|---|
| WhatsApp | `MessageCircle` | "Chat on WhatsApp" | `https://wa.me/<digits only>` (opens in a new tab, `rel="noopener"`) |
| Phone | `Phone` | "Call" | `tel:<E.164>` |
| Email | `Mail` | "Email" | `mailto:<email>` |
| Address | `MapPin` | "Open in Maps" (only if `mapUrl`) | `mapUrl` |
| Hours | `Clock` | — | — |
| Social | platform icons | platform name as aria-label | url |

- Each card shows the value as text (selectable/copyable) plus its action button. Add a small "Copy" icon button for the email/phone (UI label "Copy", with a toast "Copied" via sonner).
- **No embedded Google Map iframe** by default (privacy + performance). If the client later asks for one, it should load only after a click ("Show map").
- **When all contact values are null:** show only the h1, the booking card, and the existing "Content coming soon." line in muted text. No empty cards, no "N/A".

## 3. Layout per device
| Mobile | Tablet | Laptop | Desktop |
|---|---|---|---|
| 1 col: h1 → booking card → contact cards stacked | 1 col max 720px; contact cards in a 2-col grid | 2 cols: left 5/12 = h1 + booking card (sticky); right 7/12 = contact cards in a 2-col grid | same, max width 1280, more whitespace |
- Cards: `.glass`, 20px radius, 44px+ action buttons, a hover lift on mouse, a press state on touch.
- Decorative background: a faint `Swoosh` + gold `StarBurst` in a corner (aria-hidden).

## 4. Also show contact details elsewhere (automatically, when present)
- **Footer:** render the email/phone/WhatsApp/social links in the existing footer slot (Prompt 04 left it null-safe). Check the footer layout at every breakpoint with all fields filled (use a local test fixture, not committed).
- **Floating WhatsApp button** (optional, only if `whatsapp` is set): a 56px round button bottom-left on mobile/tablet (so it doesn't clash with the MobileCTA bar's full width; place it above the bar), and bottom-right on laptop+. aria-label "Chat on WhatsApp". Hidden while the booking dialog or menu is open.
- **JSON-LD:** when present, add `contactPoint` (`telephone`, `email`, `contactType: "customer support"`) and `address` (as text) to the existing `EducationalOrganization` data. Omit when null.

## 5. Metadata
- `title`: "Contact Us". `robots: { index: false }` while every contact value is null; indexable once at least one is present. Add it to the sitemap under the same rule.

## Acceptance checklist
- [ ] Now (all null): a clean page with the h1, the booking card and "Content coming soon."; no empty cards; noindex.
- [ ] With a local test fixture of fake values (not committed): every card renders, the links work (wa.me / tel / mailto), copy works with a toast, the footer shows the links, the WhatsApp float appears and doesn't overlap the MobileCTA bar or the safe area.
- [ ] Tested at 360, 390, 768, 820, 1024, 1280, 1440 and 1920px.
- [ ] No invented contact information anywhere in the committed code.
