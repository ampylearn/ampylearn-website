"use client";

import { useMediaQuery } from "@/hooks/useMediaQuery";

import { BookingForm } from "./BookingForm";

/** The form on /book: two steps on phones, like the popup. */
export function BookPageForm() {
  const phone = useMediaQuery("(max-width: 767.98px)");
  return <BookingForm twoStep={phone} phoneStepsBeforeHydration />;
}
