import { Fragment } from "react";

const ED = "Ed.";

/**
 * Plain text, with each "Ed." shown as a small navy badge (not in "B.Ed.").
 * Brackets around it stay on the same line as the badge. Inline, not
 * inline-block: screen readers then get "(Ed.)", not "( Ed. )".
 */
export function EdText({ children }: { children: string }) {
  return children.split(/((?<![\w.])\(?Ed\.\)?)/).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;

    const [before, after] = part.split(ED);
    return (
      <span key={index} className="whitespace-nowrap">
        {before}
        <span className="relative mr-[0.15em] inline rounded-full bg-ampy-navy box-decoration-clone px-[0.6em] py-[0.2em] align-baseline font-display text-[0.85em] leading-none font-bold text-white after:absolute after:-top-0.5 after:-right-0.5 after:size-2 after:rounded-full after:border after:border-white after:bg-ampy-gold">
          {ED}
        </span>
        {after}
      </span>
    );
  });
}
