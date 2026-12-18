// Shared by the form (client) and the server action.
import { isValidPhoneNumber, type CountryCode } from "libphonenumber-js";
import { z } from "zod";

import { booking } from "@/content/booking";

// No compiled validators: zod would otherwise test `new Function`, which the
// Content-Security-Policy blocks (lib/securityHeaders.ts), and report a
// violation on every page. The plain validators are plenty for one form.
z.config({ jitless: true });

const { fields } = booking;

export const NAME_MAX = 80;
export const CHALLENGE_MAX = 500;

const name = (message: string) =>
  z.string().trim().min(2, message).max(NAME_MAX, message);

const oneOf = (options: { value: string }[], message: string) =>
  z.string().refine((value) => options.some((o) => o.value === value), message);

export const bookingSchema = z.object({
  parentName: name(fields.parentName.errors.required),
  phone: z
    .object({ country: z.string().max(2), number: z.string().trim().max(30) })
    .superRefine(({ country, number }, context) => {
      const { required, invalid } = fields.phone.errors;
      if (!number) context.addIssue({ code: "custom", message: required });
      else if (!isValidPhoneNumber(number, country as CountryCode))
        context.addIssue({ code: "custom", message: invalid });
    }),
  pupilName: name(fields.pupilName.errors.required),
  grade: oneOf(fields.grade.options, fields.grade.errors.required),
  board: oneOf(fields.board.options, fields.board.errors.required),
  subjects: z
    .array(oneOf(fields.subjects.options, fields.subjects.errors.required))
    .min(1, fields.subjects.errors.required)
    .max(fields.subjects.options.length),
  challenge: z.string().trim().max(CHALLENGE_MAX),
});

export type BookingValues = z.infer<typeof bookingSchema>;
export type BookingField = keyof BookingValues;

/** On-screen order. */
export const FIELD_ORDER = Object.keys(bookingSchema.shape) as BookingField[];

/** Bots fill the form faster than this. */
export const MIN_FILL_MS = 3000;

/** What the form sends: the fields plus the bot checks and the page it was on. */
export const submissionSchema = bookingSchema.extend({
  /** Honeypot: people never see this field. */
  company: z.string().max(0),
  /** Time from opening to sending. Below MIN_FILL_MS the server only waits
   * (bookSession): a quick person is never refused (WCAG 2.2.1). */
  elapsedMs: z.number().min(0),
  /** From Turnstile, when it is set up. */
  turnstileToken: z.string().max(4096).optional(),
  source: z
    .string()
    .max(200)
    .regex(/^\/[^?#\s]*$/),
});

export type BookingResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<BookingField, string>>;
    };
