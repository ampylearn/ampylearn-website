# PROMPT 24: Booking Form, Lead Delivery Go-Live & Success Message Handling

> Copy everything below the line into your AI coding assistant.

---

You are a **Senior Frontend/Full-Stack Engineer** continuing AmpyLearn. Read `CLAUDE.md`. The booking form (Prompt 09) works, but leads currently go to the `console` driver only, and the success message is a temporary line awaiting the client's approval.

Goal: make lead delivery **production-ready and configurable**, and make the success message fully content-driven. **Don't write new marketing copy.**

## 1. Lead delivery (`lib/leads.ts`)
Keep the adapter design and finish the drivers. The client will choose one (⚠ pending), so all must work:
- **`email`** (Resend): an HTML + plain-text email to `LEADS_TO_EMAIL` with subject `New exploration session request: {Pupil's Name}, {Grade}`. The body is a clean table of the form's exact field labels and values, the timestamp in IST (Asia/Kolkata) and the source page. `reply_to` is not set (we don't collect parent email). **No marketing text.**
- **`webhook`**: POST JSON to `LEADS_WEBHOOK_URL` with an HMAC-SHA256 signature header (`X-AmpyLearn-Signature`, secret `LEADS_WEBHOOK_SECRET`), a 5s timeout, and 2 retries with backoff. Document a Google Apps Script example (in `docs/LEADS-SETUP.md`) that appends rows to a Google Sheet and verifies the signature.
- **`console`** (dev default).
- **`multi`**: `LEADS_DRIVER=email,webhook` sends to several; it succeeds if at least one succeeds, and logs failures.
- If **all** drivers fail: return `{ ok: false, message }` (the existing generic error copy) so the parent sees the error and can retry. **Never show success when the lead wasn't delivered.**
- Validate the env at startup (zod). In production, missing config → a clear build/runtime error, not silent loss.

## 2. Spam & abuse
- Keep the honeypot + minimum time-to-submit.
- Replace the in-memory rate limiter with a pluggable one: in-memory (dev) or Upstash Redis (`UPSTASH_REDIS_REST_URL` / `TOKEN`) in production (serverless instances don't share memory).
- Optional: Cloudflare Turnstile (privacy-friendly, invisible) behind `TURNSTILE_SITE_KEY`/`SECRET`. It must **not** be a puzzle CAPTCHA that blocks parents. Disabled when the keys are absent.

## 3. Privacy of lead data
- Never log full lead data in production logs (mask the phone: `+91******1234`, initials only for names).
- Don't send lead data to analytics. The `booking_submitted` dataLayer event carries no personal data (already the rule; verify it).
- Document in `docs/LEADS-SETUP.md` where the data goes, for the Privacy Policy facts (Prompt 22).

## 4. Success message: content-driven
- In `content/booking.ts`, keep `successTitle: string | null` and `successMessage: string | null`, plus `successApproved: boolean` (default `false`).
- `SuccessState` renders:
  - `successTitle` only if non-null
  - `successMessage` (currently the temporary "Thank you! Your request has been received.")
- Add to `scripts/check-content.ts`: in a production build (`process.env.CI` or a `--strict` flag), **warn** loudly if `successApproved === false`, so the temporary copy can't ship unnoticed. Print: `⚠ Booking success message not yet approved by the client.`
- When the client supplies the final wording, it's a one-line content change. No component edits needed.

## 5. Optional WhatsApp hand-off (only if the client provides a WhatsApp number)
After a successful submission, if `site.contact.whatsapp` is set, show a secondary button "Chat on WhatsApp" (UI label) linking to `https://wa.me/<digits>`. **No pre-filled message text** unless the client supplies it. Hidden when the number is null.

## 6. Tests
- Unit tests (`node --test` or vitest): schema validation, phone normalisation, the driver selection logic, the multi-driver partial failure, HMAC signing, and log masking.
- A manual test script in `docs/LEADS-SETUP.md`: submit on mobile/tablet/desktop and confirm arrival for each driver.

## Acceptance checklist
- [ ] With `LEADS_DRIVER=console`: unchanged behaviour in dev.
- [ ] With a test Resend key / webhook (e.g. webhook.site): the lead arrives with the exact field labels; the signature verifies.
- [ ] Killing the network on the server → the parent sees the error state, not success.
- [ ] Production logs contain no full phone numbers or names.
- [ ] `npm run check:content -- --strict` warns about the unapproved success message.
- [ ] The form still works at 360, 768, 1024 and 1440px (no regressions).
