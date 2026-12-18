"use client";

import * as m from "motion/react-m";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { STAR_4 } from "@/components/brand/motifs/paths";
import {
  GoldSparkle,
  type GoldSparkleHandle,
} from "@/components/motion/GoldSparkle";
import { Button } from "@/components/ui/button";
import { booking } from "@/content/booking";
import { site } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { whatsappUrl } from "@/lib/contact";

const { whatsapp } = site.contact;

/** Where the confetti lands, in px from the middle: a fixed, even spread. */
const CONFETTI = Array.from({ length: 26 }, (_, index) => {
  const angle = index * 2.4; // golden angle
  const distance = 70 + ((index * 37) % 110);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.8,
    size: 7 + (index % 4) * 3,
    rotate: (index % 2 ? 1 : -1) * (90 + index * 9),
  };
});

/** `onClose`: in the popup. Without it, a link back to the home page. */
export function SuccessState({ onClose }: { onClose?: () => void }) {
  const reduced = useReducedMotion();
  const sparkle = useRef<GoldSparkleHandle>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
    const timer = setTimeout(() => sparkle.current?.burst(), 450);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex min-h-[420px] flex-1 flex-col items-center justify-center gap-7 overflow-hidden px-6 py-12 text-center">
      <div className="relative">
        {!reduced &&
          CONFETTI.map(({ x, y, size, rotate }, index) => (
            <m.svg
              key={index}
              aria-hidden
              viewBox="0 0 100 100"
              className="pointer-events-none absolute top-1/2 left-1/2 fill-ampy-gold"
              style={{ width: size, height: size, margin: -size / 2 }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
              animate={{
                x,
                y: [0, y, y + 50],
                opacity: [0, 1, 0],
                scale: 1,
                rotate,
              }}
              transition={{ duration: 1.2, delay: 0.35, ease: "easeOut" }}
            >
              <path d={STAR_4} />
            </m.svg>
          ))}
        <m.div
          aria-hidden
          className="grid size-24 place-items-center rounded-full bg-gradient-brand-deep shadow-lift"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.7, bounce: 0.45 }}
        >
          <svg viewBox="0 0 48 48" className="size-12">
            <m.path
              d="M11 25 L21 35 L38 15"
              fill="none"
              stroke="#fff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reduced ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: reduced ? 0 : 0.3 }}
            />
          </svg>
        </m.div>
        <GoldSparkle ref={sparkle} />
      </div>

      <h2
        ref={heading}
        tabIndex={-1}
        className="max-w-sm text-h3 font-semibold outline-none"
      >
        {booking.successTitle ?? booking.successMessage}
      </h2>
      {booking.successTitle && booking.successMessage && (
        <p className="max-w-sm text-muted-ink">{booking.successMessage}</p>
      )}

      {whatsapp && (
        <Button asChild variant="outline" className="min-w-[min(10rem,100%)]">
          <a href={whatsappUrl(whatsapp)} target="_blank" rel="noopener">
            Chat on WhatsApp
          </a>
        </Button>
      )}
      {onClose ? (
        <Button
          variant="brand"
          className="min-w-[min(10rem,100%)]"
          onClick={onClose}
        >
          {booking.ui.close}
        </Button>
      ) : (
        <Button asChild variant="brand" className="min-w-[min(10rem,100%)]">
          <Link href="/">{booking.ui.home}</Link>
        </Button>
      )}
    </div>
  );
}
