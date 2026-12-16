"use client";

import { Atom, Route, Sprout, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import type { CSSProperties } from "react";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import type { ProgramBand } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Look = { icon: LucideIcon; from: string; to: string; tint: string };

// The logo's gradient, from aqua up to navy.
const LOOKS: Record<ProgramBand["id"], Look> = {
  "6-8": { icon: Sprout, from: "#0bebd8", to: "#08d4d4", tint: "#f0fdfc" },
  "9-10": { icon: Route, from: "#08d4d4", to: "#0090f0", tint: "#eff8ff" },
  "11-12": { icon: Atom, from: "#0363cb", to: "#032778", tint: "#eef3fd" },
};

export function ProgramCard({ band }: { band: ProgramBand }) {
  const reduced = useReducedMotion();
  const { icon: Icon, from, to, tint } = LOOKS[band.id];

  return (
    <motion.article
      className="program-card"
      style={{ "--from": from, "--to": to, "--tint": tint } as CSSProperties}
      whileHover="hover"
    >
      <motion.div
        aria-hidden
        className="program-icon"
        style={{ transformPerspective: 600 }}
        variants={reduced ? {} : { hover: { rotateY: 360 } }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      >
        <Icon className="size-7" />
      </motion.div>
      <h3 className="mt-5 text-[2rem] leading-tight font-semibold whitespace-nowrap min-[900px]:max-laptop:text-[1.625rem] laptop:max-desktop:text-[1.875rem] desktop:text-[2.5rem]">
        {band.grades}
      </h3>
      <p className="mt-3 w-fit rounded-2xl bg-white px-3.5 py-1.5 text-[0.9375rem] leading-snug font-semibold text-ampy-royal">
        {band.tagline}
      </p>
      <p className="mt-4 mb-6 text-ampy-navy">{band.body}</p>
      <BookingTrigger
        variant="compact"
        prefill={{ gradeBand: band.id }}
        className="mt-auto block"
        buttonClassName="h-auto min-h-12 w-full px-3 py-2 leading-tight text-balance whitespace-normal"
      />
    </motion.article>
  );
}
