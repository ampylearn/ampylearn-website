import { parsePhoneNumberFromString } from "libphonenumber-js";

import type { Lead } from "./types";

/** "+919876541234" → "+91******1234" */
export function maskPhone(phone: string) {
  const code = parsePhoneNumberFromString(phone)?.countryCallingCode;
  return `${code ? `+${code}` : ""}******${phone.slice(-4)}`;
}

/** "Asha Rao" → "A. R." */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${[...word][0].toUpperCase()}.`)
    .join(" ");

/** What production logs may say about a lead. Never the typed note. */
export const maskLead = (lead: Lead) => ({
  id: lead.id,
  parent: initials(lead.parentName),
  phone: maskPhone(lead.phone),
  pupil: initials(lead.pupilName),
  submittedAt: lead.submittedAt,
  source: lead.source,
});
