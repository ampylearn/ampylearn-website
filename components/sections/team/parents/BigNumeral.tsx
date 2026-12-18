"use client";

import { AnimatePresence, type Variants } from "motion/react";
import * as m from "motion/react-m";

import { OUTLINED } from "@/components/sections/shared/outlined";
import { cn } from "@/lib/utils";

const roll: Variants = {
  enter: (direction: number) => ({ y: `${direction * 40}%`, opacity: 0 }),
  rest: { y: "0%", opacity: 1 },
  leave: (direction: number) => ({ y: `${direction * -40}%`, opacity: 0 }),
};

/** The active reason's number, beside the list on laptops. Decorative. */
export function BigNumeral({
  numeral,
  direction,
}: {
  numeral: string;
  direction: number;
}) {
  return (
    <div className="relative h-[1.15em] w-[1.6em] overflow-clip text-[160px] leading-none desktop:text-[200px] laptop:[@media(max-height:719px)]:text-[120px]">
      <AnimatePresence initial={false} custom={direction}>
        <m.div
          key={numeral}
          custom={direction}
          variants={roll}
          initial="enter"
          animate="rest"
          exit="leave"
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-1 top-[0.05em]"
        >
          {/* The outline turns into the gradient once it has rolled in. */}
          <m.span
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
            className={cn("block text-surface", OUTLINED)}
          >
            {numeral}
          </m.span>
          <m.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="absolute inset-0 text-gradient-brand block font-display leading-none font-semibold"
          >
            {numeral}
          </m.span>
        </m.div>
      </AnimatePresence>
    </div>
  );
}
