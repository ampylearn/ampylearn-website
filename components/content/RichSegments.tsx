import { Fragment } from "react";

import { EdText } from "@/components/sections/home/educators/EdText";
import type { Segment } from "@/content/types";

type RichSegmentsProps = {
  segments: Segment[];
  /** Phrases or numbers of the text that `renderPart` shows differently. */
  parts?: string[];
  renderPart?: (part: string) => React.ReactNode;
};

/** Copy with bold phrases, as inline text. "(Ed.)" gets its badge. */
export function RichSegments({
  segments,
  parts = [],
  renderPart = (part) => part,
}: RichSegmentsProps) {
  return segments.map(({ text, strong }, index) => {
    const content = splitParts(text, parts).map((piece, position) => (
      <Fragment key={position}>
        {position % 2 === 1 ? renderPart(piece) : <EdText>{piece}</EdText>}
      </Fragment>
    ));
    return strong ? (
      <strong key={index} className="font-semibold text-ampy-navy">
        {content}
      </strong>
    ) : (
      <Fragment key={index}>{content}</Fragment>
    );
  });
}

/** Every odd piece is one of `parts`. Never matches inside a longer number. */
function splitParts(text: string, parts: string[]) {
  if (parts.length === 0) return [text];
  const list = parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.split(new RegExp(`(?<![\\d.])(${list.join("|")})(?!\\.?\\d)`));
}
