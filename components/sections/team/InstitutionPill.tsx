import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** The longest name gets the widest pill on phones; the others wrap sooner. */
const LONGEST = 1;

type InstitutionPillProps = Omit<ComponentProps<"span">, "children"> & {
  index: number;
  name: string;
  active?: boolean;
};

/** An institution's name in the hero's constellation. Widths are of the text. */
export function InstitutionPill({
  index,
  name,
  active = false,
  className,
  ...props
}: InstitutionPillProps) {
  return (
    <span
      {...props}
      className={cn(
        "relative box-content block w-max rounded-[18px] glass px-2.5 py-1.5 text-center text-[13px] leading-[1.3] font-semibold text-balance text-ampy-navy shadow-soft transition-[border-color,background-color] duration-300 select-none before:absolute before:-inset-1.5 tablet:max-w-[180px] tablet:px-3.5 tablet:py-2 laptop:max-w-none laptop:text-sm laptop:whitespace-nowrap",
        index === LONGEST ? "max-w-[140px]" : "max-w-[104px]",
        active && "border-ampy-cyan bg-white",
        className,
      )}
    >
      {name}
    </span>
  );
}
