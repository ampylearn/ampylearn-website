"use client";

import { useMotionValueEvent, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import type { GoldSparkleHandle } from "@/components/motion/GoldSparkle";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useAppStore } from "@/lib/store";

/** Where the layout has two columns, the mouse already tilts the scene. */
const LAPTOP_QUERY = "(min-width: 1024px)";
/** A finger wobbles this much during a tap. */
const TAP_PX = 8;

/**
 * Drag sideways to turn the hero's diagram, tap it to send a ripple up the
 * stairs to the star. Vertical swipes still scroll the page (`touch-pan-y`).
 */
export function useHeroTouch(ready: boolean) {
  const sparkle = useRef<GoldSparkleHandle>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const used = useRef(false);
  const [touched, setTouched] = useState(false);

  // -1..1
  const turn = useSpring(0, { stiffness: 120, damping: 14 });
  useMotionValueEvent(turn, "change", useAppStore.getState().setHeroTurn);

  // Once, at the start: a small turn shows that it moves.
  useEffect(() => {
    if (
      !ready ||
      prefersReducedMotion() ||
      window.matchMedia(LAPTOP_QUERY).matches
    )
      return;
    const nudge = (value: number) => () => {
      if (!used.current) turn.set(value);
    };
    const timers = [
      setTimeout(nudge(0.5), 1400),
      setTimeout(nudge(-0.35), 2000),
      setTimeout(nudge(0), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [ready, turn]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0 || prefersReducedMotion())
      return;
    if (
      event.pointerType === "mouse" &&
      window.matchMedia(LAPTOP_QUERY).matches
    )
      return;
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start.x;
    if (Math.hypot(dx, event.clientY - start.y) > TAP_PX) start.moved = true;
    if (!start.moved) return;
    used.current = true;
    setTouched(true);
    const reach = event.currentTarget.offsetWidth * 0.5;
    turn.set(Math.max(-1, Math.min(1, dx / reach)));
  };

  const release = () => {
    drag.current = null;
    turn.set(0);
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current || !event.isPrimary) return;
    if (!drag.current.moved) {
      used.current = true;
      setTouched(true);
      useAppStore.getState().tapHero();
      const box = event.currentTarget.getBoundingClientRect();
      sparkle.current?.burst({
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      });
    }
    release();
  };

  return {
    sparkle,
    turn,
    touched,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: release,
    },
  };
}
