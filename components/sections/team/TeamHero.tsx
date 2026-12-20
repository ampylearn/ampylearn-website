import "./team-hero.css";

import { RichSegments } from "@/components/content/RichSegments";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { HeroEyebrow } from "@/components/sections/shared/HeroEyebrow";
import { ScrollCue } from "@/components/sections/shared/ScrollCue";
import { team } from "@/content/team";

import { DrawnText } from "./DrawnText";
import { TeamHeroVisual } from "./TeamHeroVisual";

const HEADING_ID = "team-intro-title";

/**
 * Mobile and tablet: the text, then the visual. Laptop and up: side by side,
 * centred by padding for the text's usual height. Real centring would move the
 * whole hero when the web font arrives and a line wraps differently.
 */
export function TeamHero() {
  const { h1, subheading, paragraphs, highlights } = team.hero;
  const [intro, background] = paragraphs;

  return (
    <section
      id="team-intro"
      aria-labelledby={HEADING_ID}
      className="relative flex flex-col overflow-clip tablet:min-h-[70svh] laptop:min-h-[min(88svh,900px)] desktop:min-h-[min(90svh,980px)]"
    >
      <div className="container-ampy grid gap-y-8 pt-8 pb-10 tablet:pt-14 tablet:pb-14 laptop:grid-cols-[minmax(0,56fr)_minmax(0,44fr)] laptop:items-start laptop:gap-x-10 laptop:pt-[max(2rem,calc((min(88svh,900px)-640px)/2))] laptop:pb-20 desktop:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] desktop:gap-x-16 desktop:pt-[max(2rem,calc((min(90svh,980px)-702px)/2))]">
        <div className="mx-auto flex w-full flex-col items-center tablet:max-w-[640px] laptop:mx-0 laptop:max-w-none laptop:items-start">
          <HeroEyebrow />
          <SplitHeadline
            as="h1"
            id={HEADING_ID}
            trigger="load"
            highlight={["Excellence"]}
            className="max-w-full text-center text-display leading-[1.1] font-semibold tracking-[-0.02em] tablet:text-[3.25rem] laptop:text-left laptop:text-[clamp(3.25rem,4.6vw,3.75rem)] desktop:text-[clamp(4.25rem,4.75vw,4.5rem)]"
          >
            {h1}
          </SplitHeadline>
          <Reveal
            as="p"
            trigger="load"
            delay={0.35}
            className="mt-4 text-center font-display text-lg leading-snug text-balance text-ampy-royal italic tablet:mt-5 tablet:text-xl laptop:text-left laptop:text-[1.375rem] desktop:text-2xl"
          >
            {subheading}
          </Reveal>
          {/* 56ch and 58ch of the web font, in px: `ch` would change as it loads. */}
          <div className="mt-6 space-y-4 text-[1.03125rem] leading-[1.6] text-pretty text-muted-ink tablet:mt-8 tablet:max-w-[620px] tablet:space-y-5 tablet:text-lg laptop:mt-7 laptop:max-w-[641px] desktop:max-w-[649px] desktop:text-xl">
            <Reveal as="p" trigger="load" delay={0.5}>
              <RichSegments segments={intro} />
            </Reveal>
            <Reveal as="p" trigger="load" delay={0.62}>
              <DrawnText className="team-underline">
                <RichSegments segments={background} />
              </DrawnText>
            </Reveal>
          </div>
          {/* The visual beside this is hidden from screen readers. */}
          <ul className="sr-only">
            {highlights.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <TeamHeroVisual names={highlights} />
      </div>
      {/* Lifted by whatever part of the hero is below the first screen. Desktop
          text reaches the middle, so there it needs a taller screen. */}
      <ScrollCue className="bottom-[max(1.25rem,calc(var(--header-h)+3.25rem-12svh))] desktop:bottom-[max(1.25rem,calc(var(--header-h)+3.25rem-10svh))] desktop:[@media(max-height:879px)]:hidden!" />
    </section>
  );
}
