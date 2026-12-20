"use client";

import { useInView } from "motion/react";
import { useRef, type CSSProperties } from "react";

import { Reveal } from "@/components/motion/Reveal";
import type { Step } from "@/content/types";

type StepItemProps = {
  step: Step;
  index: number;
  pinned: boolean;
  /** Pinned only: the line has climbed this far. */
  reached: boolean;
};

export function StepItem({ step, index, pinned, reached }: StepItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const numeral = `0${step.number}`;
  // "Step 1: Title" → "Step 1:"
  const label = step.title.slice(0, -step.shortTitle.length).trim();

  return (
    <li
      className="step-item group relative pl-15 tablet:pl-[calc(64px+var(--index)*8%)]"
      data-active={pinned ? reached : inView}
      style={{ "--index": index } as CSSProperties}
    >
      {/* Timeline: the node on the line, and a rail out to the card */}
      <div aria-hidden className="pinned:hidden">
        <div className="absolute top-[39px] left-[22px] hidden h-0.5 w-[calc(42px+var(--index)*8%)] bg-linear-to-r from-ampy-royal/50 to-ampy-cyan/40 tablet:block" />
        <div className="step-node absolute top-4 left-0 grid size-11 place-items-center rounded-full font-display text-lg font-bold tablet:top-[30px] tablet:left-3 tablet:size-5 tablet:text-[0px]">
          {numeral}
        </div>
      </div>

      <Reveal amount={0.2}>
        <div
          ref={ref}
          data-land=""
          className="step-card rounded-[20px] border border-border-soft bg-white p-5 shadow-soft tablet:p-7"
        >
          <div
            aria-hidden
            className="step-numeral relative hidden w-fit font-display font-bold tablet:block"
          >
            <span className="step-numeral-outline">{numeral}</span>
            <span className="step-numeral-fill absolute inset-0 text-gradient-brand">
              {numeral}
            </span>
          </div>
          <p className="font-sans text-sm font-bold tracking-wide text-ampy-royal">
            {label}
          </p>
          <h3 className="step-title mt-1 font-semibold">{step.shortTitle}</h3>
          <p className="step-body mt-2 text-muted-ink">{step.body}</p>
        </div>
      </Reveal>
    </li>
  );
}
