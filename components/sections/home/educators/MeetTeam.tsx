import "./meet-team.css";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { StarBurst } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { team } from "@/content/team";

import { WelcomeScene } from "./WelcomeScene";

/**
 * The way to the Academic Team page, and the highlight of this section: a
 * mentor with folded arms, who then points down at the button as it appears.
 */
export function MeetTeam() {
  const { homeHeading, welcome } = team.page;

  return (
    <Reveal className="mt-14 laptop:mt-20">
      <div className="meet-team relative isolate h-[440px] overflow-hidden rounded-[24px] bg-gradient-brand-deep shadow-lift tablet:h-[500px] tablet:rounded-[32px] laptop:h-[560px] desktop:h-[620px] short:h-[300px]">
        <div aria-hidden className="meet-rings absolute inset-0 -z-10" />
        <StarBurst className="absolute top-[18%] left-[12%] -z-10 size-8 opacity-80 max-tablet:hidden laptop:size-11" />
        <StarBurst className="absolute top-[58%] left-[22%] -z-10 size-5 opacity-60 max-tablet:hidden laptop:size-6" />
        <StarBurst className="absolute top-[26%] right-[14%] -z-10 size-6 opacity-70 max-tablet:hidden laptop:size-8" />
        <StarBurst className="absolute top-[62%] right-[21%] -z-10 size-7 opacity-60 max-tablet:hidden laptop:size-9" />

        <WelcomeScene greeting={welcome}>
          <Link
            href="/academic-team"
            className="meet-button flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-ampy-gold px-5 py-2.5 text-center text-[15px] leading-tight font-bold text-balance text-ampy-navy-950 tablet:px-7 tablet:text-base laptop:min-h-15 laptop:gap-3 laptop:px-9 laptop:text-lg short:min-h-11 short:py-1.5"
          >
            {homeHeading}
            <ArrowRight
              aria-hidden
              className="meet-arrow size-5 shrink-0 laptop:size-6"
            />
          </Link>
        </WelcomeScene>
      </div>
    </Reveal>
  );
}
