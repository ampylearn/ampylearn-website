"use client";

import { ArrowRight } from "lucide-react";
import * as m from "motion/react-m";

import { StarBurst } from "@/components/brand/motifs";
import { RichSegments } from "@/components/content/RichSegments";
import { CountUp } from "@/components/motion/CountUp";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { TiltCard } from "@/components/motion/TiltCard";
import type { Achievement } from "@/content/types";
import { useBreakpoint, type Breakpoint } from "@/hooks/useBreakpoint";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Each card's place in its row, for cards 1 to 10: they arrive left to right. */
const PLACE_IN_ROW: Record<Breakpoint, number[]> = {
  mobile: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  tablet: [0, 0, 1, 0, 0, 1, 0, 1, 0, 1],
  laptop: [0, 1, 0, 1, 0, 1, 2, 0, 1, 2],
  desktop: [0, 1, 2, 0, 1, 2, 0, 1, 2, 3],
};
const STAGGER = 0.07;

/**
 * Each card takes two rows of the grid (claim, benefit) and hands them down to
 * its contents, so the dividers of neighbouring cards line up.
 */
const ROWS = "row-span-2 grid grid-rows-subgrid gap-y-0";

type AchievementCardProps = {
  index: number;
  achievement: Achievement;
  icon: React.ReactNode;
  /** Gold accents. */
  featured?: boolean;
  /** Two columns wide from tablet up. */
  wide?: boolean;
};

export function AchievementCard({
  index,
  achievement: { id, claim, benefit, countUp },
  icon,
  featured = false,
  wide = false,
}: AchievementCardProps) {
  const place = PLACE_IN_ROW[useBreakpoint()][index];
  const reduced = useReducedMotion();
  const claimId = `achievement-${id}`;

  return (
    // One trigger per card: the whole grid is many screens tall on phones.
    <Stagger
      delay={place * STAGGER}
      amount={0.2}
      className={cn(ROWS, wide && "tablet:col-span-2")}
    >
      <StaggerItem as="article" aria-labelledby={claimId} className={ROWS}>
        <TiltCard
          maxTilt={4}
          className={cn(
            ROWS,
            "group isolate overflow-hidden rounded-[24px] border border-border-soft bg-white p-6 shadow-soft laptop:p-7 desktop:p-8",
          )}
        >
          {featured && (
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[radial-gradient(22rem_14rem_at_100%_0%,rgb(238_171_43/0.14),transparent)]"
            />
          )}
          {wide && (
            <StarBurst className="absolute top-1 right-2 -z-10 hidden size-36 opacity-25 tablet:block" />
          )}

          <div>
            <Badge featured={featured} reduced={reduced}>
              {icon}
            </Badge>
            <h3
              className={cn(
                "mt-5 max-w-[34ch] text-pretty text-ampy-navy/80",
                featured
                  ? "text-[1.3125rem] leading-[1.3] laptop:text-[1.375rem] laptop:leading-[1.3]"
                  : "text-[1.1875rem] leading-[1.3] laptop:text-[1.25rem] laptop:leading-[1.3]",
              )}
            >
              <span id={claimId}>
                <RichSegments
                  segments={claim}
                  parts={countUp}
                  renderPart={(number) => <CountUp value={number} />}
                />
              </span>
              {/* A pause between claim and benefit, where others see the arrow. */}
              <span className="sr-only">. </span>
            </h3>
          </div>

          <div>
            <m.div
              aria-hidden
              className="my-4 hairline-gradient origin-left"
              variants={{
                hidden: { opacity: 0, scaleX: 0 },
                show: {
                  opacity: 0.5,
                  scaleX: 1,
                  transition: reduced
                    ? { duration: 0 }
                    : { duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            />
            <p className="flex gap-2.5 text-[0.96875rem] leading-[1.6] text-pretty text-muted-ink laptop:text-base">
              <ArrowRight
                aria-hidden
                className="h-[1lh] w-5 shrink-0 text-ampy-gold"
              />
              <span className="max-w-[68ch]">{benefit}</span>
            </p>
          </div>
        </TiltCard>
      </StaggerItem>
    </Stagger>
  );
}

/** Pops in after its card. A light runs once around the gold rings. */
function Badge({
  featured,
  reduced,
  children,
}: {
  featured: boolean;
  reduced: boolean;
  children: React.ReactNode;
}) {
  return (
    <m.div
      aria-hidden
      data-badge
      className="size-14"
      variants={{
        hidden: { opacity: 0, scale: 0.8 },
        show: {
          opacity: 1,
          scale: 1,
          transition: reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 320, damping: 14, delay: 0.15 },
        },
      }}
    >
      {/* The mouse effect has its own element: Motion owns the one above. */}
      <div
        className={cn(
          "relative size-full overflow-hidden rounded-full bg-linear-to-br p-0.5 transition-[rotate,filter] duration-300 group-hover:brightness-125 motion-safe:group-hover:rotate-8",
          featured
            ? "from-ampy-gold to-ampy-gold-deep"
            : "from-ampy-royal to-ampy-cyan",
        )}
      >
        {featured && !reduced && (
          <m.div
            className="absolute inset-0 bg-[conic-gradient(transparent_55%,white_85%,transparent)]"
            variants={{
              hidden: { opacity: 0, rotate: 0 },
              show: {
                opacity: [0, 1, 1, 0],
                rotate: 360,
                transition: { duration: 1.6, delay: 0.4, ease: "easeInOut" },
              },
            }}
          />
        )}
        <div className="relative grid size-full place-items-center rounded-full bg-white text-ampy-navy">
          {children}
        </div>
      </div>
    </m.div>
  );
}
