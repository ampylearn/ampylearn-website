"use client";

import { useRef, type RefObject } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Keep in step with the `pinned` variant in globals.css. Touch screens get the
 * stack: they scroll on their own thread, so a pinned track would stutter.
 */
export const PINNED_QUERY =
  "(min-width: 1024px) and (min-height: 620px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const STACKED_QUERY = `not all and ${PINNED_QUERY}`;

export const headerHeight = () =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

type Options = {
  stage: RefObject<HTMLDivElement | null>;
  track: RefObject<HTMLDivElement | null>;
  /** The card in the middle of the screen. */
  setCurrent: React.Dispatch<React.SetStateAction<number>>;
};

export function usePinnedTrack({ stage, track, setCurrent }: Options) {
  const pin = useRef<ScrollTrigger>(null);

  useGSAP(
    () => {
      const stageElement = stage.current;
      const trackElement = track.current;
      if (!stageElement || !trackElement) return;
      const cards = [...trackElement.children];
      const mm = gsap.matchMedia();

      mm.add(PINNED_QUERY, () => {
        const distance = () =>
          trackElement.offsetWidth - stageElement.clientWidth;

        const tween = gsap.to(trackElement, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: stageElement,
            start: () => `top top+=${headerHeight()}`,
            end: () => `+=${distance()}`,
            pin: true,
            // Measured first, whatever loads first: it pushes the rest down.
            refreshPriority: 2,
            scrub: 1,
            // No anticipatePin: Lenis scrolls on the main thread, so there is no
            // lag to hide, and it would pin about 27px too early.
            invalidateOnRefresh: true,
          },
        });
        pin.current = tween.scrollTrigger ?? null;

        // The first card is already in the middle when the track arrives.
        ScrollTrigger.create({
          trigger: stageElement,
          start: "top 60%",
          onEnter: () => setCurrent((index) => Math.max(index, 0)),
        });
        cards.forEach((card, index) => {
          ScrollTrigger.create({
            trigger: card,
            containerAnimation: tween,
            start: "center 70%",
            end: "center 30%",
            onToggle: ({ isActive }) => isActive && setCurrent(index),
          });
        });

        return () => {
          pin.current = null;
          setCurrent(-1);
        };
      });

      mm.add(STACKED_QUERY, () => {
        cards.forEach((card, index) => {
          ScrollTrigger.create({
            trigger: card,
            start: "top center",
            end: "bottom center",
            onToggle: ({ isActive }) => isActive && setCurrent(index),
          });
        });
      });
    },
    { scope: stage },
  );

  /** Where the page must be scrolled for a card to be centred, while pinned. */
  const positionOf = (index: number) => {
    const trigger = pin.current;
    const count = track.current?.children.length ?? 0;
    if (!trigger || count < 2) return undefined;
    return (
      trigger.start + ((trigger.end - trigger.start) * index) / (count - 1)
    );
  };

  return { positionOf };
}
