"use client";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { StarBurst } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import type { HeroContent } from "@/content/types";

export function HeroText({
  headline,
  headlineHighlights,
  subheadline,
  cta,
  trustLine,
}: HeroContent) {
  return (
    <div className="flex flex-col items-center text-center laptop:items-start laptop:text-left">
      <Reveal
        trigger="load"
        className="mb-4 flex items-center gap-3 max-laptop:hidden"
      >
        <StarBurst className="size-6" />
        <span aria-hidden className="block hairline-gradient w-20" />
      </Reveal>

      <SplitHeadline
        as="h1"
        trigger="load"
        highlight={headlineHighlights}
        shimmer
        stagger={0.05}
        className="max-w-full text-[length:var(--text-hero)] leading-[1.1] font-semibold tracking-[-0.02em] tablet:max-w-[640px] laptop:max-w-none"
      >
        {headline}
      </SplitHeadline>

      <Reveal
        as="p"
        trigger="load"
        delay={0.5}
        // Phones: the button comes first, to stay on the first screen.
        className="mt-5 text-[1.03125rem] leading-[1.55] text-muted-ink max-tablet:order-last tablet:max-w-[620px] tablet:text-lg laptop:max-w-[560px] laptop:text-[1.1875rem] desktop:max-w-[600px] desktop:text-xl"
      >
        {subheadline}
      </Reveal>

      <Reveal
        trigger="load"
        delay={0.7}
        className="mt-6 flex w-full flex-col items-center gap-3 laptop:items-start"
      >
        <div data-hero-cta className="max-tablet:w-full">
          <BookingTrigger
            variant="primary"
            className="max-tablet:block"
            buttonClassName="min-h-14 max-tablet:w-full"
          >
            {cta}
          </BookingTrigger>
        </div>
        <p className="text-sm text-balance text-muted-ink">{trustLine}</p>
      </Reveal>
    </div>
  );
}
