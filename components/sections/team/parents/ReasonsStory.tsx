"use client";

import { useInView } from "motion/react";
import { useRef, type CSSProperties } from "react";

import { DrawSVGPath } from "@/components/motion/DrawSVGPath";
import { Reveal } from "@/components/motion/Reveal";
import { OUTLINED } from "@/components/sections/shared/outlined";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

import { BigNumeral } from "./BigNumeral";
import { useActiveReason } from "./useActiveReason";

type Reason = { id: string; numeral: string; title: string; body: string };

/** Tablet: each card sits 4% further in than the last, up to 12%. */
const indent = (index: number) => `${Math.min(index * 4, 12)}%`;

/**
 * The reasons as a staircase, for any number of them. Phones: a timeline.
 * Tablets: cards stepping to the right. Laptop and up: a large number stays
 * beside the list and follows the reason in the middle of the screen.
 */
export function ReasonsStory({ reasons }: { reasons: Reason[] }) {
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { active, direction } = useActiveReason(list);
  const shown = reduced ? 0 : active;

  return (
    <div className="laptop:grid laptop:grid-cols-12 laptop:gap-x-12">
      <div aria-hidden className="max-laptop:hidden laptop:col-span-4">
        <div className="sticky top-[calc(var(--header-h)+48px)]">
          <BigNumeral numeral={reasons[shown].numeral} direction={direction} />
          <Steps count={reasons.length} active={shown} />
        </div>
      </div>

      <div className="relative laptop:col-span-8">
        <Line />
        {/* role: Safari drops list semantics from unstyled lists */}
        <ol ref={list} role="list" className="relative max-laptop:space-y-6">
          {reasons.map((reason, index) => (
            <ReasonItem
              key={reason.id}
              reason={reason}
              index={index}
              active={reduced || index === active}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

function ReasonItem({
  reason: { numeral, title, body },
  index,
  active,
}: {
  reason: Reason;
  index: number;
  /** Laptop and up only: smaller screens show every reason the same. */
  active: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // The margin counts cards above the screen too: a fast flick can skip some.
  const reached = useInView(ref, {
    amount: 0.5,
    margin: "99999px 0px 0px 0px",
    once: true,
  });

  return (
    <li
      ref={ref}
      data-active={active}
      style={{ "--indent": indent(index) } as CSSProperties}
      className="group relative max-tablet:pl-[60px] tablet:pl-[calc(40px+var(--indent))] laptop:flex laptop:min-h-[60svh] laptop:flex-col laptop:justify-center laptop:pl-0 laptop:[@media(max-height:719px)]:min-h-[50svh]"
    >
      {/* Phones: the number on the line */}
      <span
        aria-hidden
        className={cn(
          "absolute top-4 left-0 grid size-12 place-items-center rounded-full font-display text-lg font-semibold shadow-soft ring-4 ring-surface transition-colors duration-500 tablet:hidden",
          reached
            ? "bg-ampy-royal text-white"
            : "bg-ampy-gold text-ampy-navy motion-reduce:bg-ampy-royal motion-reduce:text-white",
        )}
      >
        {numeral}
      </span>
      {/* Tablets: a step from the line to the card */}
      <span
        aria-hidden
        className="absolute top-[68px] left-0 hidden h-0.5 w-[calc(40px+var(--indent))] bg-linear-to-r from-ampy-royal to-ampy-cyan tablet:max-laptop:block"
      />

      <Reveal className="relative max-laptop:rounded-[24px] max-laptop:border max-laptop:border-border-soft max-laptop:bg-white max-laptop:p-5 max-laptop:shadow-soft tablet:max-laptop:p-8 laptop:pl-8">
        {/* Laptop and up: the accent bar of the active reason */}
        <span
          aria-hidden
          className="absolute inset-y-1 left-0 w-1 origin-top scale-y-0 rounded-full bg-linear-to-b from-ampy-royal to-ampy-aqua transition-transform duration-500 group-data-[active=true]:scale-y-100 motion-reduce:transition-none max-laptop:hidden"
        />
        <span
          aria-hidden
          className={cn(
            OUTLINED,
            "mb-4 hidden text-[72px] leading-none text-white tablet:max-laptop:block",
          )}
        >
          {numeral}
        </span>
        <h3 className="text-[1.3125rem] leading-[1.2] font-semibold transition-colors duration-300 tablet:text-[1.625rem] laptop:text-[1.75rem] laptop:group-data-[active=false]:text-muted-ink desktop:text-[2rem]">
          {title}
        </h3>
        <p className="mt-3 max-w-[56ch] text-base leading-[1.65] text-pretty text-muted-ink transition-colors duration-300 laptop:mt-4 laptop:text-lg laptop:group-data-[active=true]:text-ampy-navy desktop:text-[1.1875rem]">
          {body}
        </p>
      </Reveal>
    </li>
  );
}

/** Phones and tablets: the line through the numbers, drawn as you scroll. */
function Line() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 2 100"
      preserveAspectRatio="none"
      className="absolute top-10 bottom-0 left-[23px] h-[calc(100%-40px)] w-0.5 mask-[linear-gradient(#000_80%,transparent)] tablet:top-[68px] tablet:left-0 tablet:h-[calc(100%-68px)] laptop:hidden"
    >
      <defs>
        <linearGradient
          id="reasons-line"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="100"
        >
          <stop stopColor="#0363CB" />
          <stop offset="1" stopColor="#08D4D4" />
        </linearGradient>
      </defs>
      <DrawSVGPath
        mode="scrub"
        d="M1 0 V100"
        stroke="url(#reasons-line)"
        strokeWidth="2"
        strokeLinecap="butt"
      />
    </svg>
  );
}

/** Laptop and up: one step per reason, filled up to the active one. */
function Steps({ count, active }: { count: number; active: number }) {
  return (
    <div className="mt-6 flex items-end gap-1">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          style={{ height: 18 * (index + 1) }}
          className="relative w-10 overflow-hidden rounded-t-[4px] bg-border-soft desktop:w-12"
        >
          <div
            className={cn(
              "absolute inset-0 origin-bottom bg-linear-to-t from-ampy-royal to-ampy-cyan transition-transform duration-500 motion-reduce:transition-none",
              index > active && "scale-y-0",
            )}
          />
        </div>
      ))}
    </div>
  );
}
