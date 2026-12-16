import dynamic from "next/dynamic";

import { StaircaseIcon } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { challenges } from "@/content/home";

// Still rendered on the server; only its JavaScript is split off.
const ChallengesStory = dynamic(() =>
  import("./challenges/ChallengesStory").then((m) => m.ChallengesStory),
);

const HEADING_ID = "approach-title";

export function Challenges() {
  return (
    <section
      id={challenges.anchor}
      aria-labelledby={HEADING_ID}
      className="relative section-y"
    >
      {/* White on white: a soft line between the hero and this section */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 mx-auto hairline-gradient max-w-[1280px] opacity-40"
      />
      <div className="container-ampy flex flex-col items-center gap-6 text-center laptop:items-start laptop:text-left desktop:grid desktop:grid-cols-12 desktop:items-end desktop:gap-x-12">
        <div className="desktop:col-span-7">
          <div
            aria-hidden
            className="mb-5 flex items-center justify-center gap-3 laptop:justify-start"
          >
            <StaircaseIcon className="size-7" />
            <span className="block hairline-gradient w-16" />
          </div>
          <SplitHeadline
            id={HEADING_ID}
            highlight={["Effortless"]}
            className="text-h2 font-semibold"
          >
            {challenges.title}
          </SplitHeadline>
        </div>
        <Reveal
          as="p"
          delay={0.15}
          className="max-w-[720px] text-lead text-pretty text-muted-ink desktop:col-span-5 desktop:pb-2"
        >
          {challenges.intro}
        </Reveal>
      </div>

      <ChallengesStory content={challenges} />
    </section>
  );
}
