"use client";

import "lenis/dist/lenis.css";

import { ReactLenis, useLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import { useEffect } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { goToSection, setActiveLenis } from "@/lib/scroll";
import { useAppStore } from "@/lib/store";

const LENIS_OPTIONS = {
  autoRaf: false, // driven by gsap.ticker below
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
      {/* A sibling of children, so switching it never remounts the page. */}
      {motionAllowed && (
        <>
          <ReactLenis root options={LENIS_OPTIONS} />
          <LenisGsapSync />
        </>
      )}
      {children}
    </MotionConfig>
  );
}

function LenisGsapSync() {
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

    const raf = (time: number) => lenis.raf(time * 1000);
    const offScroll = lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setActiveLenis(lenis);

    return () => {
      offScroll();
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33); // GSAP default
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
      if (!cancelled) ScrollTrigger.refresh();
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
        ScrollTrigger.refresh();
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
    if (!loaderDone) return;
    ScrollTrigger.refresh();
    // Arriving on a #hash: the browser scrolled there before the pinned sections
    // added their height, so go again now that positions are final.
    if (!location.hash) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(decodeURIComponent(location.hash.slice(1)))
        ?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [loaderDone]);
}
