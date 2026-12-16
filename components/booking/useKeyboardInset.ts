"use client";

import { useEffect, useState } from "react";

/** A gap this big below the visible area is a keyboard, not a browser bar. */
const KEYBOARD_MIN_PX = 120;

/**
 * Phones slide the keyboard over the page without resizing it. While one is
 * open: how far it reaches up, and the height left above it.
 */
export function useKeyboardInset(enabled: boolean) {
  const [inset, setInset] = useState<{ bottom: number; height: number }>();

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) return;

    const update = () => {
      const { height, offsetTop, scale } = viewport;
      const gap = window.innerHeight - height;
      setInset(
        scale <= 1.01 && gap > KEYBOARD_MIN_PX
          ? { bottom: Math.max(0, gap - offsetTop), height }
          : undefined,
      );
    };

    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      setInset(undefined);
    };
  }, [enabled]);

  return inset;
}
