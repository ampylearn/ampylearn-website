"use client";

import { useRef, type SVGProps } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { whenNear } from "@/lib/whenNear";

type DrawSVGPathProps = Omit<
  SVGProps<SVGPathElement>,
  "ref" | "pathLength" | "strokeDasharray" | "strokeDashoffset"
> & {
  d: string;
  /** "scrub" follows the scroll; "inView" plays once; "auto" scrubs on laptop+ only. */
  mode?: "scrub" | "inView" | "auto";
  /** Seconds, when it plays once. */
  duration?: number;
  delay?: number;
};

/** A <path> that draws itself. Use inside any <svg>; style it with stroke props. */
export function DrawSVGPath({
  mode = "inView",
  duration = 1.6,
  delay = 0,
  ...props
}: DrawSVGPathProps) {
  const ref = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const path = ref.current;
      const svg = path?.ownerSVGElement;
      if (!path || !svg) return;

      gsap.matchMedia().add(media, (context) => {
        const { laptopUp, reduce } = context.conditions as MediaConditions;
        if (reduce) return; // fully drawn

        const setUp = () => {
          // pathLength=100 normalises the length. 101 hides the round cap's dot.
          gsap.set(path, { strokeDasharray: "100 102", strokeDashoffset: 101 });

          if (mode === "scrub" || (mode === "auto" && laptopUp)) {
            gsap.to(path, {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: svg,
                start: "top 85%",
                end: "bottom 45%",
                scrub: true,
              },
            });
          } else {
            gsap.to(path, {
              strokeDashoffset: 0,
              duration,
              delay,
              ease: "power2.inOut",
              scrollTrigger: { trigger: svg, start: "top 80%", once: true },
            });
          }
        };
        return whenNear(svg, () => context.add(setUp));
      });
    },
    { dependencies: [mode, duration, delay], revertOnUpdate: true },
  );

  return (
    <path
      ref={ref}
      pathLength={100}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      {...props}
    />
  );
}
