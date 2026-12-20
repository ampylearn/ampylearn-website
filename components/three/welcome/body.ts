import { read, signedPower, type Table } from "./geometry";

/*
 * The mentor's measurements, in world units: 3.24 tall, about six and a half
 * heads, like a grown man. He faces +z; y = 0 is the floor.
 */

export const HEM = 1.34;
export const COLLAR = 2.62;

/** The torso's half width and half depth at each height. */
const WIDTH: Table = [
  [1.34, 0.352],
  [1.55, 0.346],
  [1.76, 0.318],
  [1.95, 0.335],
  [2.15, 0.365],
  [2.3, 0.375],
  [2.4, 0.37],
  [2.48, 0.318],
  [2.55, 0.222],
  [2.62, 0.142],
];
const DEPTH: Table = [
  [1.34, 0.235],
  [1.55, 0.232],
  [1.76, 0.21],
  [1.95, 0.226],
  [2.15, 0.242],
  [2.3, 0.23],
  [2.4, 0.2],
  [2.48, 0.168],
  [2.55, 0.146],
  [2.62, 0.134],
];
/** Below 1: a body is boxier than an ellipse. */
const BOXY = 0.86;

/** A point of the torso: angle 0 is the front, `grow` 1 is his outline. */
export function torso(y: number, angle: number, grow = 1) {
  return {
    x: signedPower(Math.sin(angle), BOXY) * read(WIDTH, y) * grow,
    z: signedPower(Math.cos(angle), BOXY) * read(DEPTH, y) * grow,
  };
}

/** The angle at which his front reaches `x`. */
export const angleAt = (x: number, y: number) =>
  Math.asin(Math.min(1, (Math.abs(x) / read(WIDTH, y)) ** (1 / BOXY)));

/** How far forward he is at a point of his front, plus `lift`. */
export const front = (x: number, y: number, lift = 0) =>
  torso(y, angleAt(x, y)).z + lift;
