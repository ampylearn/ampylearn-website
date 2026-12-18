"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

import { landOn, sectionInUrl } from "@/lib/pendingHash";
import {
  rememberedScroll,
  rememberScroll,
  storeScroll,
} from "@/lib/scrollMemory";
import { useAppStore } from "@/lib/store";

const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Everything that happens between two pages, except the fade (app/template.tsx):
 * closes the menu and the booking form, and scrolls to the top, to the #section in
 * the address, or on Back and Forward to where the visitor was.
 *
 * Place it after the page: its effects must run once the page's own are set up.
 */
export function RouteChange() {
  const pathname = usePathname();
  const loaderDone = useAppStore((state) => state.loaderDone);
  /** Back or Forward was pressed, and its page is not on screen yet. */
  const traversing = useRef(false);
  const shownPath = useRef<string>(undefined);

  useBrowserLayoutEffect(() => {
    if (!loaderDone || shownPath.current === pathname) return;
    const firstPage = shownPath.current === undefined;
    shownPath.current = pathname;

    const { setNavigating, setMenuOpen, closeBooking } = useAppStore.getState();
    setNavigating(false);
    setMenuOpen(false);
    closeBooking(); // these two also wake Lenis up

    // The loader script has switched the browser's own restoration off.
    const returning = firstPage
      ? performance.getEntriesByType("navigation").at(0)?.toJSON().type ===
        "back_forward"
      : traversing.current;
    const section = sectionInUrl();
    if (returning) landOn({ top: rememberedScroll() });
    else if (section) landOn({ hash: section.id });
    else if (!firstPage) landOn({ top: 0 });
    traversing.current = false;
  }, [pathname, loaderDone]);

  useEffect(() => {
    const onScroll = () => {
      // Still the old page, but already the new address.
      if (!traversing.current) rememberScroll();
    };
    const onPopState = () => {
      if (window.location.pathname !== shownPath.current) {
        traversing.current = true;
        return;
      }
      // Between two #sections of one page.
      landOn({ top: rememberedScroll() });
    };
    // Capture: before the router starts to render.
    window.addEventListener("popstate", onPopState, { capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", storeScroll);
    return () => {
      window.removeEventListener("popstate", onPopState, { capture: true });
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", storeScroll);
    };
  }, []);

  return null;
}
