import { Check } from "lucide-react";

import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { programs } from "@/content/home";

import { ProgramCards } from "./programs/ProgramCards";

const HEADING_ID = "programs-title";

export function Programs() {
  return (
    <section
      id={programs.anchor}
      aria-labelledby={HEADING_ID}
      className="relative overflow-x-clip section-y"
    >
      <div className="container-ampy">
        <SplitHeadline
          id={HEADING_ID}
          highlight={["Grades 6 to 12"]}
          className="text-center text-h2 font-semibold"
        >
          {programs.title}
        </SplitHeadline>

        <ProgramCards bands={programs.bands} />

        {/* Laptop+: clear of the cards, which hang 48px lower */}
        <Reveal
          as="p"
          className="mx-auto mt-10 max-w-[720px] text-center text-lead text-balance laptop:mt-28"
        >
          {programs.boardsLine}
        </Reveal>
        <Stagger
          as="ul"
          className="mt-6 grid grid-cols-2 gap-3 tablet:flex tablet:flex-wrap tablet:justify-center"
        >
          {programs.boardsPills.map((board) => (
            <StaggerItem
              as="li"
              key={board}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full glass px-3 py-2 text-sm leading-tight font-semibold shadow-soft tablet:px-5 tablet:text-base"
            >
              <Check
                aria-hidden
                className="size-4 shrink-0 text-ampy-royal"
                strokeWidth={3}
              />
              {board}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
