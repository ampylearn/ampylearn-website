import type { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * GSAP is not part of every page: only pages with scroll timelines (Home, the
 * Academic Team) load it, through "@/lib/gsap". The layout (Lenis, hash
 * landing, route changes) talks to ScrollTrigger through here instead, and
 * does nothing where GSAP never loaded, since nothing there needs refreshing.
 */

let trigger: typeof ScrollTrigger | null = null;

/** Called once by "@/lib/gsap" when GSAP loads. */
export function connectScrollTrigger(loaded: typeof ScrollTrigger) {
  trigger = loaded;
}

/** ScrollTrigger, if this page loaded GSAP. */
export const scrollTrigger = () => trigger;

export function refreshScrollTriggers() {
  trigger?.refresh();
}

export function updateScrollTriggers() {
  trigger?.update();
}
