import type { CSSProperties } from "react";

import type { Point } from "../anchors";

type GlowProps = { name: string; at: Point; size: string };

/** A gold bloom behind a logo's star. */
export function Glow({ name, at, size }: GlowProps) {
  return (
    <div
      aria-hidden
      data-pl={name}
      className="pl-glow"
      style={
        {
          left: `${at.x * 100}%`,
          top: `${at.y * 100}%`,
          "--size": size,
        } as CSSProperties
      }
    />
  );
}
