import { StarBurst } from "@/components/brand/motifs";
import { site } from "@/content/site";

export function TopLine() {
  return (
    <div
      role="region"
      aria-label={site.brand}
      className="bg-gradient-brand-deep text-white"
    >
      <p className="container-ampy flex min-h-8 items-center justify-center py-1 text-center font-sans text-[11.5px] leading-snug tracking-[0.02em] tablet:text-[13px]">
        <span className="text-balance">
          <StarBurst className="mr-1.5 inline-block size-4 align-[-0.25em]" />
          {site.initiativeLine}
        </span>
      </p>
    </div>
  );
}
