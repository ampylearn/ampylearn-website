"use client";

import { useCallback, useSyncExternalStore } from "react";

/** A real mouse or trackpad: the only place hover effects are allowed. */
export const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/** SSR-safe: returns `serverValue` on the server and during hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
