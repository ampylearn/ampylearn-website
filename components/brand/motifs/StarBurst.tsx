import { useId } from "react";

import { STAR_8 } from "./paths";
import { a11y, type MotifProps } from "./types";

/** 8-point gold star with a soft glow. */
export function StarBurst({ className, title }: MotifProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 100 100" className={className} {...a11y(title)}>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#EEAB2B" stopOpacity="0.55" />
          <stop offset="1" stopColor="#EEAB2B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-star`}>
          <stop offset="0" stopColor="#FFF6DF" />
          <stop offset="0.3" stopColor="#EEAB2B" />
          <stop offset="1" stopColor="#E08000" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill={`url(#${id}-glow)`} />
      <path d={STAR_8} fill={`url(#${id}-star)`} />
    </svg>
  );
}
