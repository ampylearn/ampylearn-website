import { z } from "zod";

export type LeadDriver =
  | { name: "console" }
  | { name: "email"; apiKey: string; to: string[]; from: string }
  | { name: "webhook"; url: string; secret: string };

export type LeadsConfig = { drivers: LeadDriver[] };

type Env = Record<string, string | undefined>;

const required = z
  .string({ error: "is not set" })
  .trim()
  .min(1, { error: "is not set", abort: true });

const isEmail = (text: string) => z.email().safeParse(text).success;
const list = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const emailEnv = z.object({
  RESEND_API_KEY: required,
  LEADS_TO_EMAIL: required.refine(
    (text) => list(text).length > 0 && list(text).every(isEmail),
    "must be an e-mail address, or several separated by commas",
  ),
  LEADS_FROM_EMAIL: required.refine(
    // "leads@site.com" or "AmpyLearn <leads@site.com>"
    (text) => isEmail(/<([^<>]+)>$/.exec(text)?.[1] ?? text),
    "must be an e-mail address",
  ),
});

const webhookEnv = z.object({
  LEADS_WEBHOOK_URL: required.refine((text) => {
    if (!URL.canParse(text)) return false;
    const { protocol, hostname } = new URL(text);
    return protocol === "https:" || hostname === "localhost";
  }, "must be an https:// address"),
  LEADS_WEBHOOK_SECRET: required.min(16, "must be at least 16 characters long"),
});

const PARSERS: Record<string, (env: Env) => LeadDriver> = {
  console: () => ({ name: "console" }),
  email: (env) => {
    const values = emailEnv.parse(env);
    return {
      name: "email",
      apiKey: values.RESEND_API_KEY,
      to: list(values.LEADS_TO_EMAIL),
      from: values.LEADS_FROM_EMAIL,
    };
  },
  webhook: (env) => {
    const values = webhookEnv.parse(env);
    return {
      name: "webhook",
      url: values.LEADS_WEBHOOK_URL,
      secret: values.LEADS_WEBHOOK_SECRET,
    };
  },
};

export class LeadsConfigError extends Error {
  constructor(problems: string[]) {
    super(
      [
        "Booking requests cannot be delivered. Fix these environment variables (see docs/LEADS-SETUP.md):",
        ...problems.map((problem) => `  - ${problem}`),
      ].join("\n"),
    );
    this.name = "LeadsConfigError";
  }
}

/** Reads LEADS_DRIVER ("email", "webhook", "email,webhook") and its settings. */
export function parseLeadsConfig(env: Env): LeadsConfig {
  const production = env.NODE_ENV === "production";
  const names = [
    ...new Set(list(env.LEADS_DRIVER ?? "").map((name) => name.toLowerCase())),
  ];
  if (names.length === 0 && !production) names.push("console");

  const problems: string[] = [];
  const drivers: LeadDriver[] = [];
  if (names.length === 0)
    problems.push('LEADS_DRIVER is not set: use "email", "webhook" or both');

  for (const name of names) {
    if (!Object.hasOwn(PARSERS, name)) {
      problems.push(`LEADS_DRIVER: "${name}" is not a driver`);
      continue;
    }
    if (name === "console" && production) {
      problems.push(
        'LEADS_DRIVER: "console" delivers to nobody, so it only works in development',
      );
      continue;
    }
    try {
      drivers.push(PARSERS[name](env));
    } catch (error) {
      if (!(error instanceof z.ZodError)) throw error;
      for (const { path, message } of error.issues)
        problems.push(`${path.join(".")} ${message}`);
    }
  }

  if (problems.length > 0) throw new LeadsConfigError(problems);
  return { drivers };
}
