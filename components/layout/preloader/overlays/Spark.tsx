import { WORDMARK } from "../anchors";
import { smoothPath } from "../transforms";

const WIDTH = 1600;
const HEIGHT = 533;

/** Light running along the wordmark's swoosh. */
export function Spark() {
  const path = smoothPath(WORDMARK.swooshPath, WIDTH, HEIGHT);

  return (
    <>
      <svg
        aria-hidden
        data-pl="trail"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="pl-trail"
      >
        <defs>
          <linearGradient
            id="pl-trail"
            gradientUnits="userSpaceOnUse"
            x1={WORDMARK.swooshPath[0][0] * WIDTH}
            x2={WORDMARK.star.x * WIDTH}
          >
            <stop offset="0" stopColor="#0BEBD8" />
            <stop offset="1" stopColor="#EEAB2B" />
          </linearGradient>
        </defs>
        <path
          d={path}
          pathLength={100}
          fill="none"
          stroke="url(#pl-trail)"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </svg>
      <div aria-hidden data-pl="spark" className="pl-dot" />
    </>
  );
}
