"use client";

import { ArrowUp } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";

import { scrollToPosition } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/** Phones: appears after two screens, above the sticky CTA bar. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) =>
    setShown(y > window.innerHeight * 2),
  );

  return (
    <button
      type="button"
      aria-label="Back to top"
      inert={!shown}
      onClick={() => {
        scrollToPosition(0);
        // The button is about to hide: keep the keyboard's place at the top.
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className={cn(
        "fixed right-4 bottom-[calc(var(--cta-bar-h)+12px)] z-20 grid size-11 cursor-pointer place-items-center rounded-full border border-border-soft bg-white text-ampy-royal shadow-soft transition-opacity duration-300 active:bg-surface tablet:hidden print:hidden",
        !shown && "opacity-0",
      )}
    >
      <ArrowUp aria-hidden className="size-5" />
    </button>
  );
}
