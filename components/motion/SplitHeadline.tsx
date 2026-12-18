"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { SplitText } from "@/lib/gsapSplit";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { media, type MediaConditions } from "@/lib/gsapMedia";
import { whenNear } from "@/lib/whenNear";

type SplitHeadlineProps = {
  as?: "h1" | "h2";
  /** "load" for the hero, "inView" for everything else. */
  trigger?: "load" | "inView";
  /** Words or phrases of `children` shown in the brand gradient. */
  highlight?: string[];
  /** The highlighted words shimmer slowly. */
  shimmer?: boolean;
  /** Seconds. */
  delay?: number;
  /** Seconds between words. */
  stagger?: number;
  id?: string;
  className?: string;
  /** Plain text: it is the real heading for SEO and screen readers. */
  children: string;
};

/** Words rise out of a mask. Words only on mobile, words + lines above. */
export function SplitHeadline(props: SplitHeadlineProps) {
  // SplitText rewrites the DOM, so new text needs a fresh element.
  return <Headline key={props.children} {...props} />;
}

function Headline({
  as: Tag = "h2",
  trigger = "inView",
  highlight = [],
  shimmer = false,
  delay = 0,
  stagger = 0.06,
  children,
  ...props
}: SplitHeadlineProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const played = useRef(false);
  const highlightClass = cn(
    "text-gradient-text",
    shimmer && "gradient-shimmer",
  );
  // The hero waits for the preloader.
  const ready = useAppStore((state) => state.loaderDone) || trigger !== "load";

  useGSAP(
    () => {
      const heading = ref.current;
      if (!heading) return;

      // No preloader on this page load: the headline is already on screen, so
      // it comes into focus instead of disappearing and playing from nothing.
      const soft =
        trigger === "load" &&
        document.documentElement.dataset.loader === "skip";

      gsap.matchMedia().add(media, (context) => {
        const { mobile, reduce } = context.conditions as MediaConditions;

        if (reduce) return;
        if (!ready) {
          // The server's text is the LCP: let it paint, then hide it under the
          // preloader.
          gsap.set(heading, { visibility: "hidden", delay: 0.3 });
          return;
        }

        const split = () =>
          SplitText.create(heading, {
            type: mobile ? "words" : "words,lines",
            mask: mobile ? "words" : "lines",
            linesClass: "split-line",
            wordsClass: "split-word",
            aria: "auto", // full text as aria-label on the heading
            autoSplit: true, // re-split lines on resize and font load
            onSplit: (split) => {
              moveHighlightToWords(heading, split.words, highlightClass);

              const tween = gsap.from(split.words, {
                ...(soft
                  ? { yPercent: 12, opacity: 0.3, filter: "blur(5px)" }
                  : { yPercent: 110, opacity: 0, filter: "blur(8px)" }),
                duration: 0.9,
                ease: "power3.out",
                stagger,
                delay,
                clearProps: "filter,willChange",
                onComplete: () => {
                  played.current = true;
                },
                scrollTrigger:
                  trigger === "inView" && !played.current
                    ? { trigger: heading, start: "top 85%", once: true }
                    : undefined,
              });
              // Crossing a breakpoint must not replay it.
              if (played.current) tween.progress(1);
              return tween;
            },
          });

        if (trigger === "load") split();
        else return whenNear(heading, () => context.add(split));
      });
    },
    { scope: ref, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} {...props}>
      {renderHighlights(children, highlight, highlightClass)}
    </Tag>
  );
}

/**
 * Browsers do not paint `background-clip: text` through animated children, so
 * once split, the gradient goes on each word. SplitText.revert() undoes it.
 */
function moveHighlightToWords(
  heading: Element,
  words: Element[],
  className: string,
) {
  for (const word of words) {
    if (word.closest("[data-highlight]")) {
      word.classList.add(...className.split(" "));
    }
  }
  for (const span of heading.querySelectorAll("[data-highlight]")) {
    span.classList.remove(...className.split(" "));
  }
}

function renderHighlights(
  text: string,
  highlight: string[],
  className: string,
) {
  if (highlight.length === 0) return text;

  const phrases = highlight.map((phrase) =>
    phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  // Whole words only. The capture group makes every odd part a match.
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(${phrases.join("|")})(?![\\p{L}\\p{N}])`,
    "u",
  );

  return text.split(pattern).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} data-highlight="" className={className}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
