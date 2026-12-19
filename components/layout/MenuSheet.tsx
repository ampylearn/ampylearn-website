"use client";

import { type Variants } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type MouseEvent, type RefObject } from "react";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { Logo } from "@/components/brand/Logo";
import { StarBurst, Swoosh } from "@/components/brand/motifs";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { navItems } from "@/content/navigation";
import { site } from "@/content/site";
import { goToSection } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";

import { MenuIcon } from "./MenuIcon";

const ICON_BUTTON =
  "-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-md text-ampy-navy active:bg-surface";

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, x: 24 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * The menu sheet. Loaded on the first open (MobileMenu), so that Radix's
 * dialog code is not part of every page's first load.
 */
export function MenuSheet({
  trigger,
}: {
  trigger: RefObject<HTMLButtonElement | null>;
}) {
  const open = useAppStore((state) => state.menuOpen);
  const setOpen = useAppStore((state) => state.setMenuOpen);
  const openBooking = useAppStore((state) => state.openBooking);
  const router = useRouter();

  // What to do once the sheet has finished closing.
  const afterClose = useRef<(() => void) | null>(null);

  const closeThen = (action: () => void) => {
    afterClose.current = action;
    setOpen(false);
  };

  const onLinkClick = (event: MouseEvent, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return; // new tab
    event.preventDefault();
    closeThen(() => {
      const [path, hash] = href.split("#");
      const samePage = window.location.pathname === path;
      if (!(samePage && hash && goToSection(hash))) router.push(href);
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        className="w-full max-w-none gap-0 overflow-hidden border-l-0 pt-safe data-[state=closed]:duration-250 data-[state=open]:duration-350 tablet:w-[420px] tablet:max-w-[420px]"
        onCloseAutoFocus={(event) => {
          // Radix would scroll the page while focusing the sticky hamburger.
          event.preventDefault();
          trigger.current?.focus({ preventScroll: true });
          // A section or the booking dialog may then take focus from it.
          requestAnimationFrame(() => {
            afterClose.current?.();
            afterClose.current = null;
          });
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Swoosh className="absolute -right-24 bottom-24 w-[30rem] opacity-15" />
          <StarBurst className="absolute right-6 bottom-72 size-20 opacity-60 short:hidden" />
        </div>

        <div className="relative flex h-(--header-h) shrink-0 items-center justify-between px-5 tablet:px-8">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo
            className="h-[44px] w-auto tablet:h-[52px] tablet:w-auto laptop:w-auto"
            sizes="156px"
          />
          <SheetClose aria-label="Close menu" className={ICON_BUTTON}>
            <MenuIcon open />
          </SheetClose>
        </div>

        <nav
          aria-label="Menu"
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 tablet:px-8 short:py-1"
        >
          <m.ol variants={list} initial="hidden" animate="show">
            {navItems.map(({ label, href }, index) => (
              <m.li key={href} variants={item}>
                <Link
                  href={href}
                  onClick={(event) => onLinkClick(event, href)}
                  className="flex min-h-14 items-baseline gap-4 rounded-md py-3 font-display text-[28px] leading-tight font-semibold hover:text-ampy-royal active:text-ampy-royal short:min-h-11 short:py-2 short:text-[22px]"
                >
                  <span
                    aria-hidden
                    className="w-6 font-sans text-sm font-bold text-ampy-royal tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {label}
                </Link>
              </m.li>
            ))}
          </m.ol>
        </nav>

        <div className="relative shrink-0 px-5 pb-safe tablet:px-8">
          <BookingTrigger
            variant="full"
            onActivate={() => closeThen(() => openBooking())}
          />
          <p className="py-4 text-center text-xs text-balance text-muted-ink short:py-2">
            {site.initiativeLine}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
