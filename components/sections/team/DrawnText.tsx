"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { useAppStore } from "@/lib/store";

type DrawnTextProps = {
  className: string;
  /** How much must be visible first. */
  amount?: number;
  children: React.ReactNode;
};

/**
 * Gets `data-drawn` once on screen: the CSS of `className` then draws lines
 * under the text. Inside a <Reveal trigger="load"> it waits for the reveal.
 */
export function DrawnText({
  className,
  amount = 0.3,
  children,
}: DrawnTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const loaderDone = useAppStore((state) => state.loaderDone);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!inView || !loaderDone) return;
    let cancelled = false;
    const reveal = ref.current?.closest("[data-reveal]");
    const animations = reveal?.getAnimations() ?? [];
    Promise.allSettled(animations.map(({ finished }) => finished)).then(() => {
      if (!cancelled) setDrawn(true);
    });
    return () => {
      cancelled = true;
    };
  }, [inView, loaderDone]);

  return (
    <span ref={ref} data-drawn={drawn ? "" : undefined} className={className}>
      {children}
    </span>
  );
}
