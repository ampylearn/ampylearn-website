import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type InstitutionPillProps = Omit<ComponentProps<"span">, "children"> & {
  name: string;
  active?: boolean;
};

/** A name in the hero's constellation. Widths are of the text. */
export function InstitutionPill({
  name,
  active = false,
  className,
  ...props
}: InstitutionPillProps) {
  return (
    <span
      {...props}
      className={cn(
        "relative box-content block w-max max-w-[104px] rounded-[18px] glass px-2.5 py-1.5 text-center text-[13px] leading-[1.3] font-semibold text-balance text-ampy-navy shadow-soft transition-[border-color,background-color] duration-300 select-none before:absolute before:-inset-1.5 tablet:max-w-[180px] tablet:px-3.5 tablet:py-2 laptop:max-w-none laptop:text-sm laptop:whitespace-nowrap",
        active && "border-ampy-cyan bg-white",
        className,
      )}
    >
      {name}
    </span>
  );
}
