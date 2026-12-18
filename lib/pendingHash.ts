"use client";

import { scrollTrigger } from "@/lib/scrollTriggerBridge";
import { jumpTo } from "@/lib/scroll";

/** Where a page that has just appeared still has to scroll to. */
export type Destination = { hash: string } | { top: number };

/** A page has settled when its height has not changed for this long... */
const SETTLED_MS = 400;
/** ...and in any case after this. */
const GIVE_UP_MS = 4000;
/** Any of these means that the visitor has taken over. */
const TAKEOVER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

let cancelPending: (() => void) | undefined;

/** The section named in the address bar, if this page has it. */
export function sectionInUrl() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return id ? document.getElementById(id) : null;
}

/**
 * Goes there at once, without animation, and stays there while the page is still
 * growing: pinned sections, late scripts and fonts all push content down. Call it
 * in a layout effect, so that nothing is painted at the wrong position.
 */
export function landOn(destination: Destination) {
  cancelPending?.();

  const go = () => {
    // Pages without GSAP have no pins or scroll-linked animations.
    const ScrollTrigger = scrollTrigger();
    ScrollTrigger?.refresh(); // pinned sections add their height here
    if ("hash" in destination) {
      const section = document.getElementById(destination.hash);
      if (section) jumpTo(section);
    } else {
      jumpTo(destination.top);
    }
    // Scroll-linked animations glide after the scroll position: not this time.
    ScrollTrigger?.update();
    for (const trigger of ScrollTrigger?.getAll() ?? []) {
      // Despite its type, it is 0 for triggers that do not glide.
      const glide = trigger.getTween() as gsap.core.Tween | 0;
      if (glide) glide.progress(1);
    }
  };
  go();

  // The top of a page does not move.
  if ("top" in destination && destination.top === 0) return;

  let height = document.body.offsetHeight;
  let settled = setTimeout(stop, SETTLED_MS);
  const giveUp = setTimeout(stop, GIVE_UP_MS);
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    go();
    height = document.body.offsetHeight;
    clearTimeout(settled);
    settled = setTimeout(stop, SETTLED_MS);
  });
  observer.observe(document.body);
  for (const event of TAKEOVER)
    window.addEventListener(event, stop, { passive: true });

  function stop() {
    clearTimeout(settled);
    clearTimeout(giveUp);
    observer.disconnect();
    for (const event of TAKEOVER) window.removeEventListener(event, stop);
    cancelPending = undefined;
  }
  cancelPending = stop;
}
