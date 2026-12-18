"use client";

import * as m from "motion/react-m";

const LINE = { duration: 0.25, ease: "easeInOut" } as const;

/** Three lines that turn into an X. */
export function MenuIcon({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="relative block h-4 w-6">
      <m.span
        className="absolute top-0 left-0 h-0.5 w-full rounded-full bg-current"
        initial={{ y: 0, rotate: 0 }}
        animate={open ? { y: 7, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={LINE}
      />
      <m.span
        className="absolute top-[7px] left-0 h-0.5 w-full rounded-full bg-current"
        initial={{ opacity: 1 }}
        animate={{ opacity: open ? 0 : 1 }}
        transition={LINE}
      />
      <m.span
        className="absolute top-3.5 left-0 h-0.5 w-full rounded-full bg-current"
        initial={{ y: 0, rotate: 0 }}
        animate={open ? { y: -7, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={LINE}
      />
    </span>
  );
}
