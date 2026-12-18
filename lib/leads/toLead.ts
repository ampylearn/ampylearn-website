import { parsePhoneNumberWithError, type CountryCode } from "libphonenumber-js";

import type { BookingValues } from "@/components/booking/schema";

import type { Lead } from "./types";

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** `values` must have passed the booking schema. */
export const toLead = (values: BookingValues & { source: string }): Lead => ({
  id: crypto.randomUUID(),
  parentName: oneLine(values.parentName),
  phone: parsePhoneNumberWithError(
    values.phone.number,
    values.phone.country as CountryCode,
  ).number,
  pupilName: oneLine(values.pupilName),
  grade: values.grade,
  board: values.board,
  subjects: [...new Set(values.subjects)],
  challenge: oneLine(values.challenge),
  submittedAt: new Date().toISOString(),
  source: values.source,
});
