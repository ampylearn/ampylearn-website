"use client";

import { useRef, useState, type RefObject } from "react";

import { gsap, useGSAP, type ScrollTrigger } from "@/lib/gsap";

import { headerHeight, PINNED_QUERY } from "../challenges/usePinnedTrack";

/** Scroll progress at which the line reaches the star. */
const TOP = 0.8;
const CARD_AT = [0.02, 0.28, 0.56];
/** The climber stops short of the star. */
const CLIMBER_GAP = 64;

/** Laptop+ with a mouse: the line climbs the stairs as you scroll. */
export function usePinnedStairs(
  stage: RefObject<HTMLDivElement | null>,
  onTop: () => void,
) {
  const [reached, setReached] = useState(0);
  const pin = useRef<ScrollTrigger>(null);

  useGSAP(
    () => {
      const root = stage.current;
      if (!root) return;

      gsap.matchMedia().add(PINNED_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-land]", root);
        const climber = root.querySelector("[data-climber]");
        const star = root.querySelector("[data-star]");
        const cta = root.querySelector("[data-cta]");
        let burst = false;

        gsap.set(climber, { opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: () => `top top+=${headerHeight()}`,
            end: () => `+=${window.innerHeight * 1.5}`,
            pin: true,
            refreshPriority: 1, // after Challenges, before everything else
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const at = tl.progress();
            setReached(CARD_AT.filter((start) => at >= start + 0.03).length);

            // Looked up every time: React redraws the line on resize.
            const line = root.querySelector<SVGPathElement>("[data-edge]");
            if (line) {
              const drawn = Math.min(at / TOP, 1);
              line.style.strokeDashoffset = String(101 * (1 - drawn));
              const length = line.getTotalLength();
              const { x, y } = line.getPointAtLength(
                Math.min(length * drawn, length - CLIMBER_GAP),
              );
              gsap.set(climber, { x, y, opacity: at > 0.01 ? 1 : 0 });
            }

            if (at >= TOP && !burst) onTop();
            burst = at >= TOP;
          },
        });
        pin.current = tl.scrollTrigger ?? null;

        cards.forEach((card, index) => {
          tl.fromTo(
            card,
            { y: 30, opacity: 0.3 },
            { y: 0, opacity: 1, duration: 0.1 },
            CARD_AT[index],
          );
        });
        tl.fromTo(
          star,
          { scale: 0, rotation: -60 },
          { scale: 1, rotation: 0, duration: 0.06, ease: "back.out(2.5)" },
          TOP,
        )
          .fromTo(
            cta,
            { opacity: 0, pointerEvents: "none" },
            { opacity: 1, pointerEvents: "auto", duration: 0.06 },
            TOP + 0.02,
          )
          .to({}, { duration: 0.1 }, 0.9); // hold the finished picture

        return () => {
          pin.current = null;
          setReached(0);
        };
      });
    },
    { scope: stage },
  );

  /** Where the page must be scrolled for the CTA to show, while pinned. */
  const showCta = () => pin.current?.end;

  return { reached, showCta };
}
