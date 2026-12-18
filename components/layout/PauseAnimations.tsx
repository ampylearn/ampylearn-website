"use client";

import { useEffect } from "react";

import { system } from "@/content/system";
import { useAppStore } from "@/lib/store";

/**
 * WCAG 2.2.2: stops every looping animation (marquee, orbit, globe, 3D scenes,
 * twinkles). Hidden until it has keyboard focus; screen readers always find
 * it. One label, and aria-pressed for its state.
 */
export function PauseAnimations() {
  const paused = useAppStore((state) => state.animationsPaused);
  const setPaused = useAppStore((state) => state.setAnimationsPaused);

  // The choice saved on this device, which loaderScript put on <html>.
  useEffect(() => {
    if (document.documentElement.dataset.animations === "paused")
      setPaused(true);
  }, [setPaused]);

  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      className="sr-only rounded-full border border-white/40 font-semibold text-white focus:not-sr-only focus:inline-flex focus:min-h-11 focus:items-center focus:px-5"
    >
      {system.pauseAnimations}
    </button>
  );
}
