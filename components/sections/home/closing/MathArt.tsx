"use client";

import { useEffect, useRef } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useAppStore } from "@/lib/store";

const n = (value: number) => value.toFixed(1);

/** Golden-ratio-like spiral around 0,0. */
const SPIRAL = Array.from({ length: 181 }, (_, i) => {
  const angle = i * 0.14;
  const radius = 4 * Math.exp(angle * 0.17);
  return `${i ? "L" : "M"}${n(Math.cos(angle) * radius)} ${n(Math.sin(angle) * radius)}`;
}).join(" ");

/** A sine wave, as smooth curves; every one has the same number of points. */
const wave = (y: number, height: number) =>
  `M-300 ${y} ` +
  Array.from({ length: 8 }, (_, i) => {
    const x = -300 + i * 150;
    const peak = y + (i % 2 ? height : -height);
    return `C${x + 55} ${peak} ${x + 95} ${peak} ${x + 150} ${y}`;
  }).join(" ");

const WAVES = [
  { y: 420, from: 60, to: 22 },
  { y: 450, from: -24, to: 52 },
  { y: 480, from: 36, to: -18 },
];

/** Nested like a continued fraction: each arc half the last, inside it. */
const ARCS = Array.from({ length: 6 }, (_, i) => {
  const radius = 150 / 1.45 ** i;
  const right = 590;
  return `M${n(right - radius * 2)} 330 A${n(radius)} ${n(radius)} 0 0 1 ${right} 330`;
});

/** Faint line art, a nod to Ramanujan's notebooks. Drifts while on screen. */
export function MathArt() {
  const ref = useRef<SVGSVGElement>(null);
  /** Drifts only while on screen and not paused by the footer switch. */
  const drift = useRef<{ timeline: gsap.core.Timeline; onScreen: boolean }>(
    undefined,
  );
  const paused = useAppStore((state) => state.animationsPaused);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          paused: true,
          repeat: -1,
          yoyo: true,
          defaults: { duration: 20, ease: "sine.inOut" },
        });
        tl.to("[data-spiral]", { rotation: 70, svgOrigin: "410 170" }, 0);
        gsap.utils.toArray<SVGPathElement>("[data-wave]").forEach((path, i) => {
          tl.to(path, { attr: { d: wave(WAVES[i].y, WAVES[i].to) } }, 0);
        });
        tl.to("[data-waves]", { x: -110 }, 0).to(
          "[data-arc]",
          { y: (i: number) => -8 - i * 7, rotation: (i: number) => i * 2 },
          0,
        );

        ScrollTrigger.create({
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => {
            drift.current = { timeline: tl, onScreen: isActive };
            tl.paused(!isActive || useAppStore.getState().animationsPaused);
          },
        });
        return () => {
          drift.current = undefined;
        };
      });
    },
    { scope: ref },
  );

  useEffect(() => {
    const current = drift.current;
    if (current) current.timeline.paused(paused || !current.onScreen);
  }, [paused]);

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 600 600"
      preserveAspectRatio="xMaxYMid slice"
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-full opacity-[0.08] laptop:w-7/12 laptop:mask-[linear-gradient(90deg,transparent,#000_45%)]"
      fill="none"
      stroke="#fff"
      strokeWidth="1.5"
    >
      <g data-spiral="">
        <path d={SPIRAL} transform="translate(410 170)" />
      </g>
      <g data-waves="">
        {WAVES.map(({ y, from }) => (
          <path key={y} data-wave="" d={wave(y, from)} />
        ))}
      </g>
      {ARCS.map((d) => (
        <path key={d} data-arc="" d={d} />
      ))}
    </svg>
  );
}
