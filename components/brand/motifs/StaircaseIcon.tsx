import { useId } from "react";

import { a11y, type MotifProps } from "./types";

const STEPS = [0, 1, 2, 3, 4];

/** Five ascending steps. */
export function StaircaseIcon({ className, title }: MotifProps) {
  const id = useId();

  return (
    <svg viewBox="0 0 100 100" className={className} {...a11y(title)}>
      <defs>
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="100"
          x2="100"
          y2="0"
        >
          <stop offset="0" stopColor="#0363CB" />
          <stop offset="1" stopColor="#08D4D4" />
        </linearGradient>
      </defs>
      {STEPS.map((step) => (
        <rect
          key={step}
          x={4 + step * 19}
          y={78 - step * 18}
          width="16"
          height={18 + step * 18}
          rx="3"
          fill={`url(#${id})`}
        />
      ))}
    </svg>
  );
}
