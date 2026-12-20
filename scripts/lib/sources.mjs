// Reads the client's source documents in brand-source/. Used by
// check-team-source.mjs and audit-content.mjs.
import { existsSync, readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

export const PDF = "brand-source/AmpyLearn Website content.pdf";
export const DOCX = "brand-source/Meet the AmpyLearn Academic Team.docx";

export function requireFile(path) {
  if (existsSync(path)) return;
  console.error(
    `"${path}" is missing.\nCopy the client's original file there and run this again.`,
  );
  process.exit(1);
}

/** Reads one file out of a zip, using the zip's central directory. */
function unzipEntry(zip, wanted, label) {
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (end === -1) throw new Error(`${label} is not a .docx file`);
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
  throw new Error(`${wanted} not found in ${label}`);
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (text) =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex, dec, name) =>
    name
      ? (ENTITIES[name] ?? whole)
      : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)),
  );
const squash = (text) => text.replace(/\s+/g, " ").trim();

/** 2026-12-20: wording the client changed after writing the documents. */
const DOCX_CHANGES = [
  [
    "some of India's most respected institutions: IIT (BHU) Varanasi, Miranda House and the University of Delhi, Banaras Hindu University, and leading state universities.",
    "India's most renowned universities: IITs, NITs, BITs and top universities.",
  ],
  [
    "your child's personalised, one-on-one AmpyLearn sessions",
    "your Child's Personalised One-to-One Interactive AmpyLearn Sessions",
  ],
  [
    "Educators who were learners recently.",
    "Educators who were Enthusiastic Learners Recently.",
  ],
  ["focused on one child: yours.", "focused on one child: Yours."],
];
const withDocxChanges = (text) =>
  DOCX_CHANGES.reduce(
    (result, [from, to]) =>
      result.replace(/[‘’]/g, "'").includes(from)
        ? result.replace(/[‘’]/g, "'").replace(from, to)
        : result,
    text,
  );

/** The Word document's paragraphs, as plain text, in order. */
export function docxParagraphs(path = DOCX) {
  return unzipEntry(readFileSync(path), "word/document.xml", path)
    .split("</w:p>")
    .map((xml) =>
      squash(
        decode(
          xml.replace(/<w:(?:br|cr|tab)\b[^>]*>/g, " ").replace(/<[^>]*>/g, ""),
        ),
      ),
    )
    .filter(Boolean)
    .map(withDocxChanges);
}

/** Changes the client asked for after the PDF was written. */
const UPDATES = {
  // 2026-12-19: the company's new name
  oldName: "Learns Excellence Education Private Limited",
  newName: "AMPYLEARN EXCELLENCE PRIVATE LIMITED",
  // 2026-12-20: what an Educator is
  oldEducator:
    "Every mentor carries the title Ed. (Educator), signifying a dedicated guide whose focus is",
  newEducator: "Every Educator is a dedicated guide whose focus is",
  // 2026-12-19: a new paragraph in the hero
  heroParagraph:
    "Every child learns differently—and at AmpyLearn, they never have to learn alone. What if your child actually looked forward to studying? Our 1-on-1 live virtual e-learning platform for Grades 6 through 12 goes beyond standard classes to build a learning space designed just for them. We pinpoint hidden learning gaps, craft a personalized roadmap and learning module, and thoughtfully match your child with a mentor who aligns with their mindset—creating a safe, judgment-free space where hesitation disappears and no doubt goes unasked. Because when the fear of learning fades, curiosity takes over—building lasting confidence, helping your child fall in love with learning, and amplifying their academic growth in a way you can truly be proud of.",
};

/** 2026-12-19: "pupil" is now "learner" everywhere. */
const pupilToLearner = (line) =>
  line
    .replace("learners Pupils", "students Learners")
    .replaceAll("Pupil", "Learner")
    .replaceAll("pupil", "learner");

function withUpdates(lines) {
  const from = lines.indexOf("Sub-headline:") + 1;
  const to = lines.indexOf("Primary Call-to-Action Button:");
  if (from === 0 || to < from) throw new Error("Hero paragraph not found");
  return lines
    .toSpliced(from, to - from, UPDATES.heroParagraph)
    .map((line) =>
      pupilToLearner(
        line
          .replaceAll(UPDATES.oldName, UPDATES.newName)
          .replace(UPDATES.oldEducator, UPDATES.newEducator),
      ),
    );
}

/** The PDF's text with UPDATES applied, line by line, without the "-- 1 of 7 --" page markers. */
export async function pdfLines(path = PDF) {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: readFileSync(path) });
  try {
    const { text } = await parser.getText();
    return withUpdates(
      text
        .split("\n")
        .map((line) => squash(line))
        .filter((line) => line && !/^-- \d+ of \d+ --$/.test(line)),
    );
  } finally {
    await parser.destroy();
  }
}
