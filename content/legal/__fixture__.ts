// TEST DATA for /legal-preview (development only). Fake on purpose: it only shows
// how the template looks. Never use it on a real page.
import type { LegalBlock, LegalDoc } from "./types";

const PARAGRAPH = Array(9).fill("Paragraph text.").join(" ");

const everyBlock: LegalBlock[] = [
  { type: "p", text: PARAGRAPH },
  { type: "h3", text: "Sub-heading" },
  {
    type: "p",
    text: "Paragraph with **bold text**, a [link to another page](/contact), a [link to a website](https://example.com/a/very/long/address/that/does/not/fit/on/one/line) and an [e-mail link](mailto:name@example.com).",
  },
  {
    type: "ul",
    items: [
      "List item.",
      "**Bold** list item.",
      `Long list item. ${PARAGRAPH}`,
    ],
  },
  { type: "note", text: "Note text. **Bold** note text." },
  { type: "ol", items: ["Numbered item.", "Numbered item.", "Numbered item."] },
  { type: "p", text: PARAGRAPH },
];

export const legalFixture: LegalDoc = {
  slug: "terms",
  title: "Document title",
  status: "ready",
  lastUpdated: "2027-01-12",
  intro: [{ type: "p", text: `Opening paragraph. ${PARAGRAPH}` }],
  sections: Array.from({ length: 9 }, (_, index) => {
    const number = index + 1;
    return {
      id: `section-${number}`,
      heading:
        number === 4
          ? "Section heading 4, which is much longer than the others and wraps"
          : `Section heading ${number}`,
      blocks: number % 3 === 1 ? everyBlock : [{ type: "p", text: PARAGRAPH }],
    };
  }),
};
