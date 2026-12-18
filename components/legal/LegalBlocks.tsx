import type { LegalBlock } from "@/content/legal/types";

import { InlineText } from "./InlineText";

export function LegalBlocks({ blocks }: { blocks: LegalBlock[] }) {
  return blocks.map((block, index) => <Block key={index} block={block} />);
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <InlineText>{block.text}</InlineText>
        </p>
      );
    case "h3":
      return (
        <h3 className="pt-3 text-[1.25rem] leading-snug font-semibold text-ampy-navy laptop:text-[1.375rem]">
          {block.text}
        </h3>
      );
    case "note":
      return (
        <div className="legal-note rounded-r-2xl border-l-4 border-ampy-royal bg-surface px-5 py-4 text-ampy-navy">
          <InlineText>{block.text}</InlineText>
        </div>
      );
    case "ul":
    case "ol": {
      const List = block.type;
      return (
        <List
          // Safari drops list semantics from unstyled lists.
          role="list"
          className={
            List === "ul"
              ? "list-disc space-y-2 pl-6 marker:text-ampy-royal"
              : "list-decimal space-y-2 pl-7 marker:font-semibold marker:text-ampy-royal"
          }
        >
          {block.items.map((item, index) => (
            <li key={index} className="pl-1.5">
              <InlineText>{item}</InlineText>
            </li>
          ))}
        </List>
      );
    }
  }
}
