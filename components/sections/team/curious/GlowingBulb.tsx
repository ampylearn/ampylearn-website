"use client";

import { Lightbulb } from "lucide-react";
import * as m from "motion/react-m";

/** A light bulb that switches on once, as the heading below it arrives. */
export function GlowingBulb() {
  return (
    <m.div
      className="relative grid size-14 place-items-center"
      initial="off"
      whileInView="on"
      viewport={{ once: true, amount: 1 }}
    >
      <m.div
        className="absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgb(238_171_43/0.5),rgb(238_171_43/0.16)_55%,transparent)]"
        variants={{
          off: { opacity: 0 },
          // A short flicker, then steady.
          on: {
            opacity: [0, 0.8, 0.3, 1],
            transition: { duration: 0.7, delay: 0.35 },
          },
        }}
      />
      <m.div
        className="relative"
        variants={{
          off: { opacity: 0.3 },
          on: { opacity: 1, transition: { duration: 0.3, delay: 0.35 } },
        }}
      >
        <Lightbulb className="size-9 fill-ampy-gold/30 text-ampy-gold-deep" />
      </m.div>
    </m.div>
  );
}
