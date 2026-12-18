"use client";

import { useSpring } from "motion/react";
import * as m from "motion/react-m";
import type { ComponentProps, PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { HOVER_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const MotionButton = m.create(Button);

const MAX_OFFSET = 10;
const STRENGTH = 0.3;
const SPRING = { stiffness: 220, damping: 18, mass: 0.4 };

const clamp = (value: number) =>
  Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, value));

type MagneticButtonProps = Omit<
  ComponentProps<typeof MotionButton>,
  "onPointerMove" | "onPointerLeave" | "style" | "whileTap"
>;

/**
 * shadcn Button that leans towards the mouse. On touch it is a normal button
 * with a press state. Takes every Button prop (variant, size, asChild...).
 */
export function MagneticButton({ className, ...props }: MagneticButtonProps) {
  const hasMouse = useMediaQuery(HOVER_QUERY);
  const reduced = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!hasMouse || reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    // The box includes the current offset: take it out to get the rest position.
    const centerX = box.left - x.get() + box.width / 2;
    const centerY = box.top - y.get() + box.height / 2;
    x.set(clamp((event.clientX - centerX) * STRENGTH));
    y.set(clamp((event.clientY - centerY) * STRENGTH));
  };

  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <MotionButton
      // Motion owns transform here, so CSS must not transition or scale it.
      className={cn(
        "transition-[color,background-color,border-color,box-shadow] active:scale-100",
        className,
      )}
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      {...props}
    />
  );
}
