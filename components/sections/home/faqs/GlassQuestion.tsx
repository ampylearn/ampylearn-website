"use client";

import { useSpring } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, type CSSProperties } from "react";

import { useInViewport } from "@/hooks/useInViewport";
import { HOVER_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const LAYERS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const MAX_TILT = 12;
const SPRING = { stiffness: 60, damping: 18 };

/** Laptop+ decoration: a glass "?" with a gold rim, in CSS 3D (no WebGL). */
export function GlassQuestion() {
  const ref = useRef<HTMLDivElement>(null);
  const running = useInViewport(ref);
  const hasMouse = useMediaQuery(HOVER_QUERY);
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const tilting = running && hasMouse && !reduced;

  useEffect(() => {
    if (!tilting) return;
    const onMove = ({ clientX, clientY }: PointerEvent) => {
      rotateX.set((0.5 - clientY / window.innerHeight) * 2 * MAX_TILT);
      rotateY.set((clientX / window.innerWidth - 0.5) * 2 * MAX_TILT);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [tilting, rotateX, rotateY]);

  return (
    <div
      ref={ref}
      aria-hidden
      data-running={running}
      className="glass-q pointer-events-none relative mt-8 hidden h-[230px] w-[200px] select-none laptop:block"
    >
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(238_171_43/0.2),transparent)]" />
      <div className="glass-q-float">
        <m.div
          className="size-full"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        >
          <div className="glass-q-spin">
            {LAYERS.map((z, index) => (
              <div
                key={z}
                className={cn(
                  "glass-q-layer font-display",
                  (index === 0 || index === LAYERS.length - 1) &&
                    "glass-q-face",
                )}
                style={{ "--z": z } as CSSProperties}
              >
                ?
              </div>
            ))}
          </div>
        </m.div>
      </div>
    </div>
  );
}
