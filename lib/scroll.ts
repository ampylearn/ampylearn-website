"use client";

import type Lenis from "lenis";

let activeLenis: Lenis | null = null;

/** Called by <SmoothScroll> only. */
export function setActiveLenis(lenis: Lenis | null) {
  activeLenis = lenis;
}

/**
 * Scrolls to a section by id, stopping below the header. The header offset is
 * `scroll-padding-top` on <html> (--header-h in globals.css): Lenis, native
 * scrollIntoView and Next's own hash navigation all apply it, so do not add it
 * again here.
 */
export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return false;

  if (activeLenis) activeLenis.scrollTo(target);
  else target.scrollIntoView();

  // Move focus too, so keyboard and screen-reader users continue from there.
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
    target.tabIndex = -1;
  }
  target.focus({ preventScroll: true });
  return true;
}

/** Smoothly, to a page position in px or to an element. */
export function scrollToPosition(target: number | HTMLElement) {
  if (activeLenis) activeLenis.scrollTo(target);
  else if (typeof target === "number") window.scrollTo({ top: target });
  else target.scrollIntoView();
}

/** scrollToSection(), plus the #hash in the address bar. */
export function goToSection(id: string) {
  if (!scrollToSection(id)) return false;
  if (window.location.hash !== `#${id}`) {
    window.history.pushState(null, "", `#${id}`);
  }
  return true;
}
