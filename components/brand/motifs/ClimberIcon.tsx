import { useId } from "react";

import { a11y, type MotifProps } from "./types";

/** Abstract figure, arms up, mid-climb. */
export function ClimberIcon({ className, title }: MotifProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 64 64" className={className} {...a11y(title)}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#032778" />
          <stop offset="0.55" stopColor="#0363CB" />
          <stop offset="1" stopColor="#0090F0" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        <circle cx="31" cy="13" r="6.5" />
        <path d="M60 3 C53 18 46 27 40 34 C38 43 41 52 48 61 C38 55 33 49 31 43 C27 50 20 57 9 61 C18 52 23 43 24 35 C20 28 12 21 5 10 C14 19 22 24 31 24 C42 23 52 14 60 3 Z" />
      </g>
    </svg>
  );
}
