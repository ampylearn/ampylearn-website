"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useInViewport } from "@/hooks/useInViewport";
import { useLoopsPaused } from "@/hooks/useLoopsPaused";

const GRAVITY = 9.81;
const SWING = 24; // degrees either side
const MIN = 0.3;
const MAX = 1.5;

/** Metres to drawing units. */
const toPixels = (metres: number) => 38 + ((metres - MIN) / (MAX - MIN)) * 84;
const period = (metres: number) => 2 * Math.PI * Math.sqrt(metres / GRAVITY);

/** A tiny pendulum: a longer string swings more slowly. */
export function LbdMiniSim({
  label,
  active,
}: {
  label: string;
  active: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const bob = useRef<SVGGElement>(null);
  const phase = useRef(0);
  const [length, setLength] = useState(0.8);
  const inViewport = useInViewport(root);
  // Reduced motion, or the footer's "Pause animations".
  const reduced = useLoopsPaused();
  const running = inViewport && active && !reduced;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const speed = (2 * Math.PI) / period(length);

    const tick = (now: number) => {
      // The phase carries over, so changing the length never makes it jump.
      phase.current += (Math.max(0, Math.min(now - last, 50)) / 1000) * speed;
      last = now;
      const angle = Math.cos(phase.current) * SWING;
      bob.current?.setAttribute("transform", `rotate(${angle} 100 12)`);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, length]);

  const end = 12 + toPixels(length);

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      className="absolute inset-0 flex items-stretch"
    >
      <svg aria-hidden viewBox="20 0 160 156" className="h-full min-w-0 flex-1">
        <path
          d="M60 12 H140"
          stroke="#032778"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M100 12 V148"
          stroke="#b9c8de"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />
        <g ref={bob} transform={`rotate(${SWING} 100 12)`}>
          <path d={`M100 12 V${end}`} stroke="#0363CB" strokeWidth="2.5" />
          <circle cx="100" cy={end} r="13" fill="#EEAB2B" opacity="0.25" />
          <circle cx="100" cy={end} r="10" fill="#EEAB2B" />
        </g>
      </svg>
      <div className="flex w-[48%] min-w-0 flex-col justify-center pr-4">
        <div className="flex items-baseline justify-between gap-2 text-sm font-semibold">
          <label htmlFor={id}>Length</label>
          {/* data-generated: a live reading, not copy (npm run audit:content). */}
          <span
            data-generated
            aria-hidden
            className="text-muted-ink tabular-nums"
          >
            {length.toFixed(1)} m
          </span>
        </div>
        <input
          id={id}
          type="range"
          className="lbd-range"
          min={MIN}
          max={MAX}
          step={0.1}
          value={length}
          aria-valuetext={`${length.toFixed(1)} m, T = ${period(length).toFixed(1)} s`}
          onChange={(event) => setLength(Number(event.target.value))}
          onPointerDown={(event) => event.stopPropagation()}
        />
        <output
          data-generated
          htmlFor={id}
          aria-live="off"
          className="text-sm font-semibold text-ampy-royal tabular-nums"
        >
          T = {period(length).toFixed(1)} s
        </output>
      </div>
    </div>
  );
}
