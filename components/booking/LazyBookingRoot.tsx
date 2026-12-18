"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { useAppStore } from "@/lib/store";

const loadRoot = () => import("./BookingRoot");
const BookingRoot = dynamic(
  () => loadRoot().then((module) => module.BookingRoot),
  {
    ssr: false,
  },
);

/**
 * The booking popup's code (three kinds of dialog, the form) is not part of
 * the first load: it is fetched once the page is quiet, and mounted the first
 * time someone asks for it. Then it stays.
 */
export function LazyBookingRoot() {
  const open = useAppStore((state) => state.bookingOpen);
  const loaderDone = useAppStore((state) => state.loaderDone);
  const [needed, setNeeded] = useState(false);
  if (open && !needed) setNeeded(true);

  useEffect(() => {
    if (!loaderDone) return;
    const timer = setTimeout(() => {
      void loadRoot();
      void import("./BookingForm");
    }, 2500);
    return () => clearTimeout(timer);
  }, [loaderDone]);

  return needed ? <BookingRoot /> : null;
}
