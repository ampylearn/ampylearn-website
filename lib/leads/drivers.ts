import { createHmac } from "node:crypto";

import type { LeadDriver } from "./config";
import { leadEmail, leadJson } from "./format";
import { post } from "./post";
import type { Lead } from "./types";

export const SIGNATURE_HEADER = "X-AmpyLearn-Signature";

/** HMAC-SHA256 of the exact body, in hex. */
export const sign = (body: string, secret: string) =>
  createHmac("sha256", secret).update(body, "utf8").digest("hex");

type Driver<Name extends LeadDriver["name"]> = Extract<
  LeadDriver,
  { name: Name }
>;

async function sendEmail(lead: Lead, { apiKey, to, from }: Driver<"email">) {
  await post(
    "https://api.resend.com/emails",
    JSON.stringify({ from, to, ...leadEmail(lead) }),
    {
      Authorization: `Bearer ${apiKey}`,
      "Idempotency-Key": lead.id, // a retry never sends a second e-mail
    },
  );
}

async function sendWebhook(lead: Lead, { url, secret }: Driver<"webhook">) {
  const body = leadJson(lead);
  const signature = sign(body, secret);

  const target = new URL(url);
  const google = target.hostname === "script.google.com";
  // Google Apps Script cannot read headers.
  if (google) target.searchParams.set("signature", signature);

  const reply = await post(target.href, body, {
    [SIGNATURE_HEADER]: signature,
  });
  // It also answers 200 when the script has failed: see docs/LEADS-SETUP.md.
  if (google && !/"ok"\s*:\s*true/.test(reply))
    throw new Error("the Google script did not confirm the lead");
}

/** Throws if the lead did not arrive. */
export async function send(lead: Lead, driver: LeadDriver) {
  switch (driver.name) {
    case "console":
      // Development only: config.ts refuses it in production.
      return console.log("[lead]", JSON.stringify(lead, null, 2));
    case "email":
      return sendEmail(lead, driver);
    case "webhook":
      return sendWebhook(lead, driver);
  }
}
