import { booking } from "@/content/booking";

import type { Lead } from "./types";

const { fields } = booking;

/** The form's own labels, in the form's order. */
export const leadFields = (lead: Lead): [label: string, value: string][] => [
  [fields.parentName.label, lead.parentName],
  [fields.phone.label, lead.phone],
  [fields.pupilName.label, lead.pupilName],
  [fields.grade.label, lead.grade],
  [fields.board.label, lead.board],
  [fields.subjects.label, lead.subjects.join(", ")],
  [fields.challenge.label, lead.challenge],
];

/** "2027-01-12T09:30:00Z" → "12 Jan 2027, 3:00 pm IST" */
export const indianTime = (iso: string) =>
  `${new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso))} IST`;

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.codePointAt(0)};`);

export function leadEmail(lead: Lead) {
  const rows = [
    ...leadFields(lead),
    ["Submitted", indianTime(lead.submittedAt)],
    ["Page", lead.source],
  ];
  const cell = "padding:10px 14px;border:1px solid #e2ebf8;text-align:left;";

  return {
    subject: `New exploration session request: ${lead.pupilName}, ${lead.grade}`,
    text: rows.map(([label, value]) => `${label}: ${value || "-"}`).join("\n"),
    html: [
      '<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;color:#032778">',
      ...rows.map(
        ([label, value]) =>
          `<tr><th style="${cell}background:#f4f8ff;vertical-align:top">${escapeHtml(label)}</th><td style="${cell}">${escapeHtml(value || "-")}</td></tr>`,
      ),
      "</table>",
    ].join(""),
  };
}

/** Stops a spreadsheet from running typed text as a formula. */
const asText = (value: string) =>
  /^[=+\-@\t]/.test(value) ? `'${value}` : value;

export function leadJson(lead: Lead) {
  const typed = new Set([lead.parentName, lead.pupilName, lead.challenge]);
  return JSON.stringify({
    id: lead.id,
    submittedAt: lead.submittedAt,
    source: lead.source,
    fields: Object.fromEntries(
      leadFields(lead).map(([label, value]) => [
        label,
        typed.has(value) ? asText(value) : value,
      ]),
    ),
  });
}
