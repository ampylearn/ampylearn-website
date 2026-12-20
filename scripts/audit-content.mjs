// npm run audit:content (after npm run build)
//
// Proves that the site shows all of the client's copy, exactly, and nothing
// invented. Two directions:
//   A. source → site: every sentence of the PDF is on / (with the booking
//      form), every sentence of the Word document is on /academic-team.
//   B. site → source: every visible sentence on every page is in a source
//      document or is a listed UI label. Every number is in a source.
// Writes audit-report.md; exits 1 on anything missing, invented or unexplained.
//
// AUDIT_URL=http://localhost:3000 audits a server that is already running.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

import { chromium } from "@playwright/test";

import { booking } from "../content/booking.ts";
import { navCta, navItems } from "../content/navigation.ts";
import { system } from "../content/system.ts";
import { team } from "../content/team.ts";
import {
  DOCX,
  PDF,
  docxParagraphs,
  pdfLines,
  requireFile,
} from "./lib/sources.mjs";

requireFile(PDF);
requireFile(DOCX);

const SELF_TEST = process.argv.includes("--self-test");

/* --------------------------------------------------------------- normalise */

/** Both sides go through this: only differences in content remain. */
export function normalise(text) {
  return (
    text
      .normalize("NFC")
      .replace(/[   ]/g, " ")
      .replace(/[‘’‚′]/g, "'")
      .replace(/[“”„″]/g, '"')
      .replace(/--/g, "—")
      .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
      .replace(/→/g, " ")
      .replace(/©\s*\d{4}/g, "© year")
      .replace(/\s+/g, " ")
      .trim()
      // The "*" after a required field's label is a visual marker.
      .replace(/ \*$/, "")
      // Case: CSS uppercases some labels, and innerText returns it that way.
      .toLowerCase()
  );
}

/** Sentences, roughly: splitting finer than needed only makes it stricter. */
function sentences(text) {
  return text
    .split(/(?<=[.!?])\s+(?=["'(]?[A-Z0-9])/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/* ------------------------------------------------- A: the source sentences */

// The PDF describes the page: these lines are its structure, not copy.
const PDF_LABELS = [
  /^AmpyLearn (--|—) Master Website Content$/,
  /^Package \(Launch Edition\)$/,
  /^(Headline|Sub-headline|Section Title|Section Intro|Body Copy|Closing Quote|Sub-text|Primary Button|Primary Call-to-Action Button)\s*:$/,
  /^Micro-Trust Line \(Right below the button\):$/,
  /^Footer Legal Notice & Compliance:$/,
];

async function pdfSentences() {
  const lines = await pdfLines();
  // Paragraphs: a label or a section heading ends one.
  const blocks = [];
  let current = [];
  let skipping = false;
  const flush = () => {
    if (current.length && !skipping) blocks.push(current.join(" "));
    current = [];
    skipping = false;
  };
  for (const raw of lines) {
    const line = raw.replace(/^[●••]\s*/, "");
    if (PDF_LABELS.some((label) => label.test(line))) {
      flush();
      continue;
    }
    // "3. Why Parents Naturally…": a section heading of the document.
    // ("1. Step 1: …" is copy.)
    if (/^\d+\. (?!Step \d)/.test(line)) {
      flush();
      skipping = true; // up to the next label
      current.push(line);
      continue;
    }
    // A new bullet item starts a new paragraph.
    if (
      raw !== line ||
      /^(What Happens to Your Learner|The AmpyLearn Solution|Challenge \d|Ampy [A-Z]\w+ Team|Grades \d|Step \d|\d\. Step)/.test(
        line,
      ) ||
      /\?$/.test(current.at(-1) ?? "") ||
      /^(\[|© )/.test(line)
    )
      flush();
    current.push(line);
  }
  flush();

  const out = [];
  for (const block of blocks) {
    // The form section: field labels, then their specification in brackets.
    if (/^\(When a parent clicks/.test(block)) continue;
    const field = block.match(
      /^(.+?) \((Text input|Number input[^)]*|Dropdown: (.+)|Checkbox \/ Multiple Selection: (.+))\)$/,
    );
    if (field) {
      out.push({ text: field[1], where: "booking form" });
      for (const option of (field[3] ?? field[4] ?? "")
        .split(/,\s*|\s\/\s/)
        .filter(Boolean))
        out.push({ text: option.trim(), where: `booking form: ${field[1]}` });
      continue;
    }
    const question = block.match(
      /^(One Quick Question \(Optional\)): "(.+?)" \(Text area[^)]*\)$/,
    );
    if (question) {
      out.push({ text: question[1], where: "booking form" });
      out.push({ text: question[2], where: "booking form" });
      continue;
    }
    const submit = block.match(/^Submit Button: (.+)$/);
    if (submit) {
      out.push({ text: submit[1], where: "booking form" });
      continue;
    }
    // [Privacy Policy] | [Terms & Conditions] | …
    if (/^\[.+\]( \| \[.+\])*$/.test(block)) {
      for (const link of block.split("|"))
        out.push({
          text: link.replace(/[[\]]/g, "").trim(),
          where: "footer links",
        });
      continue;
    }
    // The document numbers challenges and steps; the site shows the number as
    // a decorative numeral, so only the title must match.
    const text = block
      .replace(/^\d\. (?=Step \d)/, "")
      .replace(/^(Challenge|Step) \d: /, "")
      .replace(/^["“](.+)["”]$/, "$1");
    for (const sentence of sentences(text))
      out.push({ text: sentence, where: block.slice(0, 60) });
  }
  return out;
}

function docxSentences() {
  const out = [];
  for (const paragraph of docxParagraphs()) {
    // "1. Educators who…": the document's numbers (1, 2, 3, 5) are not copy.
    const text = paragraph.replace(/^\d\. /, "");
    for (const sentence of sentences(text))
      out.push({ text: sentence, where: paragraph.slice(0, 60) });
  }
  return out;
}

/* ------------------------------------------------------ allowed UI labels */

const strings = (value) =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(strings)
      : [];

// Short UI labels allowed by CLAUDE.md. Not client copy, so they cannot be in
// a source document. Anything else on the site must be.
const UI_LABELS = [
  ...navItems.map(({ label }) => label),
  navCta,
  ...strings(system),
  ...strings(booking.ui),
  ...strings(booking.messages),
  ...Object.values(booking.fields).flatMap((field) =>
    strings(field.errors ?? {}),
  ),
  team.page.navLabel,
  // Added by the client on 2026-12-20:
  team.page.homeHeading,
  team.page.welcome,
  ...team.hero.highlights,
  // The formulas on the subjects' icons
  "E=mc2",
  "H2O",
  "∫",
  "dx",
  "Length", // the pendulum simulation's slider
  "(required)", // screen readers, after the subjects label
  "Skip",
  "Skip to content",
  "Loading AmpyLearn",
  "Last updated:",
  "On this page",
  "Copy",
  "Copied",
  "Chat on WhatsApp",
  "Call",
  "Email",
  "Open in Maps",
  "Pause animations",
  "Back to home",
  "Try again",
  "Menu",
  // Placeholder while the client's text is pending (Prompts 22–23).
  "Content coming soon.",
];
const ALLOWED = new Set(UI_LABELS.map(normalise));

// ⚠ Shown after a booking: temporary, flagged separately until approved.
const TEMP_SUCCESS = booking.successApproved ? null : booking.successMessage;

/* ------------------------------------------------------------- the site */

const PAGES = [
  "/",
  "/academic-team",
  "/book",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
  "/this-page-does-not-exist",
];
const WIDTHS = [1280, 390];

async function startServer() {
  if (process.env.AUDIT_URL) return { url: process.env.AUDIT_URL, stop() {} };
  const port = 3112;
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const server = spawn(process.execPath, [next, "start", "-p", String(port)], {
    stdio: "ignore",
  });
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(url);
      return { url, stop: () => server.kill() };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  server.kill();
  throw new Error("The site did not start. Run npm run build first.");
}

/**
 * All visible text (top line, header, main, footer), one string per line,
 * without the options of native lists: the country list in the phone field is
 * the browser's own country names, not copy.
 */
async function visibleLines(page, root = "body") {
  return page.evaluate((selector) => {
    const element = document.querySelector(selector);
    // Also what the page computes (data-generated): a simulation's readings,
    // a character counter, a country's dialling code.
    const generated = new Set(
      [...element.querySelectorAll("select option, [data-generated]")].map(
        (option) => option.textContent.trim(),
      ),
    );
    return element.innerText
      .split("\n")
      .filter((line) => !generated.has(line.trim()));
  }, root);
}

async function collect(url) {
  // PW_CHANNEL=chrome: the installed Chrome instead of Playwright's own.
  const browser = await chromium.launch(
    process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  );
  const pages = {};
  try {
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
        ...(width < 768 && { isMobile: true, hasTouch: true }),
      });
      const page = await context.newPage();
      for (const path of PAGES) {
        await page.goto(`${url}${path}?loader=skip`);
        await page.waitForLoadState("networkidle");
        // Every section revealed, every FAQ answer open.
        const height = await page.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < height; y += 600)
          await page.evaluate((top) => window.scrollTo(0, top), y);
        // --self-test: proves the audit catches problems. One invented
        // sentence with an invented number, and one source sentence removed.
        if (SELF_TEST && path === "/")
          await page.evaluate(() => {
            const fake = document.createElement("p");
            fake.textContent =
              "Our pupils improve their marks by 47% in a month.";
            document.querySelector("main").append(fake);
            const quote = [...document.querySelectorAll("main *")].find(
              (element) =>
                element.children.length === 0 &&
                element.textContent.includes("An equation has no meaning"),
            );
            quote?.remove();
          });
        const lines = await visibleLines(page);
        // FAQ answers: one open at a time, so read each as it opens.
        for (const trigger of await page
          .locator("main [data-slot=accordion-trigger]")
          .all()) {
          await trigger.click().catch(() => {});
          await page.waitForTimeout(350);
          lines.push(...(await visibleLines(page, "main")));
        }

        // The booking popup (on "/"), with every list opened.
        if (path === "/" && width === 1280) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page
            .getByRole("button", { name: booking.title })
            .filter({ visible: true })
            .first()
            .click();
          const dialog = page.getByRole("dialog");
          await dialog.getByRole("button", { name: booking.submit }).waitFor();
          lines.push(...(await visibleLines(page, "[role=dialog]")));
          // Radix lists (grade, board): buttons with role combobox. (The
          // country picker is a native <select>: generated, left out.)
          for (const select of await dialog
            .locator("button[role=combobox]")
            .all()) {
            await select.click();
            const list = page.getByRole("listbox");
            await list.waitFor();
            await page.waitForTimeout(300);
            lines.push(...(await list.innerText()).split("\n"));
            await page.keyboard.press("Escape");
            await list.waitFor({ state: "hidden" });
          }
          await page.keyboard.press("Escape");
        }
        (pages[path] ??= []).push(...lines);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return pages;
}

/* --------------------------------------------------------------- compare */

const DECORATIVE = /^(0\d|\d{1,2}|404)$/; // "01" step numerals, "404"
const NUMBER = /\d+(?:[.,]\d+)*/g;

const pdf = await pdfSentences();
const docx = docxSentences();
const sourceText = normalise(
  [...(await pdfLines()), ...docxParagraphs()].join(" "),
);
const sourceNumbers = new Set(sourceText.match(NUMBER));

const server = await startServer();
let pages;
try {
  pages = await collect(server.url);
} finally {
  server.stop();
}

const pageText = Object.fromEntries(
  Object.entries(pages).map(([path, lines]) => [
    path,
    normalise(lines.join(" ")),
  ]),
);

/** Found as a whole, or, for lists the site shows item by item, part by part. */
function onPage(text, path) {
  const wanted = normalise(text);
  const haystack = pageText[path];
  if (haystack.includes(wanted)) return true;
  // Where the site splits a sentence: "→" claim and benefit, a title and
  // its "(subtitle)", label: text, "·" lists, a quote and its "— author".
  const parts = text
    .split(/\s*(?:·|:|—|→|\(|\)|"|“|”)\s*/)
    .map(normalise)
    .filter((part) => part.length > 1);
  return parts.length > 1 && parts.every((part) => haystack.includes(part));
}

const missing = [
  ...pdf
    .filter(({ text }) => !onPage(text, "/"))
    .map((item) => ({ ...item, source: "PDF", page: "/" })),
  ...docx
    .filter(({ text }) => !onPage(text, "/academic-team"))
    .map((item) => ({ ...item, source: "DOCX", page: "/academic-team" })),
];

const invented = {};
const numbers = {};
for (const [path, lines] of Object.entries(pages)) {
  const seen = new Set();
  for (const line of lines) {
    const clean = normalise(line);
    if (!clean || DECORATIVE.test(clean) || seen.has(clean)) continue;
    seen.add(clean);
    if (
      ALLOWED.has(clean) ||
      (TEMP_SUCCESS && clean === normalise(TEMP_SUCCESS))
    )
      continue;
    for (const sentence of sentences(line)) {
      const text = normalise(sentence);
      if (!text || ALLOWED.has(text) || sourceText.includes(text)) continue;
      // Lists joined differently on the page: each part must be in a source.
      const parts = text.split(/\s*(?:·|\|)\s*/).filter(Boolean);
      if (
        parts.length > 1 &&
        parts.every((part) => sourceText.includes(part) || ALLOWED.has(part))
      )
        continue;
      (invented[path] ??= new Set()).add(sentence.trim());
    }
    for (const number of clean.match(NUMBER) ?? []) {
      if (
        DECORATIVE.test(clean) ||
        number === "404" ||
        sourceNumbers.has(number)
      )
        continue;
      (numbers[path] ??= new Set()).add(
        `${number} (in "${line.trim().slice(0, 80)}")`,
      );
    }
  }
}

/* ---------------------------------------------------------------- report */

const tick = (ok) => (ok ? "✅" : "❌");
const lines = [
  "# Content audit",
  "",
  `Generated by \`npm run audit:content\` on ${new Date().toISOString().slice(0, 10)}.`,
  `Sources: \`${PDF}\` (${pdf.length} sentences), \`${DOCX}\` (${docx.length} sentences).`,
  `Pages read at ${WIDTHS.join(" and ")} px wide, with the booking dialog and every FAQ answer open.`,
  "",
  "## Summary",
  "",
  "| Page | Source sentences missing | Possibly invented | Unexplained numbers |",
  "|---|---|---|---|",
  ...PAGES.map((path) => {
    const m = missing.filter((item) => item.page === path).length;
    const inv = invented[path]?.size ?? 0;
    const num = numbers[path]?.size ?? 0;
    const sourced = path === "/" || path === "/academic-team";
    return `| \`${path}\` | ${sourced ? `${tick(!m)} ${m}` : "n/a"} | ${tick(!inv)} ${inv} | ${tick(!num)} ${num} |`;
  }),
  "",
];
if (missing.length) {
  lines.push("## ❌ Missing from the site", "");
  for (const item of missing)
    lines.push(
      `- **${item.source} → \`${item.page}\`** (${item.where}…): "${item.text}"`,
    );
  lines.push("");
}
for (const [title, map] of [
  ["❌ Possibly invented (not in a source, not a UI label)", invented],
  ["❌ Numbers not in a source", numbers],
]) {
  if (!Object.keys(map).length) continue;
  lines.push(`## ${title}`, "");
  for (const [path, items] of Object.entries(map))
    for (const item of items) lines.push(`- \`${path}\`: ${item}`);
  lines.push("");
}
lines.push("## ⚠ Warnings", "");
lines.push(
  TEMP_SUCCESS
    ? `- Temporary booking success message, not from the client: "${TEMP_SUCCESS}" (content/booking.ts; set successApproved once the client approves or replaces it).`
    : "- None.",
  "",
  "## Allowed UI labels",
  "",
  UI_LABELS.map((label) => `"${label}"`).join(", "),
  "",
);
if (!SELF_TEST) writeFileSync("audit-report.md", lines.join("\n"));

const failed =
  missing.length + Object.keys(invented).length + Object.keys(numbers).length >
  0;

if (SELF_TEST) {
  // All three kinds of problem must have been caught.
  const caught = [missing.length > 0, !!invented["/"], !!numbers["/"]];
  for (const item of missing) console.log(`missing:  ${item.text}`);
  for (const text of invented["/"] ?? []) console.log(`invented: ${text}`);
  for (const text of numbers["/"] ?? []) console.log(`number:   ${text}`);
  const ok = caught.every(Boolean);
  console.log(
    ok ? "Self-test passed: the audit caught all three." : "Self-test FAILED.",
  );
  process.exit(ok ? 0 : 1);
}

console.log(lines.slice(6, 8 + PAGES.length + 2).join("\n"));
console.log(
  failed
    ? "\nContent audit FAILED: see audit-report.md"
    : "\nContent audit passed: see audit-report.md",
);
process.exit(failed ? 1 : 0);
