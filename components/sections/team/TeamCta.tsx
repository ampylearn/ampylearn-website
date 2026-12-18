import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { StaircaseIcon, StarBurst, Swoosh } from "@/components/brand/motifs";
import { Reveal } from "@/components/motion/Reveal";
import { team } from "@/content/team";

/** The page's sign-off: only a button and its trust line. */
export function TeamCta() {
  const { button, trustLine } = team.cta;

  return (
    // data-closing-cta hides the sticky mobile CTA bar here.
    <section
      data-closing-cta
      aria-label={button}
      className="relative section-y"
    >
      {/* White on white: a soft line after the previous section */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 mx-auto hairline-gradient max-w-[1280px] opacity-40"
      />
      <div className="container-ampy">
        <Reveal
          y={0}
          scale={0.97}
          className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-[28px] bg-gradient-brand-deep px-6 py-8 text-center text-white shadow-lift tablet:p-12 laptop:p-16 desktop:p-18"
        >
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(50%_90%_at_100%_100%,rgb(8_212_212/0.22),transparent)]"
          />
          <Swoosh className="absolute -bottom-1/3 -left-[6%] -z-10 w-[70%] opacity-20" />
          <StaircaseIcon className="absolute right-[4%] -bottom-2 -z-10 size-28 opacity-8 tablet:size-40 laptop:size-52" />
          <StarBurst className="mb-1 size-10 motion-safe:animate-twinkle laptop:size-12" />
          <BookingTrigger
            variant="light"
            className="max-tablet:block max-tablet:w-full"
            buttonClassName="max-tablet:w-full max-tablet:px-3 max-tablet:text-[15px] max-tablet:leading-tight"
          >
            {button}
          </BookingTrigger>
          <p className="text-sm text-balance text-white tablet:text-base">
            {trustLine}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
