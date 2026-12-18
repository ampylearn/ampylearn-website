import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { RichSegments } from "@/components/content/RichSegments";
import { TiltCard } from "@/components/motion/TiltCard";
import type { TeamPoint } from "@/content/types";

/** A question someone asks, quotes included. */
const QUOTED_QUESTION = /"[^"]*\?"/g;

type CuriousCardProps = {
  point: TeamPoint;
  icon: LucideIcon;
  /** 0 to 1: the card's place along the brand gradient. */
  hue: number;
};

export function CuriousCard({
  point: { lead, body },
  icon: Icon,
  hue,
}: CuriousCardProps) {
  const questions = body.flatMap(
    ({ text }) => text.match(QUOTED_QUESTION) ?? [],
  );

  return (
    <TiltCard
      maxTilt={5}
      className="group h-full overflow-hidden rounded-[24px] glass p-6 pt-8 shadow-soft laptop:p-8 laptop:pt-10 desktop:p-10 desktop:pt-12"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--color-ampy-aqua),var(--color-ampy-cyan),var(--color-ampy-sky),var(--color-ampy-royal),var(--color-ampy-navy))] bg-size-[500%_100%]"
        style={{ backgroundPosition: `${hue * 100}% 0` } as CSSProperties}
      />
      <div aria-hidden className="relative size-13">
        {/* The spark of curiosity: hover or press. Always softly on without motion. */}
        <span className="absolute -inset-5 rounded-full bg-[radial-gradient(closest-side,rgb(238_171_43/0.6),rgb(238_171_43/0.2)_60%,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-active:opacity-100 motion-reduce:opacity-50 motion-reduce:transition-none" />
        <span className="relative grid size-full place-items-center rounded-full border border-border-soft bg-white text-ampy-royal shadow-soft">
          <Icon className="size-6" />
        </span>
      </div>
      <h3 className="mt-5 text-[1.3125rem] leading-[1.2] font-semibold laptop:text-[1.5rem]">
        {lead}
      </h3>
      <p className="mt-3 text-base leading-[1.65] text-pretty text-muted-ink laptop:text-[1.0625rem]">
        <RichSegments
          segments={body}
          parts={questions}
          renderPart={(question) => (
            <span className="mt-1.5 inline-block rounded-2xl rounded-tl-sm bg-surface px-3 py-1.5 leading-[1.45] text-ampy-navy">
              {question}
            </span>
          )}
        />
      </p>
    </TiltCard>
  );
}
