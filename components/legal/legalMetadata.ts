import type { Metadata } from "next";

import type { LegalDoc } from "@/content/legal/types";
import { pageMetadata } from "@/lib/seo";

/**
 * No description, and hidden from search engines, until the client's text is
 * there (lib/routes.ts). Then: its first sentence.
 */
export function legalMetadata(doc: LegalDoc): Metadata {
  return pageMetadata({
    path: `/${doc.slug}`,
    title: doc.title,
    description: (doc.status === "ready" && firstSentence(doc)) || null,
  });
}

/** Of the client's opening text, word for word, without the formatting marks. */
function firstSentence({ intro }: LegalDoc) {
  const opening = intro.find((block) => block.type === "p");
  if (!opening) return null;
  const text = opening.text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^()\s]+\)/g, "$1");
  const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
  const [first] = sentences.segment(text);
  return first.segment.trim();
}
