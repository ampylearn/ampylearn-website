import "./status.css";

import { Logo } from "@/components/brand/Logo";
import { EMBLEM } from "@/components/layout/preloader/anchors";
import { Glow } from "@/components/layout/preloader/overlays/Glow";
import { Reveal } from "@/components/motion/Reveal";
import { OUTLINED } from "@/components/sections/shared/outlined";
import { cn } from "@/lib/utils";

import { HideMobileCta } from "./HideMobileCta";

type StatusPageProps = {
  /** Large and decorative, e.g. "404". */
  code?: string;
  heading: string;
  line: string;
  /** Buttons: full width on phones, side by side above. */
  actions: React.ReactNode;
  children?: React.ReactNode;
};

/** The 404 and error pages: the emblem, then the text beside it on laptops. */
export function StatusPage({
  code,
  heading,
  line,
  actions,
  children,
}: StatusPageProps) {
  return (
    <div className="container-ampy flex min-h-[calc(100svh-var(--header-h))] flex-col items-center justify-center gap-8 py-12 text-center tablet:gap-10 tablet:py-16 laptop:flex-row laptop:gap-20 laptop:text-left desktop:gap-32">
      <HideMobileCta />
      <div className="status-emblem relative isolate shrink-0">
        <Glow name="status-glow" at={EMBLEM.star} size="62%" />
        <Logo
          variant="emblem"
          priority
          sizes="(min-width: 64rem) 240px, (min-width: 48rem) 200px, 160px"
          className="h-auto w-[160px] tablet:w-[200px] laptop:w-[240px]"
        />
      </div>

      <div className="flex w-full max-w-[560px] flex-col items-center laptop:items-start">
        {code && (
          <p
            aria-hidden
            className={cn(
              OUTLINED,
              "mb-3 text-[5.5rem] leading-none text-white tablet:text-[7.5rem] laptop:text-[9rem]",
            )}
          >
            {code}
          </p>
        )}
        <h1 className="text-h2 font-semibold">{heading}</h1>
        <p className="mt-4 text-lead text-balance text-muted-ink">{line}</p>
        <Reveal trigger="load" delay={0.25} className="mt-8 w-full">
          <div className="flex flex-col gap-3 tablet:flex-row tablet:flex-wrap tablet:justify-center laptop:justify-start">
            {actions}
          </div>
        </Reveal>
        {children}
      </div>
    </div>
  );
}
