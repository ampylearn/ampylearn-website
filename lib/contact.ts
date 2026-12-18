import { parsePhoneNumberFromString } from "libphonenumber-js/min";

import { site } from "@/content/site";

const { email, phone, whatsapp, address, hours } = site.contact;

/** False until the client supplies the first detail (content/site.ts). */
export const hasContactDetails =
  [email, phone, whatsapp, address, hours].some(Boolean) ||
  site.social.length > 0;

export const whatsappUrl = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}`;

/** "+911234567890" → "+91 12345 67890" */
export const readablePhone = (number: string) =>
  parsePhoneNumberFromString(number)?.formatInternational() ?? number;
