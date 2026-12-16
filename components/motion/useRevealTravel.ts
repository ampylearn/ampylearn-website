"use client";

import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Rise distance: full on tablet and up, 2/3 on mobile, none if reduced. */
export function useRevealTravel(y: number) {
  const mobile = useBreakpoint() === "mobile";
  const reduced = useReducedMotion();

  if (reduced) return 0;
  return mobile ? Math.round((y * 2) / 3) : y;
}
