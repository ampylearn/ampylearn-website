"use client";

import * as m from "motion/react-m";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { StarBurst } from "@/components/brand/motifs";
import { site } from "@/content/site";
import { useAppStore } from "@/lib/store";

/**
 * Sticky CTA bar for mobile and tablet. Sections steer it with two attributes:
 *   data-hero-cta     on the hero's CTA: the bar appears once it scrolls away
 *   data-closing-cta  on the closing CTA section: the bar hides there
 * Pages without a hero CTA show it after 60% of a screen.
 */
export function MobileCTA() {
  const pathname = usePathname();
  const bookingOpen = useAppStore((state) => state.bookingOpen);
  const menuOpen = useAppStore((state) => state.menuOpen);
  const ctaHidden = useAppStore((state) => state.ctaHidden);
  const sentinel = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    // Next keeps recent pages mounted but hidden: skip their elements.
    const find = (selector: string) =>
      [...document.querySelectorAll(selector)].filter((element) =>
        element.checkVisibility(),
      );

    const start = find("[data-hero-cta]")[0] ?? sentinel.current;
    const startObserver = new IntersectionObserver((entries) => {
      const { isIntersecting, boundingClientRect } = entries.at(-1)!;
      setPastHero(!isIntersecting && boundingClientRect.top < 0);
    });
    if (start) startObserver.observe(start);

    const visibleEnds = new Set<Element>();
    const endObserver = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visibleEnds.add(target);
        else visibleEnds.delete(target);
      }
      setAtEnd(visibleEnds.size > 0);
    });
    for (const end of find("[data-closing-cta], [data-site-footer]"))
      endObserver.observe(end);

    return () => {
      startObserver.disconnect();
      endObserver.disconnect();
    };
  }, [pathname]);

  const onBookingPage = pathname === "/book";
  const visible =
    !onBookingPage &&
    !ctaHidden &&
    pastHero &&
    !atEnd &&
    !bookingOpen &&
    !menuOpen;

  return (
    <>
      <div
        ref={sentinel}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 h-[60svh] w-px"
      />
      {/* Always mounted, so focus can return here when the dialog closes. */}
      <m.div
        data-mobile-cta
        inert={!visible}
        className="site-cta-bar fixed inset-x-0 bottom-0 z-30 border-t border-border-soft bg-white/85 pb-safe backdrop-blur-xl laptop:hidden"
        initial={false}
        animate={visible ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0 }}
      >
        <div className="container-ampy py-3">
          <BookingTrigger variant="full">
            <StarBurst className="size-5" />
            {site.primaryCta}
          </BookingTrigger>
        </div>
      </m.div>
    </>
  );
}
