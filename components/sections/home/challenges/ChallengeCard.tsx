"use client";

import { useInView } from "motion/react";
import { useRef } from "react";

import { StarBurst } from "@/components/brand/motifs";
import type { Challenge, ChallengesContent } from "@/content/types";

import { BlocksArt } from "./illustrations/BlocksArt";
import { DotsArt } from "./illustrations/DotsArt";
import { IcebergArt } from "./illustrations/IcebergArt";
import { SpotlightArt } from "./illustrations/SpotlightArt";
import { LbdMiniSim } from "./LbdMiniSim";

type ChallengeCardProps = {
  challenge: Challenge;
  index: number;
  content: ChallengesContent;
  pinned: boolean;
  /** Pinned only: this card is the one in the middle. */
  centred: boolean;
};

export function ChallengeCard({
  challenge,
  index,
  content,
  pinned,
  centred,
}: ChallengeCardProps) {
  const solution = useRef<HTMLDivElement>(null);
  // Stacked: each card switches on once, and stays on.
  const seen = useInView(solution, { amount: 0.55, once: true });
  const active = pinned ? centred : seen;

  return (
    <article
      data-card={index}
      data-active={active}
      aria-labelledby={challenge.id}
      className="challenge-card relative grid grid-cols-1 rounded-[28px] bg-[#f3f5f9] p-2 min-[900px]:grid-cols-2 pinned:h-full pinned:grid-cols-[45fr_55fr] pinned:grid-rows-[minmax(0,1fr)]"
    >
      <div className="flex min-w-0 flex-col p-5 pb-2 min-[900px]:justify-center min-[900px]:pb-8 tablet:p-8 tablet:pb-4 pinned:p-7 desktop:pinned:p-9">
        <div className="flex items-start justify-between gap-4">
          <p className="flex items-center gap-2 pt-1 font-sans text-xs font-bold tracking-[0.06em] text-muted-ink uppercase">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full bg-muted-ink/40"
            />
            {content.whatHappensLabel}
          </p>
          <span
            aria-hidden
            className="challenge-number -mt-2 font-display text-[56px] leading-none font-semibold select-none tablet:text-[64px] pinned:text-[72px] desktop:pinned:text-[96px]"
          >
            0{challenge.number}
          </span>
        </div>
        <h3
          id={challenge.id}
          className="mt-3 text-[22px] leading-[1.2] font-semibold tablet:mt-4 tablet:text-h3"
        >
          {challenge.shortTitle}
        </h3>
        <p className="challenge-body mt-3 text-base text-muted-ink">
          {challenge.whatHappens}
        </p>
      </div>

      <Connector />

      <div
        ref={solution}
        className="challenge-solution relative flex min-w-0 flex-col rounded-[22px] bg-white p-4 min-[900px]:justify-center tablet:p-6 pinned:min-h-0"
      >
        <div className="challenge-art relative h-[140px] shrink-0 overflow-hidden rounded-[16px] tablet:h-[190px] pinned:h-auto pinned:min-h-0 pinned:flex-1 pinned:shrink">
          <Art
            number={challenge.number}
            lbdLabel={content.lbdLabel}
            active={active}
          />
        </div>
        <div className="p-1 pt-4 tablet:pt-5">
          <p className="flex items-center gap-2 font-sans text-xs font-bold tracking-[0.06em] text-ampy-royal uppercase">
            <StarBurst className="challenge-star size-5 shrink-0" />
            {content.solutionLabel}
          </p>
          <h4 className="challenge-title mt-2 w-fit font-display text-[21px] leading-[1.2] font-semibold text-balance tablet:text-2xl">
            {challenge.solutionTitle}
          </h4>
          <p className="challenge-body mt-2 text-base">
            {challenge.solutionBody}
          </p>
        </div>
      </div>
    </article>
  );
}

function Art({
  number,
  lbdLabel,
  active,
}: {
  number: number;
  lbdLabel: string;
  active: boolean;
}) {
  switch (number) {
    case 1:
      return <SpotlightArt />;
    case 2:
      return <IcebergArt />;
    case 3:
      return <DotsArt />;
    case 4:
      return <BlocksArt />;
    default:
      return <LbdMiniSim label={lbdLabel} active={active} />;
  }
}

/** Problem flows down into solution. Side by side needs no arrow. */
function Connector() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 60"
      className="relative z-10 mx-auto -mb-1 h-14 min-[900px]:hidden"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className="connector-line"
        pathLength={1}
        d="M14 4 C58 6 58 34 32 52"
        stroke="#0363CB"
        strokeWidth="4"
      />
      <path
        className="connector-head"
        d="M34 39 L31 53 L45 50"
        stroke="#0363CB"
        strokeWidth="4"
      />
    </svg>
  );
}
