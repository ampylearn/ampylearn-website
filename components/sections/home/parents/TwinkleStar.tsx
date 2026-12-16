"use client";

import { motion } from "motion/react";

import { StarBurst } from "@/components/brand/motifs";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** The gold star where the swoosh ends. Twinkles once, as the swoosh arrives. */
export function TwinkleStar({ className }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <div aria-hidden className={cn("pointer-events-none", className)}>
      <motion.div
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            ...(!reduced && { scale: [0.3, 1.35, 0.9, 1], rotate: [-45, 0] }),
            transition: { duration: 1.1, delay: 0.8 },
          },
        }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
      >
        <StarBurst className="size-8 tablet:size-10 laptop:size-12" />
      </motion.div>
    </div>
  );
}
