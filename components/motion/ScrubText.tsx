"use client";

import { Fragment, useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { SplitText } from "@/lib/gsapSplit";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { cn } from "@/lib/utils";
import { whenNear } from "@/lib/whenNear";

import { DrawSVGPath } from "./DrawSVGPath";

type ScrubTextProps = {
  paragraphs: string[];
  /** A sentence of the text, set on its own line: italic, underlined in gold. */
  emphasis?: string;
  className?: string;
  paragraphClassName?: string;
};

/**
 * Laptop+: words light up as you scroll. Mobile and tablet: each paragraph
 * fades in. Reduced motion: static.
 */
export function ScrubText(props: ScrubTextProps) {
  // SplitText rewrites the DOM, so new text needs a fresh element.
  return <Scrub key={props.paragraphs.join("\n")} {...props} />;
}

// A slower light-up on big screens.
const queries = { ...media, desktop: "(min-width: 1440px)" };

function Scrub({
  paragraphs,
  emphasis,
  className,
  paragraphClassName,
}: ScrubTextProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      gsap.matchMedia().add(queries, (context) => {
        const { laptopUp, desktop, reduce } =
          context.conditions as MediaConditions & { desktop: boolean };
        if (reduce) return;

        const setUp = () => {
          if (laptopUp) {
            // Only elements React will never update: SplitText rewrites them.
            const split = SplitText.create(
              root.querySelectorAll("[data-words]"),
              {
                type: "words",
                tag: "span",
                aria: "none", // inline spans: still read as normal sentences
              },
            );
            gsap.fromTo(
              split.words,
              { opacity: 0.15 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: {
                  trigger: root,
                  start: "top 80%",
                  end: desktop ? "bottom 45%" : "bottom 55%",
                  scrub: desktop ? 0.8 : 0.4,
                },
              },
            );
            return;
          }

          for (const element of root.querySelectorAll("p")) {
            gsap.from(element, {
              opacity: 0,
              duration: 0.8,
              ease: "power1.out",
              scrollTrigger: { trigger: element, start: "top 85%", once: true },
            });
          }
        };
        return whenNear(root, () => context.add(setUp));
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("space-y-[1em]", className)}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={paragraphClassName}>
          {emphasis && paragraph.includes(emphasis) ? (
            <EmphasisedText text={paragraph} emphasis={emphasis} />
          ) : (
            <span data-words="">{paragraph}</span>
          )}
        </p>
      ))}
    </div>
  );
}

function EmphasisedText({
  text,
  emphasis,
}: {
  text: string;
  emphasis: string;
}) {
  return text.split(emphasis).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <span className="relative mx-auto mt-[0.35em] block w-fit pb-[0.6em] text-balance italic">
          <span data-words="">{emphasis}</span>
          <svg
            aria-hidden
            viewBox="0 0 500 16"
            className="absolute inset-x-0 bottom-0 w-full overflow-visible text-ampy-gold"
          >
            <DrawSVGPath
              d="M6 12 C130 2 340 2 494 8"
              strokeWidth="4"
              delay={0.4}
            />
          </svg>
        </span>
      )}
      {part && <span data-words="">{part}</span>}
    </Fragment>
  ));
}
