import { useId } from "react";

import { a11y, type MotifProps } from "./types";

/** Rising arc that tapers at both ends. */
export function Swoosh({ className, title }: MotifProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 240 120" className={className} {...a11y(title)}>
      <defs>
        <linearGradient id={id}>
          <stop offset="0" stopColor="#08D4D4" />
          <stop offset="0.5" stopColor="#0363CB" />
          <stop offset="1" stopColor="#032778" />
        </linearGradient>
      </defs>
      <path
        d="M4 116 C40 26 142 -8 236 22 C146 8 58 40 4 116 Z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}
