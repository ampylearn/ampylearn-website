"use server";

import { headers } from "next/headers";

import {
  FIELD_ORDER,
  MIN_FILL_MS,
  submissionSchema,
  type BookingField,
  type BookingResult,
} from "@/components/booking/schema";
import { booking } from "@/content/booking";
import { deliverLead, toLead } from "@/lib/leads";
import { isRateLimited } from "@/lib/rateLimit";
import { isHuman } from "@/lib/turnstile";

const { messages } = booking;

/** Anything else is zod's own wording, not meant for parents. */
const OUR_MESSAGES = new Set(
  Object.values(booking.fields).flatMap((field) =>
    "errors" in field ? Object.values<string>(field.errors) : [],
  ),
);

/** `input` comes from the browser: never trust its type. */
export async function bookSession(input: unknown): Promise<BookingResult> {
  const parsed = submissionSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<BookingField, string>> = {};
    for (const { path, message } of parsed.error.issues) {
      const field = path[0] as BookingField;
      if (FIELD_ORDER.includes(field))
        fieldErrors[field] ??= OUR_MESSAGES.has(message)
          ? message
          : messages.invalid;
    }
    // No field to blame: a bot check failed. Say so, in case it is a person.
    return Object.keys(fieldErrors).length > 0
      ? { ok: false, message: messages.invalid, fieldErrors }
      : { ok: false, message: messages.failed };
  }

  // Faster than people usually are: no error, which could block a real parent
  // (the form already waits on its side). Make up the time instead, then the
  // checks below (rate limit, bot check) decide.
  const tooFast = MIN_FILL_MS - parsed.data.elapsedMs;
  if (tooFast > 0)
    await new Promise((resolve) =>
      setTimeout(resolve, Math.min(tooFast, MIN_FILL_MS)),
    );

  try {
    const forwarded = (await headers()).get("x-forwarded-for");
    const ip = forwarded?.split(",")[0].trim();
    if (await isRateLimited(ip || "unknown"))
      return { ok: false, message: messages.tooMany };
    if (!(await isHuman(parsed.data.turnstileToken, ip)))
      return { ok: false, message: messages.failed };

    await deliverLead(toLead(parsed.data));
    return { ok: true };
  } catch (error) {
    // Our own errors only: none contains personal details.
    console.error("[lead]", error instanceof Error ? error.message : "failed");
    return { ok: false, message: messages.failed };
  }
}
