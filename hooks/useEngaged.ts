"use client";

import { useSyncExternalStore } from "react";

/*
 * True once the visitor has done anything: moved the mouse, touched, scrolled
 * or pressed a key. Heavy extras (the 3D scenes) wait for it, so the first
 * seconds of a visit go to the page itself, and to the visitor's first input.
 * Set in an idle moment after that input, never during it.
 */

const EVENTS = [
  "pointermove",
  "pointerdown",
  "wheel",
  "touchstart",
  "keydown",
  "scroll",
];

let engaged = false;
const listeners = new Set<() => void>();
let watching = false;

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const onInput = () => {
    for (const name of EVENTS) window.removeEventListener(name, onInput, true);
    const done = () => {
      engaged = true;
      for (const listener of listeners) listener();
    };
    if ("requestIdleCallback" in window)
      requestIdleCallback(done, { timeout: 1000 });
    else setTimeout(done, 200);
  };
  for (const name of EVENTS)
    window.addEventListener(name, onInput, { capture: true, passive: true });
}

function subscribe(listener: () => void) {
  watch();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useEngaged() {
  return useSyncExternalStore(
    subscribe,
    () => engaged,
    () => false,
  );
}
