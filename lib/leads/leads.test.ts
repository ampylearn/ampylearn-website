// npm run test:leads
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, test } from "node:test";

import {
  bookingSchema,
  MIN_FILL_MS,
  submissionSchema,
} from "@/components/booking/schema";
import { memoryLimiter, upstashLimiter } from "@/lib/rateLimit";

import { LeadsConfigError, parseLeadsConfig, type LeadDriver } from "./config";
import { deliverTo } from "./deliver";
import { SIGNATURE_HEADER } from "./drivers";
import { indianTime, leadEmail, leadJson } from "./format";
import { initials, maskPhone } from "./mask";
import { toLead } from "./toLead";

const VALUES = {
  parentName: "Test  Parent",
  phone: { country: "IN", number: "98765 43210" },
  pupilName: "Test Pupil",
  grade: "Grade 8",
  board: "CBSE",
  subjects: ["Physics", "Mathematics", "Physics"],
  challenge: "A test\nnote",
};
const submission = {
  ...VALUES,
  company: "",
  elapsedMs: MIN_FILL_MS,
  source: "/academic-team",
};
const lead = () => toLead({ ...VALUES, source: "/academic-team" });

const SECRET = "a-test-secret-of-32-characters!!";
const EMAIL = {
  RESEND_API_KEY: "re_test",
  LEADS_TO_EMAIL: "a@example.com, b@example.com",
  LEADS_FROM_EMAIL: "Test <leads@example.com>",
};
const WEBHOOK = {
  LEADS_WEBHOOK_URL: "https://example.com/hook",
  LEADS_WEBHOOK_SECRET: SECRET,
};
const production = (env: Record<string, string>) =>
  parseLeadsConfig({ NODE_ENV: "production", ...env });
const names = (env: Record<string, string>) =>
  parseLeadsConfig(env).drivers.map(({ name }) => name);

/* ------------------------------------------------------------------ setup */

let errors: string[];
const realFetch = globalThis.fetch;
const { error: realError } = console;
beforeEach(() => {
  errors = [];
  console.error = (...parts: unknown[]) => errors.push(parts.join(" "));
});
afterEach(() => {
  console.error = realError;
  globalThis.fetch = realFetch;
});

type Received = { headers: IncomingMessage["headers"]; body: string };

/** A webhook on this computer. Answers with `statuses` in turn, then 200. */
async function receiver(...statuses: number[]) {
  const received: Received[] = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    received.push({ headers: request.headers, body });
    response.writeHead(statuses[received.length - 1] ?? 200).end();
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const driver: LeadDriver = {
    name: "webhook",
    url: `http://localhost:${port}/hook?key=private`,
    secret: SECRET,
  };
  return { received, driver, close: () => server.close() };
}

const DEAD: LeadDriver = {
  name: "webhook",
  url: "http://localhost:1/hook?key=private",
  secret: SECRET,
};

/* ------------------------------------------------------------------ schema */

test("the form accepts a good request and refuses bad ones", () => {
  assert.ok(bookingSchema.safeParse(VALUES).success);
  for (const bad of [
    { parentName: " " },
    { phone: { country: "IN", number: "12345" } },
    { phone: { country: "IN", number: "" } },
    { grade: "Grade 5" },
    { subjects: [] },
    { subjects: ["History"] },
    { challenge: "x".repeat(501) },
  ])
    assert.ok(!bookingSchema.safeParse({ ...VALUES, ...bad }).success);
});

test("the server refuses bots and made-up pages", () => {
  assert.ok(submissionSchema.safeParse(submission).success);
  // Too quick is not refused: bookSession waits instead (WCAG 2.2.1).
  assert.ok(
    submissionSchema.safeParse({ ...submission, elapsedMs: MIN_FILL_MS - 1 })
      .success,
  );
  for (const bad of [
    { company: "Bot Ltd" },
    { elapsedMs: -1 },
    { source: "https://example.com" },
    { source: "/page?name=private" },
  ])
    assert.ok(!submissionSchema.safeParse({ ...submission, ...bad }).success);
});

/* -------------------------------------------------------------------- lead */

test("phone numbers become international, text one line, subjects unique", () => {
  const result = lead();
  assert.equal(result.phone, "+919876543210");
  assert.equal(result.parentName, "Test Parent");
  assert.equal(result.challenge, "A test note");
  assert.deepEqual(result.subjects, ["Physics", "Mathematics"]);

  const phone = (country: string, number: string) =>
    toLead({ ...VALUES, phone: { country, number }, source: "/" }).phone;
  assert.equal(phone("IN", "09876543210"), "+919876543210");
  assert.equal(phone("IN", "+44 20 7946 0958"), "+442079460958");
  assert.equal(phone("AE", "050 123 4567"), "+971501234567");
});

test("the e-mail has the form's labels, Indian time and no live HTML", () => {
  const { subject, text, html } = leadEmail({
    ...lead(),
    pupilName: "<b>Pupil</b>",
    submittedAt: "2027-01-12T20:00:00.000Z",
  });
  assert.equal(
    subject,
    "New exploration session request: <b>Pupil</b>, Grade 8",
  );
  assert.match(text, /^Parent's Full Name: Test Parent$/m);
  assert.match(text, /^WhatsApp \/ Mobile Number: \+919876543210$/m);
  assert.match(text, /^Submitted: 13 Jan 2027, 1:30 am IST$/m);
  assert.match(text, /^Page: \/academic-team$/m);
  assert.ok(!html.includes("<b>"));
});

test("time is shown in India, not where the server is", () => {
  assert.match(indianTime("2027-01-12T09:30:00Z"), /12 Jan 2027, 3:00.pm IST/);
});

test("the webhook has the form's labels and no spreadsheet formulas", () => {
  const { fields, source } = JSON.parse(
    leadJson({ ...lead(), pupilName: "=1+1" }),
  );
  assert.equal(source, "/academic-team");
  assert.equal(fields["Learner's Name"], "'=1+1");
  assert.equal(fields["WhatsApp / Mobile Number"], "+919876543210");
  assert.equal(Object.keys(fields).length, 7);
});

/* ---------------------------------------------------------------- settings */

test("LEADS_DRIVER picks the drivers", () => {
  assert.deepEqual(names({}), ["console"]);
  assert.deepEqual(names({ LEADS_DRIVER: "email", ...EMAIL }), ["email"]);
  assert.deepEqual(
    names({ LEADS_DRIVER: " Email, webhook,email", ...EMAIL, ...WEBHOOK }),
    ["email", "webhook"],
  );
  const [email] = production({ LEADS_DRIVER: "email", ...EMAIL }).drivers;
  assert.deepEqual(email.name === "email" && email.to, [
    "a@example.com",
    "b@example.com",
  ]);
});

test("production refuses settings that would lose leads", () => {
  const says = (env: Record<string, string>, message: RegExp) =>
    assert.throws(
      () => production(env),
      (error: Error) =>
        error instanceof LeadsConfigError && message.test(error.message),
    );
  says({}, /LEADS_DRIVER is not set/);
  says({ LEADS_DRIVER: "" }, /LEADS_DRIVER is not set/);
  says({ LEADS_DRIVER: "console" }, /only works in development/);
  says({ LEADS_DRIVER: "toString" }, /not a driver/);
  says({ LEADS_DRIVER: "email,fax", ...EMAIL }, /"fax" is not a driver/);
  says(
    { LEADS_DRIVER: "email" },
    /RESEND_API_KEY is not set[^]*LEADS_TO_EMAIL/,
  );
  says(
    { LEADS_DRIVER: "email", ...EMAIL, LEADS_TO_EMAIL: "nobody" },
    /LEADS_TO_EMAIL must be/,
  );
  says(
    { LEADS_DRIVER: "webhook", ...WEBHOOK, LEADS_WEBHOOK_SECRET: "short" },
    /LEADS_WEBHOOK_SECRET must be/,
  );
  says(
    {
      LEADS_DRIVER: "webhook",
      ...WEBHOOK,
      LEADS_WEBHOOK_URL: "http://example.com",
    },
    /LEADS_WEBHOOK_URL must be/,
  );
});

/* ---------------------------------------------------------------- delivery */

test("the webhook signature matches the exact body", async () => {
  const { received, driver, close } = await receiver();
  await deliverTo([driver], lead());
  close();

  const [{ headers, body }] = received;
  assert.equal(
    headers[SIGNATURE_HEADER.toLowerCase()],
    createHmac("sha256", SECRET).update(body).digest("hex"),
  );
  assert.equal(errors.length, 0);
});

test("a busy webhook is tried three times, a refusal once", async () => {
  const busy = await receiver(503, 429);
  await deliverTo([busy.driver], lead());
  busy.close();
  assert.equal(busy.received.length, 3);
  assert.equal(busy.received[0].body, busy.received[2].body);

  const refused = await receiver(401);
  await assert.rejects(deliverTo([refused.driver], lead()));
  refused.close();
  assert.equal(refused.received.length, 1);
});

test("several drivers: one success is enough, and the failure is logged", async () => {
  const { received, driver, close } = await receiver();
  await deliverTo([DEAD, driver], lead());
  close();
  assert.equal(received.length, 1);
  assert.match(errors[0], /partly delivered \(webhook: no connection\)/);
});

test("nothing delivered is an error, logged without personal details", async () => {
  // The server action logs this message.
  const log = await deliverTo([DEAD, DEAD], lead()).then(
    () => assert.fail("it must not succeed"),
    (error: Error) => error.message,
  );
  assert.match(log, /NOT DELIVERED/);
  assert.match(log, /\+91\*{6}3210/);
  for (const secret of ["98765", "Parent", "Pupil", "note", "key=", SECRET])
    assert.ok(!log.includes(secret), `the log contains "${secret}"`);
});

test("Resend gets the e-mail once, whatever the retries", async () => {
  const calls: [string, RequestInit][] = [];
  globalThis.fetch = async (url, init) => {
    calls.push([String(url), init!]);
    return new Response("{}", { status: calls.length === 1 ? 500 : 200 });
  };
  await deliverTo(
    production({ LEADS_DRIVER: "email", ...EMAIL }).drivers,
    lead(),
  );

  assert.equal(calls.length, 2);
  const keys = calls.map(
    ([, { headers }]) => (headers as Record<string, string>)["Idempotency-Key"],
  );
  assert.equal(keys[0], keys[1]);
  const body = JSON.parse(String(calls[0][1].body));
  assert.deepEqual(Object.keys(body), [
    "from",
    "to",
    "subject",
    "text",
    "html",
  ]);
});

test("a Google script gets the signature in the address and must confirm", async () => {
  const google: LeadDriver = {
    name: "webhook",
    url: "https://script.google.com/macros/s/x/exec",
    secret: SECRET,
  };
  let url = "";
  const answer = (text: string) => {
    globalThis.fetch = async (input) => {
      url = String(input);
      return new Response(text);
    };
  };
  answer('{"ok":true}');
  await deliverTo([google], lead());
  assert.match(url, /\?signature=[0-9a-f]{64}$/);

  answer("<html>Script function not found</html>");
  await assert.rejects(deliverTo([google], lead()));
});

/* ----------------------------------------------------------------- masking */

test("masking", () => {
  assert.equal(maskPhone("+919876541234"), "+91******1234");
  assert.equal(maskPhone("+12025550123"), "+1******0123");
  assert.equal(initials("asha devi Rao"), "A. D. R.");
});

/* -------------------------------------------------------------- rate limit */

test("the rate limit stops the sixth request of one visitor only", async () => {
  const limited = memoryLimiter();
  for (let i = 0; i < 5; i++) assert.equal(await limited("a"), false);
  assert.equal(await limited("a"), true);
  assert.equal(await limited("b"), false);
});

test("Upstash counts, and never sees the visitor's address", async () => {
  let count = 4;
  let sent = "";
  globalThis.fetch = async (_, init) => {
    sent = String(init!.body);
    return Response.json([{ result: ++count }, { result: 1 }]);
  };
  const limited = upstashLimiter("https://example.upstash.io", "token");
  assert.equal(await limited("203.0.113.7"), false);
  assert.equal(await limited("203.0.113.7"), true);
  assert.ok(!sent.includes("203.0.113.7"));
});
