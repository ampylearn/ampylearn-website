import { useId } from "react";

import { a11y, type MotifProps } from "./types";

/** Graduation cap with a gold tassel. */
export function GradCap({ className, title }: MotifProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 64 64" className={className} {...a11y(title)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0363CB" />
          <stop offset="1" stopColor="#032778" />
        </linearGradient>
      </defs>
      <path
        d="M16 28 V42 C16 47 23 51 32 51 C41 51 48 47 48 42 V28 L32 36 Z"
        fill="#032778"
      />
      <path d="M32 9 L62 23 L32 37 L2 23 Z" fill={`url(#${id})`} />
      <path
        d="M32 23 L54 28 V41"
        fill="none"
        stroke="#EEAB2B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="54" cy="42" r="2.6" fill="#EEAB2B" />
      <path d="M52.6 44 H55.4 L57.5 55 H50.5 Z" fill="#E08000" />
    </svg>
  );
}
