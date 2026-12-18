"use client";

import { useAppStore } from "@/lib/store";

/** A thin bar at the top while a page takes longer than 150ms to arrive. */
export function NavProgress() {
  const navigating = useAppStore((state) => state.navigating);
  return navigating ? <div aria-hidden className="nav-progress" /> : null;
}
