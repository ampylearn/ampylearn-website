"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useSectionInView } from "@/hooks/useSectionInView";
import { cn } from "@/lib/utils";

const LABEL = "On this page";
/** A band in the upper part of the screen, where the eyes are while reading. */
const READING_BAND = "-20% 0px -70% 0px";

type TocItem = { id: string; heading: string };

/** Phones and tablets: a panel above the text, closed at first. */
export function TocPanel({ items }: { items: TocItem[] }) {
  return (
    <nav aria-label={LABEL} className="laptop:hidden print:hidden">
      <Accordion type="single" collapsible>
        <AccordionItem
          value="toc"
          className="rounded-2xl border border-border-soft bg-surface last:border-b"
        >
          <AccordionTrigger
            headingAs="div"
            className="min-h-13 cursor-pointer items-center px-5 text-base font-semibold hover:no-underline"
          >
            {LABEL}
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-3">
            <ol>
              {items.map(({ id, heading }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center rounded-md px-2 py-2 text-base leading-snug text-ampy-navy active:bg-white"
                  >
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </nav>
  );
}

/** Laptop and up: stays beside the text and follows the reader. */
export function TocSidebar({ items }: { items: TocItem[] }) {
  const inView = useSectionInView(
    items.map(({ id }) => id),
    { rootMargin: READING_BAND },
  );
  // On tall screens the last sections never reach the reading band.
  const [atEnd, setAtEnd] = useState(false);
  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, "change", (progress) =>
    setAtEnd(progress > 0.99),
  );
  const active = atEnd ? items.at(-1)!.id : (inView ?? items[0].id);

  return (
    <m.nav
      // The bar animates inside a sticky element: measure from here.
      layoutRoot
      aria-label={LABEL}
      // Lenis must leave a long list its own wheel scrolling, but not trap it.
      data-lenis-prevent=""
      className="sticky top-[calc(var(--header-h)+32px)] max-h-[calc(100svh-var(--header-h)-64px)] overflow-y-auto overscroll-auto! max-laptop:hidden print:hidden"
    >
      <p className="pl-5 font-sans text-sm font-semibold text-ampy-navy">
        {LABEL}
      </p>
      <ol className="mt-3 border-l border-border-soft">
        {items.map(({ id, heading }) => (
          <li key={id} className="relative">
            {id === active && (
              <m.span
                layoutId="toc-indicator"
                aria-hidden
                transition={{ type: "spring", duration: 0.45, bounce: 0.1 }}
                className="absolute inset-y-1 -left-px w-[3px] rounded-full bg-linear-to-b from-ampy-royal to-ampy-cyan"
              />
            )}
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-md py-2 pr-2 pl-5 text-[0.9375rem] leading-snug text-muted-ink -outline-offset-2 transition-colors hover:text-ampy-royal",
                id === active && "font-semibold text-ampy-royal",
              )}
            >
              {heading}
            </a>
          </li>
        ))}
      </ol>
    </m.nav>
  );
}
