"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

import { useAppStore } from "@/lib/store";

/** Scene time of the last tap on the hero. Read it in useFrame(). */
export function useTapTime() {
  const seen = useRef<number | null>(null);
  const time = useRef(-Infinity);

  useFrame(({ clock }) => {
    const { heroTaps } = useAppStore.getState();
    if (seen.current !== null && heroTaps !== seen.current)
      time.current = clock.elapsedTime;
    seen.current = heroTaps;
  });

  return time;
}
