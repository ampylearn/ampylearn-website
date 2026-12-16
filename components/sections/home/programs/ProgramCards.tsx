"use client";

import "./programs.css";

import { useRef, useState, type KeyboardEvent } from "react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import type { ProgramBand } from "@/content/types";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { cn } from "@/lib/utils";

import { ProgramCard } from "./ProgramCard";

/** Between these widths the cards are a swipeable row (see programs.css). */
const CAROUSEL_QUERY = "(min-width: 768px) and (max-width: 899.98px)";

export function ProgramCards({ bands }: { bands: ProgramBand[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const carousel = useMediaQuery(CAROUSEL_QUERY);
  const [current, setCurrent] = useState(0);
  const last = bands.length - 1;

  // Laptop+: the cards rise into their places as you scroll.
  useGSAP(
    () => {
      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, reduce } = context.conditions as MediaConditions;
        if (!laptopUp || reduce) return;
        gsap.fromTo(
          "[data-rise]",
          { y: (index: number) => 96 - index * 24 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: scroller.current,
              start: "top 95%",
              end: "top 40%",
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope: scroller },
  );

  const goTo = (index: number) => {
    const element = scroller.current;
    if (!element) return;
    const end = element.scrollWidth - element.clientWidth;
    element.scrollTo({
      left: (end * index) / last,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  };

  const onScroll = () => {
    const element = scroller.current;
    if (!element) return;
    const end = element.scrollWidth - element.clientWidth;
    if (end > 0) setCurrent(Math.round((element.scrollLeft / end) * last));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!carousel || !step) return;
    event.preventDefault();
    goTo(Math.max(0, Math.min(last, current + step)));
  };

  return (
    <>
      <div
        ref={scroller}
        className="programs-scroller mt-10 tablet:mt-12"
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        {...(carousel && {
          tabIndex: 0,
          role: "group",
          "aria-labelledby": "programs-title",
        })}
      >
        <Stagger gap={0.12} className="programs-list">
          {bands.map((band, index) => (
            <div
              key={band.id}
              data-rise=""
              className={cn(
                "programs-item",
                ["laptop:top-12", "laptop:top-6"][index],
              )}
            >
              <StaggerItem className="h-full">
                <ProgramCard band={band} />
              </StaggerItem>
            </div>
          ))}
        </Stagger>
      </div>

      <div className="programs-dots mt-2 justify-center">
        {bands.map((band, index) => (
          <button
            key={band.id}
            type="button"
            aria-label={`Show card ${index + 1}`}
            aria-current={index === current || undefined}
            onClick={() => goTo(index)}
            className="group grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-ampy-royal/25 transition-all group-active:scale-90 group-aria-[current]:w-6 group-aria-[current]:bg-ampy-royal" />
          </button>
        ))}
      </div>
    </>
  );
}
