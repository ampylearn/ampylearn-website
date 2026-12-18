"use client";

import { useAppStore } from "@/lib/store";

import { useReducedMotion } from "./useReducedMotion";

/**
 * True when looping, auto-moving animations must stand still: reduced motion,
 * or the footer's "Pause animations" switch (WCAG 2.2.2).
 */
export function useLoopsPaused() {
  const reduced = useReducedMotion();
  const paused = useAppStore((state) => state.animationsPaused);
  return reduced || paused;
}
