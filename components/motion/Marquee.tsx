"use client";

import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type MarqueeProps = {
  items: React.ReactNode[];
  /** Seconds per loop on tablet and up. Mobile takes 1.4 times as long. */
  speed?: number;
  className?: string;
  itemClassName?: string;
};

/**
 * Endless row of pills. Pauses on hover, keyboard focus and press. With
 * reduced motion it is a static row that wraps.
 */
export function Marquee({
  items,
  speed = 40,
  className,
  itemClassName,
}: MarqueeProps) {
  const renderList = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      inert={copy}
      className={cn(
        "flex min-w-full shrink-0 animate-marquee justify-around gap-3 pr-3 tablet:gap-4 tablet:pr-4",
        "group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused] group-active/marquee:[animation-play-state:paused]",
        "motion-reduce:min-w-0 motion-reduce:shrink motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center",
        copy && "motion-reduce:hidden",
      )}
    >
      {items.map((item, index) => (
        <li
          key={index}
          className={cn(
            "rounded-full border border-border-soft bg-white px-5 py-2.5 font-semibold whitespace-nowrap motion-reduce:whitespace-normal",
            itemClassName,
          )}
        >
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={cn(
        "group/marquee flex overflow-hidden mask-x-from-95% py-2 motion-reduce:mask-none",
        "[--marquee-duration:calc(var(--marquee-speed)*1.4)] tablet:[--marquee-duration:var(--marquee-speed)]",
        className,
      )}
      style={{ "--marquee-speed": `${speed}s` } as CSSProperties}
    >
      {renderList(false)}
      {renderList(true)}
    </div>
  );
}
