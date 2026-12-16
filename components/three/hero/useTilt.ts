"use client";

import { useEffect, useRef } from "react";

import { HOVER_QUERY } from "@/hooks/useMediaQuery";

type Tilt = { x: number; y: number; source: "none" | "mouse" | "gyro" };

/**
 * Where the scene should lean, -1..1 on both axes: towards the mouse, or with
 * the phone. The gyroscope is only used where it needs no permission prompt.
 */
export function useTilt() {
  const tilt = useRef<Tilt>({ x: 0, y: 0, source: "none" });

  useEffect(() => {
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));

    if (window.matchMedia(HOVER_QUERY).matches) {
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        tilt.current = {
          x: (event.clientX / window.innerWidth) * 2 - 1,
          y: (event.clientY / window.innerHeight) * 2 - 1,
          source: "mouse",
        };
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    }

    if (
      typeof DeviceOrientationEvent === "undefined" ||
      "requestPermission" in DeviceOrientationEvent
    )
      return;

    // However the phone is held at first counts as level.
    let rest: { beta: number; gamma: number } | undefined;
    const onTilt = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return;
      rest ??= { beta, gamma };
      tilt.current = {
        x: clamp((gamma - rest.gamma) / 25),
        y: clamp((beta - rest.beta) / 25),
        source: "gyro",
      };
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, []);

  return tilt;
}
