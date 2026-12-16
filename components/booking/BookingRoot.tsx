"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { booking } from "@/content/booking";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppStore } from "@/lib/store";

import { BrandPanel } from "./BrandPanel";
import { useKeyboardInset } from "./useKeyboardInset";

const loadForm = () => import("./BookingForm");
const BookingForm = dynamic(
  () => loadForm().then((module) => module.BookingForm),
  { loading: () => <div className="min-h-[420px]" /> },
);

const { title, trustLine, ui } = booking;

/** Drag the sheet's handle down at least this far to close it. */
const DRAG_CLOSE_PX = 60;

/** The booking popup: a bottom sheet on phones, a dialog above. */
export function BookingRoot() {
  const open = useAppStore((state) => state.bookingOpen);
  const prefill = useAppStore((state) => state.bookingPrefill);
  const loaderDone = useAppStore((state) => state.loaderDone);
  const closeBooking = useAppStore((state) => state.closeBooking);
  const phone = useMediaQuery("(max-width: 767.98px)");

  // Decided when it opens: turning the phone must not swap the sheet for the
  // dialog, which would empty the form.
  const [wasOpen, setWasOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSheet(phone);
  }

  // There is no DialogTrigger, so Radix does not know where focus came from.
  const returnFocusTo = useRef<Element | null>(null);
  const dirty = useRef(false);
  const dragFrom = useRef<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const keyboard = useKeyboardInset(open && sheet);

  // Have the form ready before anyone asks for it.
  useEffect(() => {
    if (!loaderDone) return;
    const timer = setTimeout(loadForm, 2500);
    return () => clearTimeout(timer);
  }, [loaderDone]);

  const onDirtyChange = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  const close = () => {
    dirty.current = false;
    setConfirming(false);
    closeBooking();
  };
  const requestClose = () => {
    if (dirty.current) setConfirming(true);
    else close();
  };
  const onOpenChange = (next: boolean) => {
    if (!next) requestClose();
  };

  const onOpenAutoFocus = (event: Event) => {
    returnFocusTo.current = document.activeElement;
    // The panel itself, not a field: that would open the touch keyboard.
    event.preventDefault();
    (event.target as HTMLElement).focus({ preventScroll: true });
  };
  const onCloseAutoFocus = (event: Event) => {
    event.preventDefault();
    if (returnFocusTo.current instanceof HTMLElement)
      returnFocusTo.current.focus({ preventScroll: true });
  };

  const form = (
    <BookingForm
      gradeBand={prefill?.gradeBand}
      twoStep={sheet}
      sheet={sheet}
      autoFocus
      onDirtyChange={onDirtyChange}
      onSuccess={() => onDirtyChange(false)}
      onClose={close}
    />
  );

  // Inside the panel, so that Radix treats it as a layer above.
  const discard = (
    <AlertDialog open={confirming} onOpenChange={setConfirming}>
      <AlertDialogContent aria-describedby={undefined}>
        <AlertDialogTitle>{ui.discardTitle}</AlertDialogTitle>
        <div className="flex justify-end gap-3">
          <AlertDialogCancel>{ui.discardCancel}</AlertDialogCancel>
          <AlertDialogAction onClick={close}>
            {ui.discardConfirm}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );

  if (sheet)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          data-lenis-prevent
          className="h-[92dvh] gap-0 overflow-clip rounded-t-[24px] border-0 outline-none"
          style={
            keyboard && {
              bottom: keyboard.bottom,
              height: keyboard.height * 0.97,
            }
          }
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <div
            aria-hidden
            className="flex h-8 shrink-0 touch-none items-center justify-center"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              dragFrom.current = event.clientY;
            }}
            onPointerUp={(event) => {
              const from = dragFrom.current;
              dragFrom.current = null;
              if (from !== null && event.clientY - from > DRAG_CLOSE_PX)
                requestClose();
            }}
          >
            <div className="h-1.5 w-12 rounded-full bg-ampy-navy/15" />
          </div>
          <div className="shrink-0 pr-14 pb-4 pl-5">
            <SheetTitle className="font-display text-[1.375rem] leading-tight font-semibold">
              {title}
            </SheetTitle>
            <SheetDescription className="mt-1 text-sm text-muted-ink">
              {trustLine}
            </SheetDescription>
          </div>
          {form}
          {discard}
        </SheetContent>
      </Sheet>
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-lenis-prevent
        className="max-h-[90dvh] grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden rounded-[24px] border-0 p-0 tablet:max-w-[640px] laptop:max-w-[920px] laptop:grid-cols-[36%_64%] desktop:max-w-[980px]"
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <BrandPanel />
        <div className="max-h-[90dvh] min-w-0 overflow-y-auto overscroll-contain p-8">
          <div className="pr-8 pb-6">
            <DialogTitle className="font-display text-h3 leading-tight font-semibold">
              {title}
            </DialogTitle>
            {/* Laptop+: shown in the panel instead, still read out here */}
            <DialogDescription className="mt-2 text-base text-muted-ink laptop:sr-only">
              {trustLine}
            </DialogDescription>
          </div>
          {form}
        </div>
        {discard}
      </DialogContent>
    </Dialog>
  );
}
