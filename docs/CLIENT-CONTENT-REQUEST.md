# Content we need from the client

Internal file. It is not shown on the website.

The website is built, but some pages are waiting for text and details that only the client can give. This list has two parts for each page: **facts** about how the website works today (useful for the client's lawyer), and **questions** to answer. Nothing here is suggested legal wording.

## 1. Privacy Policy

### Facts: what the booking form collects

A parent fills in the form. Each request contains:

| Field on the form                                                | Required? |
| ---------------------------------------------------------------- | --------- |
| Parent's Full Name                                               | Yes       |
| WhatsApp / Mobile Number                                         | Yes       |
| Learner's Name                                                   | Yes       |
| Current Grade Level                                              | Yes       |
| School Board                                                     | Yes       |
| Primary Focus Area / Subject(s)                                  | Yes       |
| A note on the learner's biggest challenge (up to 500 characters) | No        |

The website adds two more items to each request: the date and time it was sent, and the page it was sent from.

### Facts: where the data goes

- The website has no database of its own. It passes each request on and does not keep a copy.
- The website can deliver requests in two ways, or both at once (the `LEADS_DRIVER` setting). ⚠ **To be confirmed: the client has not chosen yet.**
  - `email`: sent to an inbox through Resend (resend.com), an outside e-mail service.
  - `webhook`: sent to another system, such as Google Sheets, Zapier or a CRM.
- To block spam, the server uses the visitor's IP address to count requests. The count covers 10 minutes. The address is held in the server's memory, not saved to a file or sent on with the request. If the shared counter is switched on, an outside service (Upstash) holds a code made from the address for those 10 minutes, but not the address itself. ⚠ To be confirmed.
- An extra bot check by Cloudflare (Turnstile) can be switched on. Cloudflare would then receive the IP address and browser details of everyone who opens the form. It is off today.
- If a delivery fails, the server's log records the initials of the names, the country code and last four digits of the phone number, the time and the page.
- The company that hosts the website may keep its own technical logs. ⚠ To be confirmed once a host is chosen.

### Facts: cookies and tracking

- The website currently uses no analytics, no advertising pixels and no cookies of its own.
- Fonts are served from the website itself, not from Google.
- If any tracking tool is added later, this section must be updated and the lawyer told.

### Facts: children's data

- The requests are about children in Grades 6 to 12. The form is written for their parents.
- The form does not ask for the child's age, and does not check that the sender is a parent.
- The form has no consent checkbox and no link to the Privacy Policy today.
- The website says sessions are available "wherever in the world your family may be", so families outside India may use the form.

### Questions for the client's lawyer

1. Does the form, and the way requests are handled, comply with India's **Digital Personal Data Protection Act, 2023**, including its provisions on children's data and parental consent?
2. Does the form need a consent checkbox, a notice or a link? If so, what is the exact wording?
3. Which rules apply to families outside India, and what must change for them?

### Questions for the client

1. How long are booking requests kept, and how are they deleted?
2. Who can see them?
3. Which outside services will handle them (e-mail, spreadsheet, CRM, WhatsApp)?
4. Whom should a parent contact about privacy? Please give a name or role, an e-mail address and a phone number.
5. Is a grievance officer required? If so, what are their name and contact details?
6. From what date does the policy apply?

## 2. Terms & Conditions

### Facts: what the website says today

- It offers a free exploration session, described with the words "No obligation."
- It describes one-on-one online sessions, and the same Educator every week.
- It shows no prices and takes no payments.
- It has no user accounts or logins.
- The footer names the owner: AMPYLEARN EXCELLENCE PRIVATE LIMITED.

### Questions

1. Which services do the terms cover?
2. Who enters into the agreement? Must it be a parent or guardian, and is there a minimum age?
3. How are sessions scheduled, and what happens when someone is late or absent?
4. What conduct is expected from learners, parents and Educators? Are sessions recorded?
5. Who owns the learning materials and simulations, and how may families use them?
6. What limits of liability apply?
7. Which law applies, and the courts of which city?
8. From what date do the terms apply?

## 3. Cancellation & Refund Policy

1. Does the free exploration session have any conditions?
2. How does a family cancel or reschedule a paid session or package?
3. How much notice is needed?
4. What happens if AmpyLearn or the Educator cancels?
5. When is a refund due, and when is it not?
6. How long does a refund take, and how is it paid?
7. Whom should a family contact?
8. From what date does the policy apply?

## 4. Contact Us

Please give whatever should be public. Anything left out will not appear on the website.

- E-mail address:
- Phone number:
- WhatsApp number:
- Address (registered, operational, or both):
- Working hours, with time zone:
- Social media links:

## 5. Other open items

- **After booking:** the message shown once a request is sent. The current one is temporary: "Thank you! Your request has been received." Please approve it or send a new one, with a title if wanted.
- **Academic Team page, "Why parents choose AmpyLearn over every other option":** the source document goes from point 3 to point 5. Is there a point 4, or should the list stay at four points?
- **Website address:** the final domain name.
- **Booking requests:** e-mail or another system, and the exact inbox or address.
- **Logo:** source files with a transparent background (SVG, AI or PDF), if available.

<!-- The rest is for the developer. -->

## // HOW TO PUBLISH

For the developer, once the client has approved the text of a legal page:

1. Open its file: `content/legal/privacy-policy.ts`, `terms.ts` or `refund-policy.ts`.
2. Paste the approved text into `intro` (optional) and `sections`, word for word. `content/legal/types.ts` lists the kinds of blocks. Only `**bold**` and `[label](url)` work inside the text.
3. Set `lastUpdated` to the client's effective date, like `"2027-01-31"`. Leave it `null` if they gave none.
4. Set `status: "ready"`.
5. Run `npm run check:content`, then `npm run build`.

The page then appears in the sitemap and search engines may index it. To see the layout first, run `npm run dev` and open `/legal-preview`.
