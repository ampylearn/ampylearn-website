# AmpyLearn website: handoff

This guide is for the AmpyLearn team. It explains what has been built, where every piece of text lives, and what we still need from you. You don't need to be a developer to read it. The steps marked **(developer)** are for whoever maintains the site.

---

## 1. What's built

| Page                         | Address           | What's on it                                                                                                                                                                                                                                                        |
| ---------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                         | `/`               | The full story from your content document, in order: hero, the five learning challenges and their solutions, why parents choose AmpyLearn, our Educators and internal teams, the three steps, programs for Grades 6–12, parent FAQs and the closing call to action. |
| Academic Team                | `/academic-team`  | Everything in "Meet the AmpyLearn Academic Team": the hero with the institutions, the ten achievements, experience and curricula, why parents choose us (four points), and why learners stay curious.                                                               |
| Book a session               | `/book`           | The booking form on its own page. The same form also opens as a pop-up from every "Start Your Free Exploration Session" button.                                                                                                                                     |
| Contact Us                   | `/contact`        | A booking card now. Your email, phone, WhatsApp, address, hours and social links appear by themselves once you send them.                                                                                                                                           |
| Privacy Policy               | `/privacy-policy` | "Content coming soon" until you send the text.                                                                                                                                                                                                                      |
| Terms & Conditions           | `/terms`          | "Content coming soon" until you send the text.                                                                                                                                                                                                                      |
| Cancellation & Refund Policy | `/refund-policy`  | "Content coming soon" until you send the text.                                                                                                                                                                                                                      |
| Page not found               | any wrong address | A friendly page with links back to the site.                                                                                                                                                                                                                        |

On every page:

- the AmpyLearn header and footer
- the booking button
- a "Skip to content" link for keyboard users
- a hidden "Pause animations" switch in the footer, for visitors who find movement distracting

The site works on phones, tablets, laptops and large screens. It has been built and tested against the WCAG 2.2 AA accessibility standard.

---

## 2. Your words, exactly

Every sentence on the site comes word for word from your two documents:

- "AmpyLearn Website content" (PDF)
- "Meet the AmpyLearn Academic Team" (Word)

Nothing was rewritten, shortened or added. Your own spelling has been kept as it is, for example "Personalized" in one place and "Personalised" in another. The only words we added are short interface labels, such as menu names and "Back to home".

A check proves this automatically (`npm run audit:content`). It compares every page with your documents in both directions:

- nothing from your documents is missing from the site
- nothing on the site is missing from your documents, apart from those labels

The latest result is in `audit-report.md`.

**One exception, waiting for you:** after a parent books, the site says "Thank you! Your request has been received." This is temporary text. Please send your own wording, or confirm this one in writing.

---

## 3. Where the text lives

All text is in the `content` folder. Each file holds one part of the site:

| File                                         | What it holds                                                                                                                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/home.ts`                            | The Home page, section by section: `hero`, `challenges`, `parentsChoose`, `educators`, `steps`, `programs`, `faqs`, `closing`.                                                   |
| `content/team.ts`                            | The Academic Team page: `hero`, `excellence`, `experience`, `parentsChoose`, `curious`.                                                                                          |
| `content/booking.ts`                         | The booking form: field names, lists (grades, boards, subjects), the button and the success message.                                                                             |
| `content/site.ts`                            | Things on every page: the brand name, the "An Initiative by…" line, the footer notice, the footer links, the short description for search engines, and **your contact details**. |
| `content/legal/`                             | The three legal pages, one file each.                                                                                                                                            |
| `content/navigation.ts`, `content/system.ts` | Interface labels: menu names, the "Page not found" text, and similar.                                                                                                            |

### Changing one sentence (developer)

Say the FAQ answer about subjects needs a new wording that you've approved.

1. Open `content/home.ts` and search for the start of the old sentence, for example `We specialize in Grades`.
2. Replace the text between the quotation marks, and only that text. Keep the quotation marks and the comma after them.
3. Update the source document as well, so the two stay the same. The checks compare the site with it.
4. Run `npm run check:content` and `npm run build`, then `npm run audit:content`. A red ❌ means the site and the document no longer match.
5. Publish (see "Deployment" in the README). The change is live within a minute or two.

The wording is always yours. Developers should never change a sentence without your approval.

---

## 4. Publishing the legal pages and contact details

**Legal pages.** When the Privacy Policy, Terms & Conditions or Refund Policy is ready, send the approved text and its effective date. Then the developer:

1. Opens its file in `content/legal/` (`privacy-policy.ts`, `terms.ts` or `refund-policy.ts`).
2. Pastes the approved text into `intro` (optional) and `sections`, word for word. Only `**bold**` and `[label](link)` formatting work inside the text.
3. Sets `lastUpdated` to your effective date (for example `"2027-01-31"`), or leaves it `null`.
4. Sets `status: "ready"`.
5. Runs `npm run check:content`, then `npm run build`, and publishes.

The page then shows its table of contents and becomes visible to search engines.

**Contact details.** Send whichever of these you want shown: email, phone, WhatsApp number, address, opening hours, map link, social media links. They go into `contact` and `social` in `content/site.ts`. The Contact page, the footer, the floating WhatsApp button and the search-engine details all update by themselves.

---

## 5. Where booking requests go

When a parent sends the form, the request goes to whichever destination is chosen in the hosting settings (`LEADS_DRIVER`):

- **Email:** an email to the inbox (or inboxes) you choose, sent through Resend.
- **Webhook:** sent straight into another system, such as a Google Sheet (through Zapier) or a CRM.
- **Both** at once.

To change where requests go, the developer changes those settings in Vercel and redeploys. Nothing in the site's text changes. Full details are in `docs/LEADS-SETUP.md`.

Until a destination is set, the live form tells parents something went wrong, rather than pretending their request arrived. **Please tell us which destination you want.**

---

## 6. What we still need from you

| #   | What                                                                             | Why                                                                                                             |
| --- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | **Your website address (domain)**                                                | Needed to go live and for search engines and share previews.                                                    |
| 2   | **Where booking requests should go** (email, a system, or both) and a test of it | Without it, no request can arrive.                                                                              |
| 3   | **The booking success message**, or written approval of the temporary one        | It's the only text on the site that isn't yours.                                                                |
| 4   | **Privacy Policy text**                                                          | The form collects children's names and a phone number, so the site should not launch the form without one.      |
| 5   | Terms & Conditions and Refund Policy text                                        | These pages show "Content coming soon" until then.                                                              |
| 6   | Contact details                                                                  | For the Contact page and the footer.                                                                            |
| 7   | Point 4 of "Why parents choose AmpyLearn"                                        | Your document goes from point 3 to point 5. The page shows four points for now.                                 |
| 8   | Logo source files (transparent PNG or SVG)                                       | The current files were cleaned up from what we received and checked pixel by pixel. Originals are still better. |
| 9   | Analytics: yes or no?                                                            | If yes, a cookie consent banner and a Privacy Policy update come first.                                         |
| 10  | The opening animation on phones                                                  | It slows the first view on phones. We can start it sooner, show it once per visit, or skip it on phones.        |

---

## 7. Brand rules

- **Colours:**
  - Text is navy `#032778` or royal blue `#0363CB`.
  - Cyan `#08D4D4`, aqua `#0BEBD8` and gold `#EEAB2B` are for decoration only. Never use them for text on white: it's too faint to read.
- **Fonts:** Fraunces for headings, Plus Jakarta Sans for everything else.
- **Logo:** never stretch, squash, recolour, crop or redraw it. Always change its size evenly. The emblem and wordmark files in `public/brand/` must stay as they are (`npm run brand:verify` checks them).
- **Brand shapes,** taken from the logo: the rising staircase, the swoosh, the gold star, the climbing figure and the graduation cap.
- **Background:** the site is white.
