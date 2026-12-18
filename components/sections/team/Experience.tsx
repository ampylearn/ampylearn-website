import "./experience/experience.css";

import {
  Calculator,
  Check,
  Timer,
  TrendingDown,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { CSSProperties } from "react";

import { RichSegments } from "@/components/content/RichSegments";
import { DrawSVGPath } from "@/components/motion/DrawSVGPath";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { team } from "@/content/team";

import { DrawnText } from "./DrawnText";

// Still rendered on the server; only its JavaScript and data are split off.
const Globe = dynamic(() => import("./experience/Globe").then((m) => m.Globe));

const HEADING_ID = "experience-title";
/** One for each of `challengeExamples`. */
const CHALLENGE_ICONS = [Calculator, TrendingDown, Timer];

/** Phones and tablets: one column. Laptop and up: the globe stays alongside. */
export function Experience() {
  const {
    heading,
    lead,
    paragraph1,
    challengeExamples,
    curricula,
    examinations,
    paragraph2,
    closingTriadParts,
  } = team.experience;

  return (
    <section
      id="experience"
      aria-labelledby={HEADING_ID}
      className="relative section-y"
    >
      <div className="container-ampy">
        <div className="mx-auto tablet:max-w-[680px] laptop:max-w-none">
          <div className="grid gap-y-12 laptop:grid-cols-12 laptop:gap-x-12 desktop:gap-x-16">
            <div className="laptop:col-span-7">
              <SplitHeadline
                id={HEADING_ID}
                highlight={["Rely On"]}
                className="text-center text-h2 font-semibold laptop:text-left"
              >
                {heading}
              </SplitHeadline>
              <Reveal
                as="p"
                className="mx-auto mt-6 max-w-[30ch] text-center font-display text-[1.25rem] leading-[1.4] font-semibold text-balance text-ampy-royal italic tablet:text-[1.5rem] laptop:mx-0 laptop:text-left desktop:text-[1.625rem]"
              >
                {lead}
              </Reveal>
              <svg
                aria-hidden
                viewBox="0 0 200 24"
                className="mx-auto mt-4 w-44 max-w-full text-ampy-cyan laptop:mx-0 laptop:w-52"
              >
                <DrawSVGPath
                  d="M3 21 C46 5 122 -1 197 9"
                  strokeWidth="2.5"
                  duration={1}
                />
              </svg>

              <p className="mt-8 max-w-[68ch] text-pretty text-muted-ink">
                <DrawnText className="marked-text" amount={0.5}>
                  <RichSegments
                    segments={paragraph1}
                    parts={challengeExamples}
                    renderPart={(phrase) => {
                      const order = challengeExamples.indexOf(phrase);
                      return (
                        <Mark order={order} icon={CHALLENGE_ICONS[order]}>
                          {phrase}
                        </Mark>
                      );
                    }}
                  />
                </DrawnText>
              </p>

              <div className="mt-10 space-y-7">
                <Coverage id="curricula" {...curricula} />
                <Coverage id="examinations" {...examinations} />
              </div>
            </div>

            <div className="laptop:col-span-5">
              <div className="laptop:sticky laptop:top-[calc(var(--header-h)+40px)]">
                <Globe />
              </div>
            </div>
          </div>

          <p className="mt-12 max-w-[68ch] text-pretty text-muted-ink laptop:mt-16">
            <RichSegments segments={paragraph2} />
          </p>
          <Stagger
            as="p"
            gap={0.2}
            amount={0.3}
            className="mt-10 font-display text-[1.5rem] leading-[1.25] font-semibold max-laptop:text-center tablet:text-[1.875rem] laptop:mt-12 laptop:text-[2.125rem] desktop:text-[2.5rem]"
          >
            {closingTriadParts.map((part) => {
              const firstWord = part.split(" ", 1)[0];
              return (
                <StaggerItem
                  as="span"
                  key={part}
                  className="block text-balance not-last:mb-2"
                >
                  <span className="text-gradient-text">{firstWord}</span>
                  {part.slice(firstWord.length)}{" "}
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/** A marker drawn behind the text, and an icon that never leaves its first word. */
function Mark({
  order,
  icon: Icon,
  children,
}: {
  order: number;
  icon: LucideIcon;
  children: string;
}) {
  const space = children.indexOf(" ", 2);

  return (
    <span className="mark" style={{ "--order": order } as CSSProperties}>
      <span className="whitespace-nowrap">
        <Icon
          aria-hidden
          className="mr-1 inline size-[1.05em] align-[-0.16em] text-ampy-royal"
        />
        {children.slice(0, space)}
      </span>
      {children.slice(space)}
    </span>
  );
}

/** A label and its pills: "Curricula, list, 5 items". */
function Coverage({
  id,
  label,
  items,
}: {
  id: string;
  label: string;
  items: string[];
}) {
  const labelId = `experience-${id}`;

  return (
    <div className="flex flex-col gap-3 tablet:items-center laptop:items-start">
      <p className="flex items-center gap-2 text-[0.8125rem] font-bold tracking-[0.1em] text-ampy-navy uppercase">
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-full bg-ampy-royal text-white"
        >
          <Check className="size-3" strokeWidth={3.5} />
        </span>
        <span id={labelId}>{label}</span>
      </p>
      <Stagger
        as="ul"
        gap={0.05}
        aria-labelledby={labelId}
        className="flex flex-wrap gap-2.5 tablet:justify-center tablet:gap-3 laptop:justify-start"
      >
        {items.map((item) => (
          <StaggerItem as="li" key={item}>
            <span className="coverage-pill flex min-h-10 items-center rounded-full px-4 py-1.5 text-sm leading-tight font-semibold shadow-soft tablet:min-h-11 tablet:px-5 tablet:text-base">
              {item}
            </span>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}
