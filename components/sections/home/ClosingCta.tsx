import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { StarBurst } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { closing } from "@/content/home";

import { ClosingPanel } from "./closing/ClosingPanel";
import { ClosingQuote } from "./closing/ClosingQuote";

const QUOTE_ID = "closing-quote";

export function ClosingCta() {
  return (
    <section
      data-closing-cta
      aria-labelledby={QUOTE_ID}
      className="relative overflow-x-clip section-y"
    >
      <div className="container-ampy">
        <ClosingPanel>
          <div className="relative flex flex-col items-center text-center laptop:w-8/12 laptop:items-start laptop:text-left">
            <figure>
              <span
                aria-hidden
                className="block h-[0.42em] font-display text-[6rem] leading-none text-ampy-gold select-none tablet:text-[8rem] laptop:text-[11rem]"
              >
                “
              </span>
              <ClosingQuote id={QUOTE_ID}>{closing.quote}</ClosingQuote>
              <Reveal as="div" delay={0.5}>
                <figcaption className="mt-6 text-[0.8125rem] font-semibold tracking-[0.04em] text-balance text-cyan-100 uppercase tablet:text-base tablet:tracking-[0.1em]">
                  {closing.attribution}
                </figcaption>
              </Reveal>
            </figure>
            <Reveal
              as="p"
              className="mt-6 max-w-[640px] text-lead text-pretty text-white/85 tablet:mt-8"
            >
              {closing.subtext}
            </Reveal>
            <Reveal
              delay={0.1}
              amount={0}
              className="mt-8 max-tablet:w-full tablet:mt-10"
            >
              <BookingTrigger
                variant="light"
                className="max-tablet:block"
                buttonClassName="max-tablet:w-full max-tablet:px-3 max-tablet:text-[15px] max-tablet:leading-tight"
              >
                <StarBurst className="size-6" />
                {closing.cta}
              </BookingTrigger>
            </Reveal>
          </div>
        </ClosingPanel>
      </div>
    </section>
  );
}
