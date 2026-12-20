import "./meet-team.css";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { StarBurst } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { team } from "@/content/team";

import { Presenter } from "./Presenter";

/** The sentence comes together from these sides, two words from each. */
const SIDES = ["left", "top", "bottom", "right"] as const;

/**
 * The way to the Academic Team page, and the highlight of this section: a
 * presenter opens his hands, and the sentence flies together into a button.
 */
export function MeetTeam() {
  const words = team.page.homeHeading.split(" ");

  return (
    <Reveal className="mt-14 laptop:mt-20">
      <div className="meet-team relative isolate h-[410px] overflow-hidden rounded-[24px] bg-gradient-brand-deep shadow-lift tablet:h-[450px] tablet:rounded-[32px] laptop:h-[500px] desktop:h-[550px] short:h-[280px]">
        <div aria-hidden className="meet-rings absolute inset-0 -z-10" />
        <StarBurst className="absolute top-[18%] left-[12%] -z-10 size-8 opacity-80 max-tablet:hidden laptop:size-11" />
        <StarBurst className="absolute top-[58%] left-[20%] -z-10 size-5 opacity-60 max-tablet:hidden laptop:size-6" />
        <StarBurst className="absolute top-[26%] right-[14%] -z-10 size-6 opacity-70 max-tablet:hidden laptop:size-8" />
        <StarBurst className="absolute top-[62%] right-[19%] -z-10 size-7 opacity-60 max-tablet:hidden laptop:size-9" />

        <Presenter>
          <Link
            href="/academic-team"
            className="meet-button flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-center text-[12px] leading-tight font-bold text-ampy-navy-950 min-[24rem]:px-5 min-[24rem]:text-[13.5px] tablet:min-h-13 tablet:gap-2.5 tablet:px-7 tablet:py-2.5 tablet:text-base laptop:min-h-15 laptop:gap-3 laptop:px-9 laptop:text-lg short:min-h-11 short:py-1.5"
          >
            <span className="text-balance">
              {SIDES.map((side, index) => (
                <Fragment key={side}>
                  <span
                    data-from={side}
                    className="meet-words inline-block whitespace-nowrap"
                  >
                    {words
                      .slice(
                        index * 2,
                        index === SIDES.length - 1 ? undefined : index * 2 + 2,
                      )
                      .join(" ")}
                  </span>{" "}
                </Fragment>
              ))}
            </span>
            <ArrowRight
              aria-hidden
              className="meet-arrow size-4 shrink-0 tablet:size-5 laptop:size-6"
            />
          </Link>
        </Presenter>
      </div>
    </Reveal>
  );
}
