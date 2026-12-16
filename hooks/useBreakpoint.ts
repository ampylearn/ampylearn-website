"use client";

import { useMediaQuery } from "./useMediaQuery";

export type Breakpoint = "mobile" | "tablet" | "laptop" | "desktop";

/** "mobile" on the server and during hydration. Prefer CSS where it can do the job. */
export function useBreakpoint(): Breakpoint {
  const tablet = useMediaQuery("(min-width: 768px)");
  const laptop = useMediaQuery("(min-width: 1024px)");
  const desktop = useMediaQuery("(min-width: 1440px)");

  if (desktop) return "desktop";
  if (laptop) return "laptop";
  return tablet ? "tablet" : "mobile";
}
