"use client";

import "./curious.css";

import {
  CalendarCheck,
  FlaskConical,
  Lightbulb,
  MessageCircleQuestion,
  Star,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import type { TeamPoint } from "@/content/types";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

import { CuriousCard } from "./CuriousCard";

const ICONS: Record<string, LucideIcon> = {
  "no-judgment": MessageCircleQuestion,
  "learning-by-doing": FlaskConical,
  "educators-they-look-up-to": Star,
  "smart-methods": Lightbulb,
  "same-educator": CalendarCheck,
};

type CuriousCardsProps = { points: TeamPoint[]; labelledBy: string };

/** Phones: a native scroll-snap row with dots. Tablet and up: a grid. */
export function CuriousCards({ points, labelledBy }: CuriousCardsProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const carousel = useBreakpoint() === "mobile";
  const [current, setCurrent] = useState(0);

  // The card that is mostly inside the row is the current one.
  useEffect(() => {
    const root = scroller.current;
    if (!root || !carousel) return;
    const cards = [...root.querySelectorAll("li")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting)
            setCurrent(cards.indexOf(target as HTMLLIElement));
      },
      // Wide, not tall: only the sideways position counts.
      { root, rootMargin: "9999px 0px", threshold: 0.6 },
    );
    for (const card of cards) observer.observe(card);
    return () => observer.disconnect();
  }, [carousel]);

  const goTo = (index: number) =>
    scroller.current?.querySelectorAll("li")[index]?.scrollIntoView({
      inline: "start",
      block: "nearest",
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!carousel || !step) return;
    event.preventDefault();
    goTo(Math.max(0, Math.min(points.length - 1, current + step)));
  };

  return (
    <>
      <div
        ref={scroller}
        className="curious-scroller"
        onKeyDown={onKeyDown}
        {...(carousel && {
          tabIndex: 0,
          role: "group",
          "aria-labelledby": labelledBy,
          "data-lenis-prevent": "",
        })}
      >
        <Stagger as="ul" gap={0.08} className="curious-list">
          {points.map((point, index) => (
            <StaggerItem as="li" key={point.id} className="curious-item">
              <CuriousCard
                point={point}
                icon={ICONS[point.id]}
                hue={index / (points.length - 1)}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <div className="flex justify-center tablet:hidden">
        {points.map((point, index) => (
          <button
            key={point.id}
            type="button"
            aria-label={`Show point ${index + 1}`}
            aria-current={index === current || undefined}
            onClick={() => goTo(index)}
            className="group grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-ampy-royal/70 transition-all group-active:scale-90 group-aria-[current]:w-6 group-aria-[current]:bg-ampy-royal" />
          </button>
        ))}
      </div>
    </>
  );
}
