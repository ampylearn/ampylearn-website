"use client";

import { useMediaQuery } from "./useMediaQuery";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

/**
 * For GSAP code and event handlers (never during render). Responsive GSAP
 * animations should use `media.reduce` from "@/lib/gsapMedia" instead, which
 * also reacts when the setting changes.
 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}
