"use client";

import "lenis/dist/lenis.css";

import { ReactLenis, useLenis } from "lenis/react";
import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { goToSection, setActiveLenis } from "@/lib/scroll";
import {
  refreshScrollTriggers,
  updateScrollTriggers,
} from "@/lib/scrollTriggerBridge";
import { useAppStore } from "@/lib/store";

/** Not in the first load: <m.*> elements animate once this arrives. */
const loadMotionFeatures = () =>
  import("./motionFeatures").then((module) => module.default);

const LENIS_OPTIONS = {
  // Its own frame loop: GSAP is not on every page. ScrollTrigger, where a
  // page has it, updates in the same frame from the "scroll" event.
  autoRaf: true,
  lerp: 0.1,
  smoothWheel: true,
  syncTouch: false, // native touch scrolling on phones and tablets
  stopInertiaOnNavigate: true,
  // While a dialog or sheet locks the page, leave the wheel to the browser.
  virtualScroll: () => !document.body.hasAttribute("data-scroll-locked"),
};

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  // False on the server, so Lenis never starts for reduced-motion users.
  const motionAllowed = useMediaQuery(
    "(prefers-reduced-motion: no-preference)",
  );

  useAnchorLinks();
  useScrollTriggerRefresh();

  return (
    // reducedMotion="user": Motion keeps fades but drops all movement.
    <MotionConfig reducedMotion="user">
      {/* strict: a full <motion.*> element anywhere is an error. */}
      <LazyMotion features={loadMotionFeatures} strict>
        {/* A sibling of children, so switching it never remounts the page. */}
        {motionAllowed && (
          <>
            <ReactLenis root options={LENIS_OPTIONS} />
            <LenisSync />
          </>
        )}
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}

function LenisSync() {
  const lenis = useLenis();
  const overlayOpen = useAppStore(
    (state) => state.menuOpen || state.bookingOpen || !state.loaderDone,
  );

  useEffect(() => {
    if (!lenis || !overlayOpen) return;
    lenis.stop();
    return () => lenis.start();
  }, [lenis, overlayOpen]);

  useEffect(() => {
    if (!lenis) return;

    const offScroll = lenis.on("scroll", updateScrollTriggers);
    setActiveLenis(lenis);

    // A Tab during a glide (the Steps CTA starts one when focused): the glide
    // would overwrite the browser's scroll to the next focused element and
    // leave it off screen (WCAG 2.4.11). The browser wins.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab" && lenis.isScrolling === "smooth") lenis.reset();
    };
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      offScroll();
      window.removeEventListener("keydown", onKeyDown, true);
      setActiveLenis(null);
    };
  }, [lenis]);

  return null;
}

/** Same-page hash links (#faqs, /#faqs), with or without Lenis. */
function useAnchorLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[href*='#']",
      );
      if (
        !link ||
        link.closest("[role='dialog']") || // the menu closes first
        (link.target && link.target !== "_self") ||
        link.origin !== location.origin ||
        link.pathname !== location.pathname ||
        link.search !== location.search
      )
        return;

      if (goToSection(decodeURIComponent(link.hash.slice(1)))) {
        event.preventDefault(); // next/link also respects this
      }
    };

    // Capture phase: run before next/link.
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);
}

/** How long the page must keep its height before positions are measured. */
const SETTLE_MS = 150;

/** Positions are only right once fonts are in and the loader is gone. */
function useScrollTriggerRefresh() {
  const loaderDone = useAppStore((state) => state.loaderDone);

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) refreshScrollTriggers();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // And again whenever the page changes height: an answer opens, a headline is
  // split into lines...
  useEffect(() => {
    let height = document.body.offsetHeight;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.body.offsetHeight === height) return;
        refreshScrollTriggers();
        height = document.body.offsetHeight;
      }, SETTLE_MS);
    });
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (loaderDone) refreshScrollTriggers();
  }, [loaderDone]);
}
