import "server-only";

/** Everything stored about a booking request. Children's data: keep it minimal. */
export type Lead = {
  parentName: string;
  /** E.164, e.g. +919876543210 */
  phone: string;
  pupilName: string;
  grade: string;
  board: string;
  subjects: string[];
  challenge: string;
  /** ISO 8601 */
  submittedAt: string;
  /** Path of the page it was sent from. */
  source: string;
};

/** Throws if the lead could not be delivered. */
type LeadDriver = (lead: Lead) => Promise<void>;

const TIMEOUT_MS = 10_000;

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set (see .env.example)`);
  return value;
}

async function post(url: string, body: unknown, headers = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Lead delivery: HTTP ${response.status}`);
}

const consoleDriver: LeadDriver = async (lead) => {
  console.log("[lead]", JSON.stringify(lead, null, 2));
};

const email: LeadDriver = async (lead) => {
  await post(
    "https://api.resend.com/emails",
    {
      from: env("LEADS_FROM_EMAIL"),
      to: env("LEADS_TO_EMAIL"),
      subject: "New AmpyLearn booking request",
      text: Object.entries(lead)
        .map(([key, value]) => `${key}: ${[value].flat().join(", ")}`)
        .join("\n"),
    },
    { Authorization: `Bearer ${env("RESEND_API_KEY")}` },
  );
};

/** Stops a spreadsheet from running typed text as a formula. */
const asText = (value: string) =>
  /^[=+\-@\t]/.test(value) ? `'${value}` : value;

const webhook: LeadDriver = async (lead) => {
  await post(env("LEADS_WEBHOOK_URL"), {
    ...lead,
    parentName: asText(lead.parentName),
    pupilName: asText(lead.pupilName),
    challenge: asText(lead.challenge),
  });
};

const DRIVERS = { console: consoleDriver, email, webhook };

/** ⚠ The client has not chosen a destination yet: set LEADS_DRIVER. */
export async function deliverLead(lead: Lead) {
  const name =
    process.env.LEADS_DRIVER ||
    (process.env.NODE_ENV === "production" ? "" : "console");
  const driver = Object.hasOwn(DRIVERS, name)
    ? DRIVERS[name as keyof typeof DRIVERS]
    : undefined;
  // Never drop a lead silently.
  if (!driver) throw new Error(`LEADS_DRIVER "${name}" is not valid`);
  await driver(lead);
}
