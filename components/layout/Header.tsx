"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BookingTrigger } from "@/components/booking/BookingTrigger";
import { navItems } from "@/content/navigation";
import { useSectionInView } from "@/hooks/useSectionInView";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

import { HeaderLogo } from "./HeaderLogo";
import { MobileMenu } from "./MobileMenu";

const GLASS_AFTER = 24;
const HIDE_AFTER = 160;
/** Ignore scroll wobble smaller than this. */
const DIRECTION_PX = 12;
/** From laptops up there is room for the header to stay in view. */
const STAYS_QUERY = "(min-width: 64rem)";

const sectionId = (href: string) => href.split("#")[1] ?? "";
const SECTION_IDS = navItems.map(({ href }) => sectionId(href)).filter(Boolean);

export function Header() {
  const menuOpen = useAppStore((state) => state.menuOpen);
  const pathname = usePathname();
  const active = useSectionInView(SECTION_IDS, { enabled: pathname === "/" });

  const [scrolled, setScrolled] = useState(false);
  const [goingDown, setGoingDown] = useState(false);
  const [scrolledAway, setScrolledAway] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const turnedAt = useRef(0);

  // Every page starts with the header in view.
  const [shownOn, setShownOn] = useState(pathname);
  if (shownOn !== pathname) {
    setShownOn(pathname);
    setGoingDown(false);
    setScrolledAway(false);
  }

  // Fires for Lenis and for native touch scrolling alike.
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > GLASS_AFTER);

    // A jump (a new page, Back, a #section), not the visitor's own scrolling.
    const jumped =
      Math.abs(y - (scrollY.getPrevious() ?? 0)) > window.innerHeight / 2;

    // During the preloader it must stay put: the wordmark lands on its logo.
    if (jumped || y < HIDE_AFTER || !useAppStore.getState().loaderDone) {
      turnedAt.current = y;
      setGoingDown(false);
      setScrolledAway(false);
    } else if (Math.abs(y - turnedAt.current) > DIRECTION_PX) {
      const down = y > turnedAt.current;
      setGoingDown(down);
      setScrolledAway(down && !window.matchMedia(STAYS_QUERY).matches);
      turnedAt.current = y;
    }
  });

  const hidden = scrolledAway && !menuOpen && !keyboardFocus;

  // For sticky elements that sit below the header.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-header-hidden", hidden);
  }, [hidden]);

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-60 -translate-y-24 rounded-md bg-white px-5 py-3 font-semibold text-ampy-navy shadow-soft focus:translate-y-0"
      >
        Skip to content
      </a>

      <m.header
        // The nav underline animates inside a sticky element: measure from here.
        layoutRoot
        className="site-header sticky top-0 z-40 pt-safe"
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ type: "spring", duration: 0.3, bounce: 0 }}
        onFocus={(event) =>
          setKeyboardFocus(event.target.matches(":focus-visible"))
        }
        onBlur={() => setKeyboardFocus(false)}
      >
        <div
          aria-hidden
          className={cn(
            // Solid: the header's view-transition-name keeps a backdrop
            // blur from seeing the page, so text would show through sharply.
            "absolute inset-0 -z-10 bg-white transition-opacity duration-300",
            !scrolled && "opacity-0",
          )}
        >
          <div className="absolute inset-x-0 bottom-0 hairline-gradient" />
        </div>

        <div className="container-ampy flex h-(--header-h) items-center justify-between gap-4">
          <HeaderLogo scrollY={scrollY} compact={goingDown} />

          <nav aria-label="Main" className="max-laptop:hidden">
            <ul className="flex gap-5 desktop:gap-8">
              {navItems.map(({ label, href }) => {
                const id = sectionId(href);
                const current = id ? active === id : pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={
                        current ? (id ? "location" : "page") : undefined
                      }
                      className={cn(
                        "relative flex min-h-11 min-w-11 items-center justify-center rounded-sm text-[14.5px] font-semibold whitespace-nowrap transition-colors hover:text-ampy-royal desktop:text-base",
                        current && "text-ampy-royal",
                      )}
                    >
                      {label}
                      {current && <Underline />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <BookingTrigger
              variant="compact"
              className="max-tablet:hidden"
              // Small laptops: two lines, to leave room for the nav.
              buttonClassName="laptop:max-[70rem]:w-44 laptop:max-[70rem]:px-3 laptop:max-[70rem]:text-[13px] laptop:max-[70rem]:leading-tight laptop:max-[70rem]:whitespace-normal desktop:h-12 desktop:px-7 desktop:text-base"
            />
            <MobileMenu />
          </div>
        </div>
      </m.header>
    </>
  );
}

/** A short swoosh that slides between the nav links. */
function Underline() {
  return (
    <m.svg
      layoutId="nav-underline"
      aria-hidden
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-1 h-1.5 w-full"
      transition={{ type: "spring", duration: 0.45, bounce: 0.15 }}
    >
      <defs>
        <linearGradient id="nav-underline-gradient">
          <stop offset="0" stopColor="#0363CB" />
          <stop offset="1" stopColor="#08D4D4" />
        </linearGradient>
      </defs>
      <path
        d="M0 7 C28 -1 72 -1 100 4 C72 3 28 4 0 7 Z"
        fill="url(#nav-underline-gradient)"
      />
    </m.svg>
  );
}
