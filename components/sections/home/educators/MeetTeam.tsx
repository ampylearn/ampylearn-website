import "./meet-team.css";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/Reveal";
import { team } from "@/content/team";

import { WelcomeScene } from "./WelcomeScene";

/**
 * The way to the Academic Team page, and the highlight of this section: a
 * mentor at an open door, inviting visitors in. The link covers the panel. On
 * phones all of it fits between the header and the booking bar.
 */
export function MeetTeam() {
  const { homeLinkLabel, welcome, welcomeTap } = team.page;
  const { h1, institutions } = team.hero;

  return (
    <Reveal className="mt-14 laptop:mt-20">
      <div className="meet-team group/meet relative isolate grid items-center overflow-hidden rounded-[24px] bg-gradient-brand-deep text-white shadow-lift tablet:grid-cols-2 tablet:rounded-[32px] short:grid-cols-2">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_60%,rgb(8_212_212/0.38),transparent)] max-tablet:bg-[radial-gradient(90%_45%_at_50%_20%,rgb(8_212_212/0.35),transparent)]"
        />

        <div className="px-4 pb-4 text-center min-[24rem]:pt-1 min-[24rem]:pb-5 tablet:py-8 tablet:pr-0 tablet:pl-8 tablet:text-left laptop:py-14 laptop:pr-4 laptop:pl-14 desktop:pl-20 short:py-3">
          <h3 className="text-[1.375rem] leading-[1.15] font-semibold text-balance text-white min-[24rem]:text-[1.5rem] tablet:text-[1.875rem] laptop:text-h2 short:text-[1.375rem]">
            {h1}
          </h3>
          <ul className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold min-[24rem]:text-xs tablet:mt-5 tablet:justify-start laptop:mt-6 laptop:gap-2 laptop:text-[15px] short:mt-2">
            {institutions.slice(0, 3).map((name) => (
              <li
                key={name}
                className="rounded-full border border-white/25 bg-white/10 px-2 py-1 max-tablet:nth-2:order-last min-[24rem]:px-2.5 laptop:px-3.5 laptop:py-1.5"
              >
                {name}
              </li>
            ))}
          </ul>
          <Link
            href="/academic-team"
            // ::after covers the panel. It must stay unscaled to do so: the
            // pill inside is what moves.
            className="mt-4 inline-block rounded-full after:absolute after:inset-0 after:z-10 after:content-[''] max-tablet:w-full tablet:mt-6 laptop:mt-8 short:mt-3"
          >
            <span className="meet-button flex min-h-12 items-center justify-center gap-2 rounded-full bg-ampy-gold px-2 py-2 text-center text-[13px] leading-tight font-bold text-balance text-ampy-navy-950 min-[22rem]:text-[14px] min-[24rem]:px-3 min-[24rem]:text-[14.5px] tablet:px-4 laptop:min-h-14 laptop:gap-3 laptop:px-6 laptop:py-3 laptop:text-base min-[80rem]:px-8 min-[80rem]:text-lg">
              {/* The label's "→" is drawn as the icon. */}
              {homeLinkLabel.replace(/ →$/, "")}
              <ArrowRight
                aria-hidden
                className="meet-arrow size-5 shrink-0 laptop:size-6"
              />
            </span>
          </Link>
        </div>

        <WelcomeScene
          greetings={welcome}
          tapLabel={welcomeTap}
          className="max-tablet:mx-auto max-tablet:max-w-[400px] max-tablet:not-short:order-first short:max-w-[300px] short:justify-self-center"
        />
      </div>
    </Reveal>
  );
}
