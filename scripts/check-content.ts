// npm run check:content
import { booking } from "../content/booking";
import * as home from "../content/home";
import * as navigation from "../content/navigation";
import { site } from "../content/site";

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
  "site.social",
  "booking.successTitle",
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

if (problems.length > 0) {
  console.error(`Content check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Content check passed.");
