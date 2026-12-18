import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { Reveal } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { Stagger } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/button";
import { educators } from "@/content/home";
import { team } from "@/content/team";

import { EdText } from "./educators/EdText";
import { TeamCard } from "./educators/TeamCard";

// Still rendered on the server; only its JavaScript is split off.
const SubjectOrbit = dynamic(() =>
  import("./educators/SubjectOrbit").then((m) => m.SubjectOrbit),
);

const HEADING_ID = "educators-title";

export function Educators() {
  return (
    <section
      id={educators.anchor}
      aria-labelledby={HEADING_ID}
      className="relative overflow-x-clip section-y"
    >
      {/* Faint constellation of dots */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 h-[480px] w-full max-w-[720px] bg-[radial-gradient(circle,rgb(3_39_120/0.04)_4px,transparent_4.5px),radial-gradient(circle,rgb(3_39_120/0.04)_2px,transparent_2.5px)] mask-[radial-gradient(circle_at_top_right,#000_30%,transparent_75%)] bg-size-[72px_72px,36px_36px] bg-position-[0_0]"
      />

      <div className="relative container-ampy">
        <div className="grid items-center gap-10 laptop:grid-cols-12 laptop:gap-x-12 desktop:gap-x-20">
          <div className="laptop:col-span-6 desktop:col-span-7">
            <SplitHeadline
              id={HEADING_ID}
              highlight={["United Under One Roof"]}
              className="text-h2 font-semibold"
            >
              {educators.title}
            </SplitHeadline>
            <div className="mt-6 max-w-[62ch] space-y-5 text-lead text-pretty text-muted-ink">
              {educators.paragraphs.map((paragraph, index) => (
                <Reveal as="p" key={index} delay={index * 0.1}>
                  <EdText>{paragraph}</EdText>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="min-w-0 laptop:col-span-6 desktop:col-span-5">
            <SubjectOrbit subjects={educators.subjects} />
          </div>
        </div>

        <Reveal
          as="h3"
          className="mt-[calc(var(--section-y)*0.6)] text-center text-h3 font-semibold"
        >
          {educators.teamsHeading}
        </Reveal>
        <Stagger
          gap={0.12}
          className="mt-8 grid gap-5 tablet:auto-rows-fr tablet:grid-cols-2 laptop:mt-10 laptop:grid-cols-3 laptop:gap-6"
        >
          {educators.teams.map((entry) => (
            <TeamCard key={entry.id} team={entry} />
          ))}
        </Stagger>
        <Reveal className="mt-10 text-center laptop:text-left">
          <Button
            asChild
            variant="outline"
            className="group/team h-auto min-h-12 border-ampy-royal/30 px-6 py-2 text-[15px] text-ampy-royal hover:text-ampy-royal active:bg-surface tablet:text-base"
          >
            <Link href="/academic-team">
              {/* The label's "→" is drawn as the gold icon. */}
              {team.page.homeLinkLabel.replace(/ →$/, "")}
              <ArrowRight
                aria-hidden
                className="size-5 text-ampy-gold transition-transform group-hover/team:translate-x-1"
              />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
