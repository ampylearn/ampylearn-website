"use client";

import { useRef } from "react";

import { StarBurst } from "@/components/brand/motifs";
import { gsap, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";

import { MathArt } from "./MathArt";

/** The dark panel. It grows into place as it arrives. */
export function ClosingPanel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, reduce } = context.conditions as MediaConditions;
        if (reduce) return;
        gsap.from(ref.current, {
          scale: 0.96,
          borderRadius: 56,
          ...(laptopUp
            ? {
                ease: "none",
                scrollTrigger: {
                  trigger: ref.current,
                  start: "top bottom",
                  end: "top 40%",
                  scrub: 0.5,
                },
              }
            : {
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: ref.current,
                  start: "top 85%",
                  once: true,
                },
              }),
        });
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className="relative isolate mx-auto max-w-[1280px] overflow-hidden rounded-[24px] bg-gradient-brand-deep px-6 py-8 text-white tablet:rounded-[28px] tablet:p-14 laptop:p-20 desktop:rounded-[32px] desktop:p-24"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_100%_100%,rgb(8_212_212/0.55),transparent)] max-laptop:bg-[radial-gradient(60%_30%_at_100%_100%,rgb(8_212_212/0.4),transparent)]"
      />
      <MathArt />
      <StarBurst className="absolute top-4 right-4 size-14 motion-safe:animate-twinkle tablet:top-8 tablet:right-8 tablet:size-20 laptop:top-12 laptop:right-14 laptop:size-28" />
      {children}
    </div>
  );
}
