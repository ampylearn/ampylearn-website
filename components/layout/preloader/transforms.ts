// Pure maths for the preloader. Tested by transforms.test.ts.
import type { Point } from "./anchors";

export type Box = { x: number; y: number; width: number; height: number };
export type Transform = { x: number; y: number; scale: number };

type Head = Point & { d: number };

/** A fractional anchor of a logo, in screen pixels. */
export function pointIn(box: Box, anchor: Point): Point {
  return {
    x: box.x + anchor.x * box.width,
    y: box.y + anchor.y * box.height,
  };
}

/**
 * Moves the emblem so its climber's head lands on the wordmark's, at the same
 * size. Use with transform-origin at the emblem's head.
 */
export function morphTransform(
  emblem: Box,
  emblemHead: Head,
  wordmark: Box,
  wordmarkHead: Head,
): Transform {
  const from = pointIn(emblem, emblemHead);
  const to = pointIn(wordmark, wordmarkHead);
  return {
    x: to.x - from.x,
    y: to.y - from.y,
    scale: (wordmarkHead.d * wordmark.height) / (emblemHead.d * emblem.height),
  };
}

/**
 * The same move seen from the wordmark: where it starts so that both heads
 * coincide. Animating both with one ease keeps the heads locked together.
 */
export function counterTransform({ x, y, scale }: Transform): Transform {
  return { x: -x, y: -y, scale: 1 / scale };
}

/** FLIP: lays `from` over `to`. Use with transform-origin at the centre. */
export function flipTransform(from: Box, to: Box): Transform {
  return {
    x: to.x + to.width / 2 - (from.x + from.width / 2),
    y: to.y + to.height / 2 - (from.y + from.height / 2),
    scale: to.width / from.width,
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

/** A smooth SVG path through the points (Catmull-Rom as cubic Béziers). */
export function smoothPath(
  points: readonly (readonly [number, number])[],
  width: number,
  height: number,
) {
  const p = points.map(([x, y]) => [x * width, y * height]);
  let path = `M${round(p[0][0])} ${round(p[0][1])}`;

  for (let i = 0; i < p.length - 1; i++) {
    const before = p[i - 1] ?? p[i];
    const [start, end] = [p[i], p[i + 1]];
    const after = p[i + 2] ?? end;
    const numbers = [
      start[0] + (end[0] - before[0]) / 6,
      start[1] + (end[1] - before[1]) / 6,
      end[0] - (after[0] - start[0]) / 6,
      end[1] - (after[1] - start[1]) / 6,
      end[0],
      end[1],
    ];
    path += `C${numbers.map(round).join(" ")}`;
  }
  return path;
}

/** A gentle arc, bowed upwards, for the spark's trip between the two stars. */
export function arcPath(from: Point, to: Point) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const x = (from.x + to.x) / 2 + distance * 0.25;
  const y = Math.min(from.y, to.y) - distance * 0.35;
  return `M${round(from.x)} ${round(from.y)}Q${round(x)} ${round(y)} ${round(to.x)} ${round(to.y)}`;
}
