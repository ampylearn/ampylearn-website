"use client";

import { useSyncExternalStore } from "react";

import { useAppStore } from "@/lib/store";

import { TOUCH_QUERY, useIsTouch } from "./useIsTouch";
import { prefersReducedMotion, useReducedMotion } from "./useReducedMotion";

export type DeviceTier = "high" | "mid" | "low";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let cachedCapable: boolean | undefined;

/** WebGL, CPU, memory and data-saver checks. Run once per page load. */
function isCapable() {
  if (cachedCapable !== undefined) return cachedCapable;

  const nav: NavigatorHints = navigator;
  // Browsers that do not report a value pass that check.
  const hintsOk =
    (nav.hardwareConcurrency ?? Infinity) > 4 &&
    (nav.deviceMemory ?? Infinity) > 4 &&
    !nav.connection?.saveData;

  // Only whether the browser knows WebGL 2, which three.js needs. Creating a
  // context to be sure can freeze the page for a second: HeroCanvas does that
  // later, and falls back to the still image.
  return (cachedCapable = hintsOk && "WebGL2RenderingContext" in window);
}

const subscribe = () => () => {};

/** 3D quality. "low" = static image; it is also the value until after mount. */
export function useDeviceTier(): DeviceTier {
  const reduced = useReducedMotion();
  const touch = useIsTouch();
  const capable = useSyncExternalStore(subscribe, isCapable, () => false);
  // The footer's "Pause animations": the still image instead of a live scene.
  const paused = useAppStore((state) => state.animationsPaused);

  if (!capable || reduced || paused) return "low";
  return touch ? "mid" : "high";
}

/** The same, once, for event handlers and effects (never during render). */
export function getDeviceTier(): DeviceTier {
  if (!isCapable() || prefersReducedMotion()) return "low";
  return window.matchMedia(TOUCH_QUERY).matches ? "mid" : "high";
}
