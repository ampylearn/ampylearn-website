"use client";

import { useEffect, useRef } from "react";

import { useInViewport } from "@/hooks/useInViewport";
import { useLoopsPaused } from "@/hooks/useLoopsPaused";

import LAND from "./land-dots.json";

type Vector = [x: number, y: number, z: number];

const RADIANS = Math.PI / 180;
/** One turn, in seconds. */
const TURN = 80;
/** Slow enough that 30 frames a second look smooth. */
const FRAME_MS = 1000 / 30;
/** The globe's radius as a share of the canvas: the arcs rise above it. */
const RADIUS = 0.42;
const TILT = 18 * RADIANS;
/** At the start India is a little left of the middle. */
const START = -92 * RADIANS;
const ARC_STEPS = 40;

function toVector(lat: number, lon: number): Vector {
  const ring = Math.cos(lat * RADIANS);
  return [
    ring * Math.sin(lon * RADIANS),
    Math.sin(lat * RADIANS),
    ring * Math.cos(lon * RADIANS),
  ];
}

const DOTS = (LAND as [number, number[]][]).flatMap(([lat, lons]) =>
  lons.map((lon) => toVector(lat, lon)),
);
const INDIA = toVector(22, 79);
/** Spread around the world. Decorative: they stand for no office or city. */
const FAR_POINTS = [
  toVector(52, 0),
  toVector(41, -74),
  toVector(25, 55),
  toVector(1, 104),
  toVector(-34, 151),
  toVector(-26, 28),
];
const ARCS = FAR_POINTS.map(arcFromIndia);

/** Along the great circle, rising in the middle. */
function arcFromIndia(to: Vector): Vector[] {
  const dot = INDIA[0] * to[0] + INDIA[1] * to[1] + INDIA[2] * to[2];
  const angle = Math.acos(dot);
  return Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const t = step / ARC_STEPS;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(t * Math.PI) * 0.13 * Math.min(angle, 1.3);
    return INDIA.map((value, i) => (value * a + to[i] * b) * lift) as Vector;
  });
}

function draw(canvas: HTMLCanvasElement, seconds: number) {
  const context = canvas.getContext("2d");
  const size = canvas.clientWidth;
  if (!context || size === 0) return;

  const ratio = Math.min(window.devicePixelRatio, 2);
  if (canvas.width !== Math.round(size * ratio)) {
    canvas.width = canvas.height = Math.round(size * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, size, size);

  const radius = size * RADIUS;
  const centre = size / 2;
  const turn = START + (seconds / TURN) * Math.PI * 2;
  const [sinTurn, cosTurn] = [Math.sin(turn), Math.cos(turn)];
  const [sinTilt, cosTilt] = [Math.sin(TILT), Math.cos(TILT)];

  /** Orthographic: x and y on the canvas, z towards the viewer. */
  const project = ([x, y, z]: Vector): Vector => {
    const east = x * cosTurn + z * sinTurn;
    const front = z * cosTurn - x * sinTurn;
    return [
      centre + east * radius,
      centre - (y * cosTilt - front * sinTilt) * radius,
      y * sinTilt + front * cosTilt,
    ];
  };
  const circle = (x: number, y: number, r: number) => {
    context.moveTo(x + r, y);
    context.arc(x, y, r, 0, Math.PI * 2);
  };

  const brand = context.createLinearGradient(0, size, size, 0);
  brand.addColorStop(0.15, "#0363cb");
  brand.addColorStop(0.85, "#08d4d4");

  // Land, in three shades: fainter towards the edge.
  context.fillStyle = brand;
  const shades = [new Path2D(), new Path2D(), new Path2D()];
  const dotSize = size * 0.0052;
  for (const dot of DOTS) {
    const [x, y, z] = project(dot);
    if (z <= 0.02) continue;
    const path = shades[z > 0.6 ? 2 : z > 0.28 ? 1 : 0];
    path.moveTo(x + dotSize, y);
    path.arc(x, y, dotSize, 0, Math.PI * 2);
  }
  shades.forEach((path, index) => {
    context.globalAlpha = [0.25, 0.55, 0.9][index];
    context.fill(path);
  });

  // Arcs, hidden where the globe is in front of them.
  context.strokeStyle = brand;
  context.lineWidth = Math.max(1, size * 0.0038);
  context.globalAlpha = 0.5;
  context.beginPath();
  for (const arc of ARCS) {
    let drawing = false;
    for (const point of arc) {
      const [x, y, z] = project(point);
      const visible =
        z > 0 || Math.hypot(x - centre, y - centre) > radius * 1.01;
      if (visible && drawing) context.lineTo(x, y);
      else if (visible) context.moveTo(x, y);
      drawing = visible;
    }
  }
  context.stroke();

  context.globalAlpha = 1;
  context.fillStyle = "#0363cb";
  context.beginPath();
  for (const point of FAR_POINTS) {
    const [x, y, z] = project(point);
    if (z > 0) circle(x, y, size * 0.009);
  }
  context.fill();

  const [x, y, z] = project(INDIA);
  if (z > 0) {
    const pulse = (seconds % 2.4) / 2.4;
    context.fillStyle = "#eeab2b";
    context.globalAlpha = 0.45 * (1 - pulse);
    context.beginPath();
    circle(x, y, size * (0.018 + pulse * 0.04));
    context.fill();
    context.globalAlpha = 1;
    context.beginPath();
    circle(x, y, size * 0.016);
    context.fill();
  }
}

/** A dotted globe with arcs from India. Decorative; Canvas 2D, not WebGL. */
export function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(0);
  const inViewport = useInViewport(ref);
  // Reduced motion, or the footer's "Pause animations".
  const reduced = useLoopsPaused();

  // A still frame at first, and after every change of size.
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => draw(canvas, seconds.current));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !inViewport || reduced) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < FRAME_MS - 2) return;
      last = now;
      // A hidden tab pauses: do not jump ahead afterwards.
      seconds.current += Math.min(elapsed, 100) / 1000;
      draw(canvas, seconds.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [inViewport, reduced]);

  return (
    <div
      aria-hidden
      className="relative mx-auto size-[220px] tablet:size-[280px] laptop:size-[340px] desktop:size-[380px]"
    >
      {/* The sphere, as wide as RADIUS */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_35%_28%,#fff,var(--color-surface)_55%,#dcebfb)] shadow-soft" />
      <canvas ref={ref} className="absolute inset-0 size-full" />
    </div>
  );
}
