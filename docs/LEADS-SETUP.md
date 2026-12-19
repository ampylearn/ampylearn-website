# Booking requests: setup

Internal file, for the developer. It explains where booking requests ("leads") go and how to switch each option on.

⚠ The client has not chosen a destination yet. Until `LEADS_DRIVER` is set, the live form shows parents an error instead of pretending that their request arrived.

## 1. Choose where requests go

Set `LEADS_DRIVER` in the hosting settings (locally: `.env.local`).

| Value           | What happens                                       | Also needed                                            |
| --------------- | -------------------------------------------------- | ------------------------------------------------------ |
| `email`         | An e-mail through Resend                           | `RESEND_API_KEY`, `LEADS_TO_EMAIL`, `LEADS_FROM_EMAIL` |
| `webhook`       | Sent as JSON to another system                     | `LEADS_WEBHOOK_URL`, `LEADS_WEBHOOK_SECRET`            |
| `email,webhook` | Both. One success is enough; the failure is logged | All five                                               |
| `console`       | Printed in the terminal. Development only          | Nothing                                                |

Wrong or missing settings are reported in three places:

- **Build server:** the build stops with a list of what to fix. This applies wherever `CI` is set, as on Vercel and GitHub Actions, so the variables must be available during the build too.
- **Server start:** the same list appears in the log.
- **Form:** parents see "Something went wrong. Please try again."

### E-mail (Resend)

1. Create an account at resend.com and verify the website's domain.
2. Create an API key that may only send e-mail: `RESEND_API_KEY`.
3. Set `LEADS_FROM_EMAIL` to an address on that domain, such as `AmpyLearn <leads@your-domain>`.
4. Set `LEADS_TO_EMAIL` to the inbox. Separate several addresses with commas.

The e-mail has no reply address, because the form does not ask for the parent's e-mail.

### Webhook

1. Set `LEADS_WEBHOOK_URL` to the receiving address. It must start with `https://`.
2. Create a secret and give it to both sides as `LEADS_WEBHOOK_SECRET`:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

Each request is a `POST` with this body. The names under `fields` are the form's own labels.

```json
{
  "id": "5f0c…",
  "submittedAt": "2027-01-12T09:30:00.000Z",
  "source": "/academic-team",
  "fields": {
    "Parent's Full Name": "…",
    "WhatsApp / Mobile Number": "+91…",
    "Learner's Name": "…",
    "Current Grade Level": "Grade 8",
    "School Board": "CBSE",
    "Primary Focus Area / Subject(s)": "Physics, Mathematics",
    "One Quick Question (Optional)": "…"
  }
}
```

- **Signature:** the `X-AmpyLearn-Signature` header holds the HMAC-SHA256 of the exact body, in hex, made with the secret. The receiver should work it out again and refuse a request that does not match.
- **Repeats:** a request is tried up to three times, each for at most 5 seconds. `id` stays the same, so the receiver can skip one it already has.
- **Typed text** that starts with `=`, `+`, `-` or `@` gets a leading `'`, so that a spreadsheet does not run it as a formula.

## 2. Example: a Google Sheet

Google Apps Script cannot read headers. For addresses on `script.google.com` the website therefore also adds `?signature=…` to the address. Google also answers "200 OK" when a script has failed, so the website waits for `{"ok":true}`.

1. Create a Google Sheet in the client's account. Share it only with people who need it.
2. Open **Extensions → Apps Script** and paste this code:

   ```js
   const COLUMNS = [
     "Parent's Full Name",
     "WhatsApp / Mobile Number",
     "Learner's Name",
     "Current Grade Level",
     "School Board",
     "Primary Focus Area / Subject(s)",
     "One Quick Question (Optional)",
   ];

   function doPost(e) {
     const body = e.postData.contents;
     if (!isSigned(body, e.parameter.signature)) return reply({ ok: false });

     const lead = JSON.parse(body);
     const lock = LockService.getScriptLock();
     lock.waitLock(4000);
     try {
       const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
       if (sheet.getLastRow() === 0)
         sheet.appendRow(["Submitted", ...COLUMNS, "Page", "ID"]);

       // A repeat of a request that is already here.
       const known = sheet
         .createTextFinder(lead.id)
         .matchEntireCell(true)
         .findNext();
       if (!known)
         sheet.appendRow([
           new Date(lead.submittedAt),
           ...COLUMNS.map((name) => asText(lead.fields[name])),
           lead.source,
           lead.id,
         ]);
       SpreadsheetApp.flush();
     } finally {
       lock.releaseLock();
     }
     return reply({ ok: true });
   }

   /** Keeps the "+" of phone numbers. */
   function asText(value) {
     return /^\+/.test(value) ? "'" + value : value;
   }

   function isSigned(body, signature) {
     const secret =
       PropertiesService.getScriptProperties().getProperty("SECRET");
     const expected = Utilities.computeHmacSha256Signature(
       body,
       secret,
       Utilities.Charset.UTF_8,
     )
       .map((byte) => ((byte + 256) % 256).toString(16).padStart(2, "0"))
       .join("");
     return signature === expected;
   }

   function reply(result) {
     return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
       ContentService.MimeType.JSON,
     );
   }
   ```

3. Open **Project Settings → Script Properties**. Add `SECRET` with the same value as `LEADS_WEBHOOK_SECRET`.
4. Set the time zone under **Project Settings**, and in the Sheet under **File → Settings**, to India.
5. Choose **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. The signature keeps strangers out.
6. Copy the web app address, which ends in `/exec`, into `LEADS_WEBHOOK_URL`.

After a change to the script, use **Deploy → Manage deployments → Edit → New version**. The old version keeps running otherwise.

If a label on the form changes, change it in `COLUMNS` too.

## 3. Spam protection

- **Always on:** a hidden field that only bots fill in, a minimum time of 3 seconds, and 5 requests per visitor in 10 minutes.
- **Upstash Redis (recommended in production):** hosts such as Vercel run several copies of the server, and each would count on its own. Create a database at upstash.com and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. If Upstash does not answer, the server counts by itself.
- **Cloudflare Turnstile (optional):** an invisible bot check, never a picture puzzle. Create a widget of type **Invisible** or **Managed** and set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET`. The site key is put into the page when it is built, so build again after a change.
  - If Cloudflare is down, requests still get through.
  - A parent whose browser blocks Cloudflare cannot send the form. Switch Turnstile on only if spam becomes a problem.

## 4. Where the data goes

These are the facts for the Privacy Policy (see `CLIENT-CONTENT-REQUEST.md`). The website has no database of its own.

| Service                                     | When                  | What it receives                                                                                |
| ------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| Resend                                      | `email`               | The whole request. It also keeps its own e-mail log                                             |
| The webhook's owner (Google, Zapier, a CRM) | `webhook`             | The whole request                                                                               |
| Upstash                                     | If set                | A code made from the visitor's IP address and a count, for 10 minutes. Never the address itself |
| Cloudflare                                  | If Turnstile is set   | The visitor's IP address and browser details, as soon as the form opens. Never what was typed   |
| Server logs                                 | When a delivery fails | A masked summary: initials, `+91******1234`, the time, the page and the request's `id`          |
| Analytics                                   | Never                 | The `booking_submitted` event says only that a form was sent                                    |

In development, `console` prints the whole request. Do not use real families' details there.

**A failed request cannot be recovered from the logs**, on purpose. The parent sees the error and can send it again. Watch the logs for `[lead] NOT DELIVERED`.

## 5. The message after a booking

The current message is temporary. When the client sends the final wording, change `successTitle` or `successMessage` in `content/booking.ts` and set `successApproved: true`. Until then `npm run check:content -- --strict` shows a warning.

If `site.contact.whatsapp` is set, a "Chat on WhatsApp" button appears under the message.

## 6. Manual test

Automatic tests: `npm run test:leads`.

Before going live, and after every change of driver, use made-up details and test on a phone, a tablet and a computer:

1. Open the form from the header, from the sticky bar (phone and tablet) and at `/book`.
2. Send it empty. Each required field shows an error.
3. Fill it in and send it. The success message appears.
4. Confirm that it arrived:
   - **`email`:** one e-mail, with the learner's name and grade in the subject, all seven labels, the time in IST and the page. Check the spam folder.
   - **`webhook`:** one new row or entry, with the `+` in the phone number. Then change the secret on one side only and send again: the form must show an error.
   - **`email,webhook`:** both arrive. Then break one: the form still succeeds and the log says `partly delivered`.
5. Break every driver, for example with a wrong API key. The form must show "Something went wrong. Please try again." and keep what was typed.
6. Read the server log. It must contain no full name or phone number.
7. Delete the test requests from the inbox or sheet.
