"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type CountUpProps = {
  /** The number as written in /content, e.g. "98.8". */
  value: string;
  /** Seconds. */
  duration?: number;
  className?: string;
};

/**
 * Counts up once, when 40% of its card (the nearest <article>) is in view. If
 * the card is on screen from the start, the number just stays.
 *
 * The real number never leaves the page: it keeps the width and is what screen
 * readers read. While counting it is only transparent, under an aria-hidden copy.
 */
export function CountUp({ value, duration = 1.2, className }: CountUpProps) {
  const real = useRef<HTMLSpanElement>(null);
  const copy = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const number = real.current;
    const counter = copy.current;
    if (!number || !counter || reduced) return;

    const decimals = value.split(".")[1]?.length ?? 0;
    const width = number.offsetWidth;
    const show = (progress: number) => {
      counter.style.display = "";
      counter.textContent = (Number(value) * progress).toFixed(decimals);
      // Fraunces has no tabular figures: keep wide digits off the next word.
      const fit = Math.min(1, width / counter.offsetWidth);
      counter.style.transform = `scaleX(${fit})`;
    };
    const finish = () => {
      counter.textContent = "";
      counter.style.display = "none";
      number.style.opacity = "";
    };

    let waiting = false;
    let animation: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)!.isIntersecting) {
          if (waiting) return;
          waiting = true;
          number.style.opacity = "0";
          show(0);
          return;
        }
        observer.disconnect();
        if (!waiting) return;
        animation = animate(0, 1, {
          duration,
          ease: "easeOut",
          onUpdate: show,
          onComplete: finish,
        });
      },
      { threshold: 0.4 },
    );
    observer.observe(number.closest("article") ?? number);

    return () => {
      observer.disconnect();
      animation?.stop();
      finish();
    };
  }, [value, duration, reduced]);

  return (
    <span className={cn("relative tabular-nums", className)}>
      <span ref={real}>{value}</span>
      <span
        ref={copy}
        aria-hidden
        className="absolute top-0 left-0 origin-left"
        // Out of the page unless counting: even empty, an absolute box splits
        // "99" from "+" in what screen readers get ("99 +").
        style={{ display: "none" }}
      />
    </span>
  );
}
