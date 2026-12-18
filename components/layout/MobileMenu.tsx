"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppStore } from "@/lib/store";

import { MenuIcon } from "./MenuIcon";

const loadSheet = () => import("./MenuSheet");
const MenuSheet = dynamic(
  () => loadSheet().then((module) => module.MenuSheet),
  {
    ssr: false,
  },
);

/** Same as MenuSheet's close button (not imported: it would load the sheet). */
const ICON_BUTTON =
  "-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-md text-ampy-navy active:bg-surface";

/**
 * The hamburger, for mobile and tablet. Its sheet is fetched once the page is
 * quiet (or as a finger reaches the button) and mounted on the first open.
 */
export function MobileMenu() {
  const open = useAppStore((state) => state.menuOpen);
  const setOpen = useAppStore((state) => state.setMenuOpen);
  const loaderDone = useAppStore((state) => state.loaderDone);
  const trigger = useRef<HTMLButtonElement>(null);
  const [needed, setNeeded] = useState(false);
  if (open && !needed) setNeeded(true);

  // Rotating a tablet to laptop width hides the hamburger: close the menu too.
  const inlineNav = useMediaQuery("(min-width: 1024px)");
  useEffect(() => {
    if (inlineNav) setOpen(false);
  }, [inlineNav, setOpen]);

  useEffect(() => {
    if (!loaderDone || inlineNav) return;
    const timer = setTimeout(loadSheet, 2500);
    return () => clearTimeout(timer);
  }, [loaderDone, inlineNav]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={() => void loadSheet()}
        onClick={() => setOpen(true)}
        className={`${ICON_BUTTON} laptop:hidden`}
      >
        <MenuIcon open={open} />
      </button>
      {needed && <MenuSheet trigger={trigger} />}
    </>
  );
}
