// npm run check:content
import { existsSync } from "node:fs";

import { isValidPhoneNumber } from "libphonenumber-js";

import { booking } from "../content/booking";
import * as home from "../content/home";
import { legalDocs } from "../content/legal";
import * as navigation from "../content/navigation";
import { site } from "../content/site";
import { system } from "../content/system";
import { team } from "../content/team";
import type { Segment } from "../content/types";
import { routes } from "../lib/routes";

const problems: string[] = [];

/* Counts */
const { fields } = booking;
const counts: [name: string, actual: number, expected: number][] = [
  ["challenges", home.challenges.items.length, 5],
  ["steps", home.steps.items.length, 3],
  ["program bands", home.programs.bands.length, 3],
  ["faqs", home.faqs.items.length, 5],
  ["teams", home.educators.teams.length, 3],
  ["grade options", fields.grade.options.length, 7],
  ["board options", fields.board.options.length, 5],
  ["subject options", fields.subjects.options.length, 5],
  ["team institutions", team.hero.institutions.length, 4],
  ["team achievements", team.excellence.items.length, 10],
  ["team curricula", team.experience.curricula.items.length, 5],
  ["team examinations", team.experience.examinations.items.length, 4],
  ["team closing triad parts", team.experience.closingTriadParts.length, 3],
  ["team parent reasons", team.parentsChoose.items.length, 4],
  ["team curious items", team.curious.items.length, 5],
];
for (const [name, actual, expected] of counts) {
  if (actual !== expected)
    problems.push(`${name}: expected ${expected}, found ${actual}`);
}

/* No placeholders or empty values, except what the client still owes us */
const MAY_BE_EMPTY = new Set([
  "site.contact.email",
  "site.contact.phone",
  "site.contact.whatsapp",
  "site.contact.address",
  "site.contact.hours",
  "site.contact.mapUrl",
  "site.social",
  "booking.successTitle",
  "booking.successMessage",
]);

function walk(value: unknown, path: string) {
  const empty =
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0);

  if (empty) {
    if (!MAY_BE_EMPTY.has(path)) problems.push(`${path}: empty`);
  } else if (typeof value === "string") {
    if (/lorem|todo/i.test(value)) problems.push(`${path}: placeholder text`);
  } else if (typeof value === "object") {
    for (const [key, child] of Object.entries(value as object))
      walk(child, `${path}.${key}`);
  }
}
walk({ ...home }, "home");
walk({ ...navigation }, "navigation");
walk(site, "site");
walk(booking, "booking");
walk(team, "team");
walk(system, "system");

/* Things that must stay in step with each other */
for (const item of [...home.challenges.items, ...home.steps.items]) {
  if (!item.title.endsWith(`${item.number}: ${item.shortTitle}`))
    problems.push(`${item.id}: shortTitle does not match title`);
}
for (const word of home.hero.headlineHighlights) {
  if (!home.hero.headline.includes(word))
    problems.push(`hero: "${word}" is not in the headline`);
}
if (
  !home.parentsChoose.paragraphs[0].includes(
    home.parentsChoose.emphasisSentence,
  )
)
  problems.push("parentsChoose: emphasisSentence is not in paragraph 1");

const bandGrades = home.programs.bands.flatMap((band) => band.gradeOptions);
const formGrades = fields.grade.options.map((option) => option.value);
if (bandGrades.join() !== formGrades.join())
  problems.push("program bands and the booking form list different grades");

const sections: { anchor: string }[] = [
  home.challenges,
  home.educators,
  home.steps,
  home.programs,
  home.faqs,
];
for (const { href } of navigation.navItems) {
  if (
    href.startsWith("/#") &&
    !sections.some(({ anchor }) => href === `/#${anchor}`)
  )
    problems.push(`navigation: ${href} has no section`);
}

/* Academic team */
const textOf = (segments: Segment[]) =>
  segments.map(({ text }) => text).join("");

const { hero: teamHero, excellence, experience } = team;

const paragraph1 = textOf(experience.paragraph1);
for (const phrase of experience.challengeExamples) {
  if (!paragraph1.includes(phrase))
    problems.push(`team.experience: "${phrase}" is not in paragraph 1`);
}
if (experience.closingTriadParts.join(" ") !== experience.closingTriad)
  problems.push("team.experience: closingTriadParts do not match closingTriad");

for (const { id, claim, benefit, countUp = [] } of excellence.items) {
  const claimText = textOf(claim);
  for (const number of countUp) {
    if (!claimText.includes(number))
      problems.push(`${id}: countUp "${number}" is not in the claim`);
  }
  if (claimText.includes("→")) problems.push(`${id}: claim contains "→"`);
  if (!benefit.endsWith("."))
    problems.push(`${id}: benefit does not end with "."`);
}

const introParagraph = teamHero.paragraphs[1];
const named = teamHero.institutions.slice(0, -1).join(", ");
const unnamed = teamHero.institutions.at(-1);
if (
  introParagraph.find(({ strong }) => strong)?.text !== named ||
  !textOf(introParagraph).includes(`${named}, and ${unnamed}.`)
)
  problems.push("team.hero: institutions do not match paragraph 2");

if (!booking.successTitle && !booking.successMessage)
  problems.push("booking: set successTitle or successMessage");

/* Contact details, once the client supplies them */
const { email, phone, whatsapp, address, mapUrl } = site.contact;
const isHttps = (url: string) =>
  URL.canParse(url) && new URL(url).protocol === "https:";

if (email !== null && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
  problems.push(`site.contact.email: "${email}" is not an e-mail address`);
for (const [name, number] of Object.entries({ phone, whatsapp })) {
  if (
    number !== null &&
    !(/^\+\d+$/.test(number) && isValidPhoneNumber(number))
  )
    problems.push(
      `site.contact.${name}: "${number}" is not a valid number like +911234567890`,
    );
}
if (mapUrl !== null && !isHttps(mapUrl))
  problems.push("site.contact.mapUrl: not an https:// link");
if (mapUrl !== null && address === null)
  problems.push("site.contact.mapUrl: only shows together with an address");
for (const { platform, url } of site.social) {
  if (!isHttps(url))
    problems.push(`site.social: the ${platform} link is not https://`);
}

/* Legal pages: all of the client's text, or none */
const PLACEHOLDER = /lorem|todo|\[insert|\bXX+\b/i;
/** Pages the client's text may link to. */
const INTERNAL_LINKS = new Set([
  "/",
  "/academic-team",
  "/book",
  "/contact",
  ...legalDocs.map(({ slug }) => `/${slug}`),
]);

for (const doc of legalDocs) {
  const { slug, status, lastUpdated, intro, sections } = doc;
  const fail = (message: string) => problems.push(`legal/${slug}: ${message}`);

  if (status === "pending") {
    if (intro.length > 0 || sections.length > 0 || lastUpdated !== null)
      fail('has text or a date, but its status is still "pending"');
    continue;
  }

  if (sections.length === 0) fail('is "ready" without any sections');
  if (lastUpdated !== null && !/^\d{4}-\d{2}-\d{2}$/.test(lastUpdated))
    fail(`lastUpdated "${lastUpdated}" is not like 2027-01-31`);

  const ids = new Set<string>();
  for (const { id, heading, blocks } of sections) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id))
      fail(`section id "${id}" is not a unique, lower-case word-with-dashes`);
    ids.add(id);
    if (!heading.trim()) fail(`section "${id}" has no heading`);
    if (blocks.length === 0) fail(`section "${id}" has no text`);
  }

  const texts = [
    ...sections.map(({ heading }) => heading),
    ...[...intro, ...sections.flatMap(({ blocks }) => blocks)].flatMap(
      (block) => ("items" in block ? block.items : block.text),
    ),
  ];
  for (const text of texts) {
    if (!text.trim()) fail("has an empty text or list item");
    if (PLACEHOLDER.test(text)) fail(`placeholder text: "${text}"`);
    for (const [, url] of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
      if (!INTERNAL_LINKS.has(url.replace(/#.*/, "")))
        fail(`links to ${url}, which is not a page of this site`);
    }
  }
}

/* Share images: lib/routes.ts says which pages have their own */
for (const { path, shareImage } of routes) {
  const folder = path === "/" ? "app/(home)" : `app${path}`;
  if (existsSync(`${folder}/opengraph-image.tsx`) !== Boolean(shareImage))
    problems.push(
      `${path}: shareImage in lib/routes.ts does not match ${folder}/opengraph-image.tsx`,
    );
}

if (problems.length > 0) {
  console.error(`Content check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Content check passed.");
console.log(
  `Legal pages: ${legalDocs
    .map(({ slug, status }) => `${slug.replace("-policy", "")} (${status})`)
    .join(", ")}`,
);

// Before going live: --strict, or any build server.
if (
  (process.argv.includes("--strict") || process.env.CI) &&
  !booking.successApproved
)
  console.warn(
    "\n⚠ Booking success message not yet approved by the client.\n  It is temporary: see successMessage in content/booking.ts.\n",
  );
