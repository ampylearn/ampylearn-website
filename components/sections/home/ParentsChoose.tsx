import { DrawSVGPath } from "@/components/motion/DrawSVGPath";
import { ScrubText } from "@/components/motion/ScrubText";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { parentsChoose } from "@/content/home";

import { TwinkleStar } from "./parents/TwinkleStar";

const HEADING_ID = "parents-title";

export function ParentsChoose() {
  return (
    <section
      aria-labelledby={HEADING_ID}
      className="relative overflow-clip bg-surface py-[calc(var(--section-y)*1.2)]"
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full opacity-5"
      >
        <defs>
          <linearGradient id="parents-swoosh">
            <stop offset="0" stopColor="#08d4d4" />
            <stop offset="1" stopColor="#032778" />
          </linearGradient>
        </defs>
        <DrawSVGPath
          mode="auto"
          d="M-4 104 C14 48 52 12 94 5"
          stroke="url(#parents-swoosh)"
          strokeWidth="3"
        />
      </svg>
      <TwinkleStar className="absolute top-[5%] left-[94%] -translate-1/2" />

      <div className="relative mx-auto max-w-[calc(880px+2.5rem)] px-5 text-center tablet:max-w-[calc(880px+5rem)] tablet:px-10">
        <SplitHeadline
          id={HEADING_ID}
          highlight={["Every Step of the Way"]}
          className="text-h2 font-semibold"
        >
          {parentsChoose.title}
        </SplitHeadline>
        <ScrubText
          paragraphs={parentsChoose.paragraphs}
          emphasis={parentsChoose.emphasisSentence}
          className="mt-10 space-y-[1.2em] font-display text-[1.25rem] leading-normal tablet:mt-12 tablet:text-[1.5rem] laptop:mt-14 laptop:text-[1.75rem] desktop:text-[1.875rem]"
          paragraphClassName="text-pretty"
        />
      </div>
    </section>
  );
}
