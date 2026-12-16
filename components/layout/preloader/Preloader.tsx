"use client";

import { useRef, useState } from "react";

import { getDeviceTier } from "@/hooks/useDeviceTier";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useGSAP } from "@/lib/gsap";
import { useAppStore } from "@/lib/store";

import { buildSkip, buildTimeline, type LoaderMode } from "./timeline";

/** How long the loader plays, on every device. */
const LOADER_SECONDS = 5;
/** Whatever happens, the loader is gone this long after it starts. */
const HARD_CAP_MS = 8000;
/** Slower than this to become interactive: go straight to the page. */
const TOO_LATE_MS = 10000;
const DECODE_WAIT_MS = 600;

declare global {
  interface Window {
    /** Failsafe timer, set by loaderScript. */
    __ampyLoader?: ReturnType<typeof setTimeout>;
  }
}

/** Plays the loader in PreloaderShell's markup, then removes it. */
export function Preloader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const setLoaderDone = useAppStore((state) => state.setLoaderDone);

  useGSAP(() => {
    const root = ref.current;
    const html = document.documentElement;
    const stored = html.dataset.loader;
    const query = new URLSearchParams(location.search).get("loader");
    const debug = query === "debug";

    const finish = () => {
      stop();
      // All in one frame: the header logo shows as the loader goes.
      html.dataset.loader = "done";
      focusDocumentStart();
      setDone(true);
      setLoaderDone(); // starts Lenis, refreshes ScrollTrigger, plays the hero
    };

    let cancelled = false;
    let timeline: gsap.core.Timeline | undefined;
    let leaving = false;
    let removeDebug: (() => void) | undefined;
    let cap: ReturnType<typeof setTimeout> | undefined;
    let inerted: HTMLElement[] = [];
    const listeners = new AbortController();

    function stop() {
      cancelled = true;
      clearTimeout(cap);
      listeners.abort();
      removeDebug?.();
      timeline?.kill();
      for (const element of inerted) element.inert = false;
    }

    const tooLate = performance.now() > TOO_LATE_MS && !query;
    if (!root || stored !== "full" || tooLate) {
      clearTimeout(window.__ampyLoader);
      html.dataset.loader = "done";
      setDone(true);
      setLoaderDone();
      return;
    }

    // JavaScript is alive: the CSS and inline failsafes are not needed.
    clearTimeout(window.__ampyLoader);
    root.style.animation = "none";

    const mode: LoaderMode = prefersReducedMotion() ? "reduced" : "full";
    const tier = getDeviceTier();

    inerted = [...document.body.children].filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== root && !element.inert,
    );
    for (const element of inerted) element.inert = true;

    const skip = () => {
      if (cancelled || leaving) return;
      if (mode === "reduced") return finish();
      leaving = true;
      timeline?.kill();
      timeline = buildSkip(root).eventCallback("onComplete", finish);
    };

    const onResize = () => {
      if (!timeline) return;
      if (leaving || timeline.time() >= (timeline.labels.handoff ?? Infinity))
        return finish();
      timeline.invalidate();
      if (timeline.time() >= (timeline.labels.morph ?? Infinity))
        timeline.seek("hold");
    };

    const { signal } = listeners;
    if (!debug) {
      cap = setTimeout(finish, HARD_CAP_MS);
      // Only the button: a stray click must not cut the loader short.
      root
        .querySelector('[data-pl="skip"]')
        ?.addEventListener("click", skip, { signal });
      window.addEventListener("resize", onResize, { signal });
    }
    window.addEventListener(
      "keydown",
      (event) => {
        if (!["Escape", "Enter", " "].includes(event.key)) return;
        event.preventDefault();
        skip();
      },
      { signal },
    );

    const firstLogo = root.querySelector<HTMLImageElement>(
      mode === "full" ? '[data-pl="emblem"] img' : '[data-pl="word"] img',
    );
    Promise.race([
      firstLogo?.decode().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, DECODE_WAIT_MS)),
    ]).then(() => {
      if (cancelled || leaving) return;

      timeline = buildTimeline(root, {
        mode,
        blur: tier === "high" && window.innerWidth >= 1024,
        trail: window.innerWidth >= 768 && window.innerHeight > 500,
      });
      if (debug) {
        const tl = timeline;
        import("./debug").then(({ mountDebug }) => {
          if (!cancelled) removeDebug = mountDebug(root, tl);
        });
        timeline.timeScale(0.25).play();
        return;
      }
      timeline
        .eventCallback("onComplete", finish)
        .timeScale(timeline.duration() / LOADER_SECONDS)
        .play();
    });

    return () => {
      stop();
      timeline?.revert();
    };
  });

  if (done) return null;

  return (
    <div
      ref={ref}
      id="ampy-preloader"
      role="status"
      aria-live="polite"
      suppressHydrationWarning
    >
      {children}
    </div>
  );
}

/** Makes the skip link the first Tab stop again. */
function focusDocumentStart() {
  // A #hash link already chose where focus starts.
  if (location.hash) return;
  document.body.tabIndex = -1;
  document.body.focus({ preventScroll: true });
  document.body.removeAttribute("tabindex");
}
