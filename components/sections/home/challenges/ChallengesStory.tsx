"use client";

import "./challenges.css";

import { useRef, useState } from "react";

import { Reveal } from "@/components/motion/Reveal";
import type { ChallengesContent } from "@/content/types";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { scrollToPosition } from "@/lib/scroll";

import { ChallengeCard } from "./ChallengeCard";
import { ProgressSteps } from "./ProgressSteps";
import { PINNED_QUERY, usePinnedTrack } from "./usePinnedTrack";

/**
 * One set of cards, two layouts: a pinned horizontal track for a mouse on a
 * laptop or desktop (the `pinned:` variant in globals.css), a vertical stack
 * everywhere else.
 */
export function ChallengesStory({ content }: { content: ChallengesContent }) {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);
  const pinned = useMediaQuery(PINNED_QUERY);
  const { positionOf } = usePinnedTrack({ stage, track, setCurrent });

  const goTo = (index: number) => {
    const card =
      track.current?.querySelectorAll<HTMLElement>("[data-card]")[index];
    const target = positionOf(index) ?? card;
    if (target !== undefined) scrollToPosition(target);
  };

  const steps = { count: content.items.length, current, onSelect: goTo };

  return (
    <div
      ref={stage}
      className="mt-10 tablet:mt-12 pinned:[container-type:inline-size] pinned:flex pinned:h-[calc(100svh-var(--header-h))] pinned:flex-col pinned:overflow-clip"
      onFocus={(event) => {
        // Tabbing to a card that is off to the side brings it in.
        if (!pinned || !event.target.matches(":focus-visible")) return;
        const card = event.target.closest<HTMLElement>("[data-card]");
        const index = Number(card?.dataset.card ?? current);
        if (index !== current) goTo(index);
      }}
    >
      {!pinned && (
        <div className="sticky-steps sticky z-20 mb-6 hidden tablet:block">
          <ProgressSteps {...steps} mini />
        </div>
      )}

      <div
        ref={track}
        className="challenge-track container-ampy flex flex-col gap-6 tablet:gap-10 pinned:mx-0 pinned:w-max pinned:max-w-none pinned:flex-1 pinned:flex-row pinned:items-center pinned:gap-8 pinned:px-[calc((100cqw-var(--card-w))/2)]"
      >
        {content.items.map((challenge, index) => (
          <Reveal
            key={challenge.id}
            amount={0.1}
            className="pinned:h-(--card-h) pinned:w-(--card-w) pinned:shrink-0"
          >
            <ChallengeCard
              challenge={challenge}
              index={index}
              content={content}
              pinned={pinned}
              centred={current === index}
            />
          </Reveal>
        ))}
      </div>

      {pinned && (
        <div className="container-ampy shrink-0 pb-4">
          <ProgressSteps {...steps} />
        </div>
      )}
    </div>
  );
}
