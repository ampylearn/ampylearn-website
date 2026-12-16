"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const NUMBER = /\d+(?:,\d+)*(?:\.\d+)?/g;

/** Scales every number in `text` by `progress`, keeping its format. */
function scaleNumbers(text: string, progress: number) {
  return text.replace(NUMBER, (match) => {
    const decimals = match.split(".")[1]?.length ?? 0;
    const value = Number(match.replaceAll(",", "")) * progress;
    return match.includes(",")
      ? value.toLocaleString("en-IN", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : value.toFixed(decimals);
  });
}

type CountUpProps = {
  /** The raw string from /content, e.g. "96–98.8%". */
  value: string;
  /** Seconds. */
  duration?: number;
  className?: string;
};

/** Counts up once in view. It always ends on exactly `value`. */
export function CountUp({ value, duration = 1.6, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || reduced) return;

    const show = (text: string) => {
      element.textContent = text;
    };
    let animation: ReturnType<typeof animate> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        animation = animate(0, 1, {
          duration,
          ease: "easeOut",
          onUpdate: (progress) => show(scaleNumbers(value, progress)),
          onComplete: () => show(value),
        });
      },
      { threshold: 0.5 },
    );

    show(scaleNumbers(value, 0));
    observer.observe(element);
    return () => {
      observer.disconnect();
      animation?.stop();
      show(value);
    };
  }, [value, duration, reduced]);

  return (
    <span
      data-value={value}
      // Invisible ::after holds the final text, so the width never changes.
      className={cn(
        "inline-grid tabular-nums after:invisible after:col-start-1 after:row-start-1 after:content-[attr(data-value)]",
        className,
      )}
    >
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden className="col-start-1 row-start-1">
        {value}
      </span>
    </span>
  );
}
