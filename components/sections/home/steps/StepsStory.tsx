"use client";

import "./steps.css";

import { useEffect, useId, useRef, useState } from "react";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { ClimberIcon, StarBurst } from "@/components/brand/motifs";
import { DrawSVGPath } from "@/components/motion/DrawSVGPath";
import {
  GoldSparkle,
  type GoldSparkleHandle,
} from "@/components/motion/GoldSparkle";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import type { StepsContent } from "@/content/types";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { scrollToPosition } from "@/lib/scroll";

import { PINNED_QUERY } from "../challenges/usePinnedTrack";
import { StepItem } from "./StepItem";
import { usePinnedStairs } from "./usePinnedStairs";

/**
 * One set of steps, two layouts: a pinned staircase for a mouse on a laptop or
 * desktop (the `pinned:` variant in globals.css), a vertical timeline
 * everywhere else.
 */
export function StepsStory({ content }: { content: StepsContent }) {
  const gradient = useId();
  const pinned = useMediaQuery(PINNED_QUERY);
  const stage = useRef<HTMLDivElement>(null);
  const stairs = useRef<HTMLOListElement>(null);
  const sparkle = useRef<GoldSparkleHandle>(null);
  const [edge, setEdge] = useState<{ w: number; h: number; d: string }>();

  // The line along the top of the steps, drawn from their real positions.
  useEffect(() => {
    const list = stairs.current;
    if (!pinned || !list) return;
    const measure = () =>
      setEdge({
        w: list.offsetWidth,
        h: list.offsetHeight,
        d: edgePath(
          [...list.children].map((item) => {
            const { offsetLeft, offsetTop } = item as HTMLElement;
            return [offsetLeft, offsetTop];
          }),
          list.offsetWidth,
        ),
      });
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [pinned]);

  const { reached, showCta } = usePinnedStairs(stage, () =>
    sparkle.current?.burst(),
  );

  return (
    <div
      ref={stage}
      className="steps-stage relative container-ampy section-y pinned:flex pinned:h-[calc(100svh-var(--header-h))] pinned:flex-col pinned:justify-end pinned:py-0"
    >
      <div className="steps-heading text-center pinned:absolute pinned:text-left">
        <SplitHeadline
          id="steps-title"
          highlight={["3 Simple Steps"]}
          className="text-h2 font-semibold"
        >
          {content.title}
        </SplitHeadline>
      </div>

      <div className="relative mx-auto mt-10 max-w-[760px] tablet:mt-14 pinned:mx-0 pinned:mt-0 pinned:max-w-none">
        {/* The timeline's line */}
        <svg
          aria-hidden
          viewBox="0 0 4 100"
          preserveAspectRatio="none"
          className="absolute top-5 left-[20px] h-[calc(100%-1.25rem)] w-1 max-tablet:h-[calc(100%-7rem)] tablet:top-10 tablet:h-[calc(100%-8.5rem)] pinned:hidden"
        >
          <linearGradient
            id={gradient}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2="100"
          >
            <stop offset="0" stopColor="#08d4d4" />
            <stop offset="0.5" stopColor="#0363cb" />
            <stop offset="1" stopColor="#eeab2b" />
          </linearGradient>
          <path d="M2 0 V100" stroke="#e2ebf8" strokeWidth="4" />
          <DrawSVGPath
            mode="scrub"
            d="M2 0 V100"
            stroke={`url(#${gradient})`}
            strokeWidth="4"
            strokeLinecap="butt"
          />
        </svg>

        <ol
          ref={stairs}
          className="steps-list relative flex flex-col gap-6 tablet:gap-8 pinned:grid pinned:grid-cols-3 pinned:gap-0"
        >
          {content.items.map((step, index) => (
            <StepItem
              key={step.id}
              step={step}
              index={index}
              pinned={pinned}
              reached={reached > index}
            />
          ))}
        </ol>

        {pinned && edge && (
          <svg
            aria-hidden
            width={edge.w}
            height={edge.h}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            <linearGradient
              id={`${gradient}-edge`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={edge.h}
              x2={edge.w}
              y2="0"
            >
              <stop offset="0" stopColor="#08d4d4" />
              <stop offset="0.6" stopColor="#0090f0" />
              <stop offset="1" stopColor="#eeab2b" />
            </linearGradient>
            <path
              data-edge=""
              className="steps-edge"
              d={edge.d}
              pathLength={100}
              fill="none"
              stroke={`url(#${gradient}-edge)`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="100 102"
              strokeDashoffset="101"
            />
          </svg>
        )}

        {/* Pinned only: the climber, and the star at the top of the stairs */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden pinned:block"
        >
          <div data-climber="" className="absolute top-0 left-0">
            <ClimberIcon className="absolute bottom-1 -left-4 size-8" />
          </div>
          <div className="absolute top-0 right-10 size-0">
            <div data-star="" className="absolute -top-8 -left-8 size-16">
              <StarBurst className="size-full" />
            </div>
            <GoldSparkle ref={sparkle} />
          </div>
        </div>

        <Reveal
          className="steps-cta mt-10 flex justify-center pinned:absolute pinned:right-0 pinned:mt-0 pinned:w-1/3 pinned:px-4"
          amount={0}
        >
          <div
            data-cta=""
            className="max-tablet:w-full"
            onFocus={(event) => {
              const end = showCta();
              if (end && event.target.matches(":focus-visible"))
                scrollToPosition(end);
            }}
          >
            <BookingTrigger
              className="max-tablet:block"
              buttonClassName="max-tablet:w-full pinned:px-5 pinned:text-[15px] pinned:leading-tight pinned:text-balance"
            />
          </div>
        </Reveal>
      </div>
    </div>
  );
}

/** Up and along each step, with rounded corners, to the star. */
function edgePath(corners: number[][], width: number) {
  const R = 24;
  return corners
    .map(([x, y], index) => {
      const next = corners[index + 1]?.[0];
      const up =
        index === 0
          ? `M${x} ${y + R}`
          : `Q${x} ${corners[index - 1][1]} ${x} ${corners[index - 1][1] - R / 2} V${y + R}`;
      return `${up} Q${x} ${y} ${x + R} ${y} H${next ? next - R / 2 : width - 40}`;
    })
    .join(" ");
}
