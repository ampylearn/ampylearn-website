"use client";

import { useEffect } from "react";

import { useAppStore } from "@/lib/store";

/** The 404 and error pages have their own buttons. */
export function HideMobileCta() {
  const setCtaHidden = useAppStore((state) => state.setCtaHidden);
  useEffect(() => {
    setCtaHidden(true);
    return () => setCtaHidden(false);
  }, [setCtaHidden]);
  return null;
}
