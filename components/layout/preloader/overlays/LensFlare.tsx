import type { Point } from "../anchors";

/** Four thin rays of light over the emblem's star. */
export function LensFlare({ at }: { at: Point }) {
  return (
    <svg
      aria-hidden
      data-pl="flare"
      viewBox="-50 -50 100 100"
      className="pl-flare"
      style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }}
    >
      <path
        d="M0-50 1.2-1.2 50 0 1.2 1.2 0 50-1.2 1.2-50 0-1.2-1.2Z"
        fill="#FFE9B8"
      />
    </svg>
  );
}
