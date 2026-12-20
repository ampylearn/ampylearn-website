import { Color, MathUtils } from "three";

import { HAIR, SKIN } from "./config";
import {
  bump,
  ramp,
  read,
  sheet,
  signedPower,
  type Point,
  type Table,
} from "./geometry";

/*
 * The head, sculpted as one smooth surface. Its own units: 1 is chin to crown,
 * the centre is at 0 and the eyes are at y = 0.
 */

const { lerp } = MathUtils;

const WIDTH: Table = [
  [-0.5, 0],
  [-0.49, 0.07],
  [-0.45, 0.15],
  [-0.38, 0.22],
  [-0.3, 0.26],
  [-0.2, 0.3],
  [-0.1, 0.32],
  [0, 0.326],
  [0.15, 0.326],
  [0.28, 0.295],
  [0.38, 0.232],
  [0.45, 0.145],
  [0.49, 0.06],
  [0.5, 0],
];
const FRONT: Table = [
  [-0.5, 0.25],
  [-0.48, 0.33],
  [-0.43, 0.375],
  [-0.35, 0.37],
  [-0.25, 0.385],
  [-0.12, 0.385],
  [-0.02, 0.385],
  [0.07, 0.402],
  [0.2, 0.388],
  [0.33, 0.32],
  [0.42, 0.22],
  [0.48, 0.08],
  [0.5, -0.03],
];
const BACK: Table = [
  [-0.5, 0.22],
  [-0.47, 0.13],
  [-0.4, 0],
  [-0.3, -0.16],
  [-0.2, -0.28],
  [-0.1, -0.36],
  [0.05, -0.415],
  [0.2, -0.405],
  [0.33, -0.33],
  [0.42, -0.23],
  [0.48, -0.1],
  [0.5, -0.03],
];
const ROUND = 1;

export const EYE = { x: 0.14, y: 0, z: 0.279, radius: 0.09 };

/** The line between the lips: its corners rise in a light smile. */
const mouthAt = (x: number) => -0.278 + 3 * x * x;

/** How far the smile is open: the lower lip hangs this much lower. */
const openAt = (x: number) => 0.04 * Math.max(0, 1 - (x / 0.128) ** 2);

/** The features, as a height on top of the plain head. */
function relief(x: number, y: number) {
  const side = Math.abs(x);
  // Nose: a narrow bridge that grows down to the tip, and the nostrils.
  const down = ramp(y, 0.06, -0.12);
  const under = ramp(y, -0.172, -0.128);
  let height =
    lerp(0.008, 0.092, down ** 1.6) * under * bump(x, lerp(0.022, 0.036, down));
  height += 0.026 * bump(side - 0.044, 0.018) * bump(y + 0.135, 0.018);
  // Eye sockets, brow bone, cheekbones, chin
  height -= 0.034 * bump(side - 0.115, 0.055) * bump(y - 0.004, 0.036);
  height += 0.012 * bump(side - 0.125, 0.075) * bump(y - 0.075, 0.022);
  height += 0.026 * bump(side - 0.185, 0.055) * bump(y + 0.145, 0.05);
  height += 0.014 * bump(x, 0.055) * bump(y + 0.425, 0.035);
  // Mouth: lips, the line between them, and the hollow under them
  const lip = y - mouthAt(x);
  const wide = ramp(side, 0.135, 0.06);
  height += 0.012 * bump(x, 0.1) * bump(y + 0.26, 0.06);
  height += 0.009 * wide * bump(lip - 0.014, 0.01);
  height += 0.014 * wide * bump(lip + openAt(x) + 0.019, 0.013);
  height -= 0.012 * ramp(side, 0.152, 0.125) * bump(lip, 0.0062);
  height -=
    0.008 * ramp(lip, 0.002, -0.006) * ramp(lip + openAt(x), -0.002, 0.006);
  height -= 0.009 * bump(x, 0.05) * bump(y + 0.325, 0.016);
  // Smile lines
  height -=
    0.0055 *
    bump(side - 0.105 + (y + 0.14) * 0.42, 0.011) *
    ramp(y, -0.3, -0.24) *
    ramp(y, -0.13, -0.17);
  return height;
}

/** A point of the head. Angle 0 is the face. */
function headPoint(y: number, angle: number): Point {
  const face = read(FRONT, y);
  const back = read(BACK, y);
  const x = signedPower(Math.sin(angle), ROUND) * read(WIDTH, y);
  const z =
    (face + back) / 2 +
    (signedPower(Math.cos(angle), ROUND) * (face - back)) / 2;
  return [x, y, z + relief(x, y) * ramp(Math.cos(angle), 0.05, 0.5)];
}

const skin = new Color(SKIN);
const lips = new Color("#c0685a");
const white = new Color("#e6e2dd");
const shade = new Color(HAIR);
const warm = new Color("#e07862");
const tint = new Color();

/** Skin, lips, a hint of colour in the cheeks and a close shave's shadow. */
function complexion([x, y, z]: Point) {
  const side = Math.abs(x);
  tint.copy(skin);
  if (z < 0.02) return tint;
  tint.lerp(warm, 0.22 * bump(side - 0.17, 0.06) * bump(y + 0.12, 0.05));
  tint.lerp(warm, 0.16 * bump(x, 0.04) * bump(y + 0.13, 0.03));
  // Deeper around the eyes and under the nose
  tint.lerp(shade, 0.1 * bump(side - 0.13, 0.08) * bump(y - 0.01, 0.06));
  tint.lerp(shade, 0.3 * bump(x, 0.04) * bump(y + 0.172, 0.011));

  const lip = y - mouthAt(x);
  const beard = Math.max(
    ramp(y, -0.24, -0.34),
    bump(x, 0.1) * bump(y + 0.212, 0.02) * 0.9,
    ramp(side, 0.17, 0.24) * ramp(y, -0.06, -0.2),
  );
  const onLips =
    ramp(side, 0.132, 0.112) *
    ramp(lip, 0.029 - side * 0.17, 0.02 - side * 0.17) *
    ramp(lip + openAt(x), -0.041 + side * 0.23, -0.031 + side * 0.23);
  tint.lerp(shade, 0.04 * beard * (1 - onLips));
  tint.lerp(lips, 0.6 * onLips);
  const teeth = ramp(lip, 0.001, -0.005) * ramp(lip + openAt(x), -0.001, 0.005);
  tint.lerp(white, teeth);
  const edges = Math.max(bump(lip, 0.0045), 0.6 * bump(lip + openAt(x), 0.004));
  tint.lerp(shade, 0.75 * ramp(side, 0.148, 0.13) * edges);
  return tint;
}

/** More columns on the face than at the back of the head. */
const spread = (column: number) => {
  const t = column * 2 - 1;
  return Math.PI * (0.62 * t + 0.38 * t ** 3);
};

export const HEAD = sheet(
  230,
  170,
  (row, column) => headPoint(row - 0.5, spread(column)),
  { color: complexion },
);

/* ---------------------------------------------------------------- hair -- */

/** Where the hair starts, from the forehead round to the nape. */
const HAIRLINE: Table = [
  [0, 0.275],
  [0.5, 0.265],
  [0.85, 0.215],
  [1.08, 0.13],
  [1.24, 0],
  [1.42, -0.075],
  [1.56, -0.05],
  [1.72, 0],
  [2, -0.16],
  [2.5, -0.25],
  [Math.PI, -0.27],
];
/** The parting, on the right of the screen. */
const PARTING = 0.13;

export const HAIR_CAP = sheet(
  90,
  260,
  (row, column) => {
    const angle = (column * 2 - 1) * Math.PI;
    const y = lerp(read(HAIRLINE, Math.abs(angle)), 0.5, row ** 0.9);
    const [x, , z] = headPoint(y, angle);
    const top = ramp(y, 0.2, 0.42);
    const forward = ramp(z, -0.1, 0.2);
    // Short at the sides, fuller on top, swept away from the parting.
    let thick = lerp(0.014, 0.075, top) + 0.045 * top * forward;
    thick += 0.035 * top * ramp(x, PARTING, -0.12);
    thick -= 0.045 * top * bump(x - PARTING, 0.016) * ramp(z, -0.2, 0);
    // Locks
    const along = lerp(angle * 34, (x * 0.9 + z * 0.45 + y * 0.5) * 34, top);
    thick +=
      Math.sin(along) * lerp(0.003, 0.0085, top) +
      Math.sin(along * 2.6 + 1) * 0.003;
    // It grows out of the skin.
    thick *= ramp(row, 0, lerp(0.05, 0.07, forward));
    thick -= 0.004 * ramp(row, 0.03, 0);
    const grow = 1 + thick / (Math.hypot(x, y - 0.05, z) || 1);
    return [x * grow, 0.05 + (y - 0.05) * grow, z * grow];
  },
  { closed: true },
);

/** How far forward the face is at a point of it. */
const surface = (x: number, y: number) =>
  headPoint(y, Math.asin(Math.min(1, (x / read(WIDTH, y)) ** (1 / ROUND))))[2];

/** An eyebrow: fuller at the nose, thin at the temple. */
export const brow = (side: number) =>
  sheet(8, 36, (row, column) => {
    const x = 0.05 + column * 0.172;
    const middle = 0.128 + 0.03 * Math.sin(column * 2.35) - column * 0.018;
    const half = 0.021 * (1 - column ** 2.2 * 0.7) * ramp(column, -0.12, 0.1);
    const y = middle + (row * 2 - 1) * half;
    const hairs = Math.sin(column * 60 + row * 5) * 0.001;
    const lift = 0.0005 + 0.009 * Math.sin(row * Math.PI) + hairs;
    return [side * x, y, surface(x, y) + lift];
  });
