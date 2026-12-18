// npm run check:team-source [-- path/to/file.docx]
// Compares content/team.ts with the client's Word document, in both directions.
import { existsSync, readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { team } from "../content/team.ts";

const DOCX =
  process.argv[2] ?? "brand-source/Meet the AmpyLearn Academic Team.docx";

if (!existsSync(DOCX)) {
  console.error(
    `Team source check failed: "${DOCX}" is missing.\nCopy the client's Word document there and run this again.`,
  );
  process.exit(1);
}

/* ------------------------------------------------------------ read the docx */

/** Reads one file out of a zip, using the zip's central directory. */
function unzipEntry(zip, wanted) {
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (end === -1) throw new Error(`${DOCX} is not a .docx file`);
  let at = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0; left--) {
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const nameLength = zip.readUInt16LE(at + 28);
    const local = zip.readUInt32LE(at + 42);
    const name = zip.toString("utf8", at + 46, at + 46 + nameLength);
    if (name === wanted) {
      const start =
        local +
        30 +
        zip.readUInt16LE(local + 26) +
        zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      return (method === 0 ? data : inflateRawSync(data)).toString("utf8");
    }
    at +=
      46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`${wanted} not found in ${DOCX}`);
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (text) =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex, dec, name) =>
    name
      ? (ENTITIES[name] ?? whole)
      : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)),
  );
const normalise = (text) => text.replace(/\s+/g, " ").trim();

const paragraphs = unzipEntry(readFileSync(DOCX), "word/document.xml")
  .split("</w:p>")
  .map((xml) =>
    normalise(
      decode(
        xml.replace(/<w:(?:br|cr|tab)\b[^>]*>/g, " ").replace(/<[^>]*>/g, ""),
      ),
    ),
  )
  .filter(Boolean);

/* ------------------------------------------------------- collect the content */

// Not from the document: `page` is its file name + UI labels, `cta` is Home copy.
const NOT_FROM_DOCUMENT = new Set(["page", "cta"]);
const content = Object.fromEntries(
  Object.entries(team).filter(([key]) => !NOT_FROM_DOCUMENT.has(key)),
);

// Repeats of text stored elsewhere: must be in the document, but must not hide
// a gap in the main copy.
const REPEATS = new Set([
  "institutions",
  "challengeExamples",
  "closingTriadParts",
  "countUp",
]);

const strings = [];
(function collect(value, path, repeat) {
  if (typeof value === "string")
    strings.push({ path, text: normalise(value), repeat });
  else if (value && typeof value === "object")
    for (const [key, child] of Object.entries(value))
      if (key !== "id")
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
