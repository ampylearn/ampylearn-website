// npm run check:team-source [-- path/to/file.docx]
// Compares content/team.ts with the client's Word document, in both directions.
import { team } from "../content/team.ts";
import {
  DOCX as DEFAULT_DOCX,
  docxParagraphs,
  requireFile,
} from "./lib/sources.mjs";

const DOCX = process.argv[2] ?? DEFAULT_DOCX;
requireFile(DOCX);
const normalise = (text) => text.replace(/\s+/g, " ").trim();
const paragraphs = docxParagraphs(DOCX);

/* ------------------------------------------------------- collect the content */

// Not from the document: `page` is its file name + UI labels, `cta` is Home copy.
// Nor is `hero.highlights`, which the client added later.
const NOT_FROM_DOCUMENT = new Set(["page", "cta"]);
const content = Object.fromEntries(
  Object.entries(team).filter(([key]) => !NOT_FROM_DOCUMENT.has(key)),
);

// Repeats of text stored elsewhere: must be in the document, but must not hide
// a gap in the main copy.
const REPEATS = new Set(["challengeExamples", "closingTriadParts", "countUp"]);

const strings = [];
(function collect(value, path, repeat) {
  if (typeof value === "string")
    strings.push({ path, text: normalise(value), repeat });
  else if (value && typeof value === "object")
    for (const [key, child] of Object.entries(value))
      if (key !== "id" && key !== "highlights")
        collect(child, `${path}.${key}`, repeat || REPEATS.has(key));
})(content, "team", false);

/* ------------------------------------------------------------------ compare */

const problems = [];

// 1. Everything in the content is in the document.
for (const { path, text } of strings)
  if (!paragraphs.some((paragraph) => paragraph.includes(text)))
    problems.push(`${path}: not in the document: "${text}"`);

for (const { id, sourceNumber, title } of content.parentsChoose.items)
  if (!paragraphs.some((p) => p.startsWith(`${sourceNumber}. ${title}`)))
    problems.push(`${id}: the document does not number it ${sourceNumber}`);

// 2. Everything in the document is in the content. Longest strings first, so a
// short one never breaks up a longer one.
const mainCopy = strings
  .filter(({ repeat }) => !repeat)
  .map(({ text }) => text)
  .sort((a, b) => b.length - a.length);

for (const paragraph of paragraphs) {
  let rest = paragraph.replace(/^\d+\. /, "");
  for (const text of mainCopy) rest = rest.replaceAll(text, " ");
  // Left over by design: emoji bullets, "→" joins and "·" separators.
  rest = normalise(rest.replace(/[\p{Extended_Pictographic}‍️→·]/gu, " "));
  if (rest) problems.push(`missing from content: "${rest}"`);
}

if (problems.length > 0) {
  console.error(`Team source check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `Team source check passed: ${strings.length} strings, ${paragraphs.length} paragraphs.`,
);
