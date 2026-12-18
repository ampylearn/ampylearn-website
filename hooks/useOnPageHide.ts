"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Runs `callback` when the visitor leaves the page. Next.js keeps recent pages
 * mounted but hidden, with their state: anything that must not stay alive there,
 * like a 3D canvas, has to be reset by hand.
 */
export function useOnPageHide(callback: () => void) {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useLayoutEffect(() => () => latest.current(), []);
}
