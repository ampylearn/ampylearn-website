"use server";

import { parsePhoneNumberWithError, type CountryCode } from "libphonenumber-js";
import { headers } from "next/headers";

import {
  FIELD_ORDER,
  submissionSchema,
  type BookingField,
  type BookingResult,
} from "@/components/booking/schema";
import { booking } from "@/content/booking";
import { deliverLead } from "@/lib/leads";
import { isRateLimited } from "@/lib/rateLimit";

const { messages } = booking;

/** Anything else is zod's own wording, not meant for parents. */
const OUR_MESSAGES = new Set(
  Object.values(booking.fields).flatMap((field) =>
    "errors" in field ? Object.values<string>(field.errors) : [],
  ),
);

const oneLine = (text: string) => text.replace(/\s+/g, " ");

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

  try {
    const forwarded = (await headers()).get("x-forwarded-for");
    if (isRateLimited(forwarded?.split(",")[0].trim() || "unknown"))
      return { ok: false, message: messages.tooMany };

    const { parentName, pupilName, phone, grade, board, subjects } =
      parsed.data;
    await deliverLead({
      parentName: oneLine(parentName),
      phone: parsePhoneNumberWithError(
        phone.number,
        phone.country as CountryCode,
      ).number,
      pupilName: oneLine(pupilName),
      grade,
      board,
      subjects: [...new Set(subjects)],
      challenge: oneLine(parsed.data.challenge),
      submittedAt: new Date().toISOString(),
      source: parsed.data.source,
    });
    return { ok: true };
  } catch (error) {
    console.error("[lead] not delivered:", error);
    return { ok: false, message: messages.failed };
  }
}
