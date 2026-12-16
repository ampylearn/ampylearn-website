import { Fragment } from "react";

const ED = "Ed.";

/** Plain text, with each "Ed." shown as a small navy badge. */
export function EdText({ children }: { children: string }) {
  return children.split(/\bEd\./).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <span className="relative mr-[0.15em] inline-block rounded-full bg-ampy-navy px-[0.6em] py-[0.2em] align-baseline font-display text-[0.85em] leading-none font-bold whitespace-nowrap text-white after:absolute after:-top-0.5 after:-right-0.5 after:size-2 after:rounded-full after:border after:border-white after:bg-ampy-gold">
          {ED}
        </span>
      )}
      {part}
    </Fragment>
  ));
}
