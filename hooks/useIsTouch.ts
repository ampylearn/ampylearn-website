"use client";

import { useMediaQuery } from "./useMediaQuery";

export const TOUCH_QUERY = "(hover: none), (pointer: coarse)";

export function useIsTouch() {
  return useMediaQuery(TOUCH_QUERY);
}
