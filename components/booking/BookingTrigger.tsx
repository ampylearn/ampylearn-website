"use client";

import { useEffect, useRef } from "react";

import {
  GoldSparkle,
  type GoldSparkleHandle,
} from "@/components/motion/GoldSparkle";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { site } from "@/content/site";
import { useAppStore, type BookingPrefill } from "@/lib/store";
import { cn } from "@/lib/utils";

const LARGE =
  "h-auto min-h-13 px-6 py-3 text-base whitespace-normal tablet:px-8";

const VARIANTS = {
  /** Main CTA on light sections. */
  primary: { variant: "brand", className: LARGE },
  /** Main CTA on dark sections. */
  light: {
    variant: "secondary",
    className: cn(LARGE, "bg-white hover:bg-surface"),
  },
  /** Beside a more important button. */
  outline: {
    variant: "outline",
    className: cn(
      LARGE,
      "border-ampy-royal/30 text-ampy-royal hover:text-ampy-royal active:bg-surface",
    ),
  },
  /** Header. */
  compact: { variant: "brand", className: "px-5 text-sm" },
  /** Fills its container: menu and mobile bar. */
  full: {
    variant: "default",
    className:
      "h-auto min-h-13 w-full bg-linear-to-r from-ampy-royal to-ampy-navy px-3 py-2 text-[15px] leading-tight whitespace-normal",
  },
} as const;

/** Lets the gold sparkle be seen before the dialog covers it. */
const SPARKLE_MS = 200;

type BookingTriggerProps = {
  variant?: keyof typeof VARIANTS;
  prefill?: BookingPrefill;
  /** Replaces the default action (opening the booking dialog). */
  onActivate?: () => void;
  /** Classes for the wrapper: position and visibility. */
  className?: string;
  /** Classes for the button itself. */
  buttonClassName?: string;
  /** Defaults to site.primaryCta. */
  children?: React.ReactNode;
};

/** The CTA button. Every "book a session" button on the site is one of these. */
export function BookingTrigger({
  variant = "primary",
  prefill,
  onActivate,
  className,
  buttonClassName,
  children = site.primaryCta,
}: BookingTriggerProps) {
  const openBooking = useAppStore((state) => state.openBooking);
  const sparkle = useRef<GoldSparkleHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const style = VARIANTS[variant];

  const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Safari does not focus clicked buttons, and focus returns here on close.
    event.currentTarget.focus({ preventScroll: true });
    sparkle.current?.burst();
    clearTimeout(timer.current);
    timer.current = setTimeout(
      onActivate ?? (() => openBooking(prefill)),
      SPARKLE_MS,
    );
  };

  return (
    <span
      className={cn(
        "relative inline-block max-w-full",
        variant === "full" && "block",
        className,
      )}
    >
      <MagneticButton
        type="button"
        aria-haspopup="dialog"
        variant={style.variant}
        className={cn("max-w-full", style.className, buttonClassName)}
        onClick={onClick}
      >
        {children}
      </MagneticButton>
      <GoldSparkle ref={sparkle} />
    </span>
  );
}
