"use client";

import { useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import * as m from "motion/react-m";
import type { PointerEvent } from "react";

import { HOVER_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const SPRING = { stiffness: 200, damping: 20, mass: 0.5 };

type TiltCardProps = {
  /** Degrees. */
  maxTilt?: number;
  className?: string;
  children: React.ReactNode;
};

/** Mouse: 3D tilt and a glare that follow the pointer. Touch: press-scale. */
export function TiltCard({ maxTilt = 6, className, children }: TiltCardProps) {
  const hasMouse = useMediaQuery(HOVER_QUERY);
  const reduced = useReducedMotion();

  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const scale = useSpring(1, SPRING);
  const glare = useSpring(0, SPRING);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgb(8 212 212 / 0.16), transparent 60%)`;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!hasMouse || reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width; // 0..1
    const py = (event.clientY - box.top) / box.height;
    rotateX.set((0.5 - py) * 2 * maxTilt);
    rotateY.set((px - 0.5) * 2 * maxTilt);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glare.set(1);
  };

  // Not whileTap: Motion would make the card a keyboard tab stop.
  const onPointerDown = (event: PointerEvent) => {
    if (!reduced && event.pointerType !== "mouse") scale.set(0.98);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
    glare.set(0);
    scale.set(1);
  };

  return (
    <m.div
      className={cn("relative", className)}
      style={{ rotateX, rotateY, scale, transformPerspective: 900 }}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={reset}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
      <m.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: glareBackground, opacity: glare }}
      />
    </m.div>
  );
}
