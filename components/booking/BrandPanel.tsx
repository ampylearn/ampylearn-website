import { StaircaseIcon, StarBurst, Swoosh } from "@/components/brand/motifs";
import { Logo } from "@/components/brand/Logo";
import { booking } from "@/content/booking";
import { cn } from "@/lib/utils";

/**
 * Laptop+: the navy panel beside the form. Hidden from screen readers: they
 * get the same trust line from the form's header.
 */
export function BrandPanel({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative hidden overflow-hidden bg-gradient-brand-deep p-8 text-white laptop:flex laptop:flex-col laptop:justify-between",
        className,
      )}
    >
      <StaircaseIcon className="absolute -right-10 -bottom-4 w-[115%] opacity-25" />
      <Swoosh className="absolute top-[34%] -left-6 w-[115%] opacity-30" />
      <StarBurst className="absolute top-[26%] right-5 size-20" />
      <div className="relative w-fit rounded-2xl bg-white p-3">
        <Logo variant="emblem" sizes="72px" className="w-18 tablet:w-18" />
      </div>
      <p className="relative font-display text-[1.375rem] leading-snug font-semibold text-balance">
        {booking.trustLine}
      </p>
    </div>
  );
}
