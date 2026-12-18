"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { SplitText } from "@/lib/gsapSplit";

/** The quote, revealed line by line. */
export function ClosingQuote({
  id,
  children,
}: {
  id: string;
  children: string;
}) {
  const ref = useRef<HTMLQuoteElement>(null);
  const played = useRef(false);

  useGSAP(
    () => {
      const quote = ref.current;
      if (!quote) return;

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(quote, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          aria: "auto", // the full text as aria-label
          autoSplit: true, // again on resize, and once the italic font loads
          onSplit: ({ lines }) => {
            const tween = gsap.from(lines, {
              yPercent: 115,
              opacity: 0,
              duration: 1,
              ease: "power3.out",
              stagger: 0.14,
              onComplete: () => {
                played.current = true;
              },
              scrollTrigger: played.current
                ? undefined
                : { trigger: quote, start: "top 80%", once: true },
            });
            // A new split must not replay it.
            if (played.current) tween.progress(1);
            return tween;
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <blockquote
      ref={ref}
      id={id}
      className="text-[1.75rem] leading-[1.2] font-medium text-balance italic tablet:text-[2.5rem] laptop:text-[3.25rem] desktop:max-w-[20ch] desktop:text-[3.75rem]"
    >
      {children}
    </blockquote>
  );
}
