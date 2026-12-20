"use client";

import { DoubleSide } from "three";

import { COLLAR, front, HEM, torso } from "./body";
import { BRACES, COLLAR_WHITE, SHIRT, TIE, TROUSERS } from "./config";
import { Emblem } from "./Emblem";
import { bump, limb, read, sheet, type Table } from "./geometry";

const SIDES = [-1, 1];
/** The top of the trousers. */
const WAIST = 1.64;

/** The shirt, with soft folds where it is tucked in. */
const BODY = sheet(
  80,
  96,
  (row, column) => {
    const y = WAIST - 0.04 + (COLLAR - WAIST + 0.04) * row;
    const angle = column * Math.PI * 2;
    const folds = bump(y - WAIST, 0.09) * Math.sin(angle * 17) * 0.008;
    const { x, z } = torso(y, angle, 0.97 + folds);
    return [x, y, z];
  },
  { closed: true },
);

/** One half of the turned-down collar, from its tip to the back of the neck. */
const COLLARS = SIDES.map((side) =>
  sheet(12, 48, (row, column) => {
    const tip = bump(column, 0.13);
    const angle = 0.05 + row * 0.42 * tip + (Math.PI - 0.05) * column;
    const top = 2.67 - 0.055 * Math.cos(angle) - 0.02 * tip;
    const y = top - row * (0.07 + 0.1 * tip);
    // It stands off the neck, folds over and lies on the shoulders.
    const fold = Math.sin(Math.min(1, row * 2.5) * Math.PI * 0.5);
    const { x, z } = torso(y, angle, 0.9 + (0.13 + 0.07 * tip) * fold);
    return [x * side, y, z];
  }),
);

/* A silk tie: the knot, and the blade that widens down to its point. */
const KNOT = limb(
  [
    [0, 2.6, 0.142],
    [0, 2.555, 0.166],
    [0, 2.495, 0.178],
  ],
  [
    [0, 0.034],
    [0.5, 0.036],
    [1, 0.023],
  ],
  { flat: 0.62 },
);
const TIE_WIDTH: Table = [
  [1.6, 0.002],
  [1.67, 0.056],
  [2, 0.048],
  [2.3, 0.036],
  [2.52, 0.021],
];
const BLADE = sheet(70, 12, (row, column) => {
  const y = 1.6 + row * 0.92;
  const x = (column * 2 - 1) * read(TIE_WIDTH, y);
  // Rounded, with the dimple under the knot.
  const round = 0.012 * (1 - (column * 2 - 1) ** 4);
  const dimple = 0.01 * bump(x, 0.008) * bump(y - 2.44, 0.06);
  return [x, y, front(x, y, 0.006 + round - dimple)];
});

/** How high the shoulder is at `x`: there the front turns into the back. */
function shoulderAt(x: number) {
  let [low, high] = [2.3, COLLAR];
  for (let i = 0; i < 20; i++) {
    const y = (low + high) / 2;
    if (torso(y, Math.PI / 2, 0.985).x > x) low = y;
    else high = y;
  }
  return low;
}
/** The braces: up the front and over the shoulders. */
const STRAPS = SIDES.map((side) =>
  sheet(70, 6, (row, column) => {
    const across = column - 0.5;
    const x = 0.14 + 0.022 * row + across * 0.05;
    const y = WAIST - 0.03 + row * (shoulderAt(x) - WAIST + 0.03);
    const lift = 0.006 + 0.009 * (1 - (across * 2) ** 4);
    // Off the cloth: forwards on the chest, upwards on the shoulder.
    const over = Math.max(0, row - 0.75) * 4;
    return [x * side, y + lift * over, front(x, y, lift * (1 + over))];
  }),
);

/** The trousers, up to the waistband. */
const HIPS = sheet(
  24,
  64,
  (row, column) => {
    const y = HEM - 0.04 + row * (WAIST - HEM + 0.04);
    const { x, z } = torso(y, column * Math.PI * 2, 0.94 + 0.06 * row);
    return [x, y, z];
  },
  { closed: true },
);
const WAISTBAND = sheet(
  6,
  64,
  (row, column) => {
    const y = WAIST - 0.05 + row * 0.055;
    const { x, z } = torso(y, column * Math.PI * 2, 1.015);
    return [x, y, z];
  },
  { closed: true },
);
/** He is shown from the thighs up. */
const LEGS = SIDES.map((side) =>
  sheet(
    24,
    48,
    (row, column) => {
      const y = 0.7 + row * 0.86;
      const angle = column * Math.PI * 2;
      const crease = bump(Math.sin(angle / 2), 0.12) * 0.012;
      const up = Math.sin(row * Math.PI * 0.5);
      return [
        side * 0.168 + Math.sin(angle) * (0.122 + up * 0.058),
        y,
        Math.cos(angle) * (0.14 + up * 0.09 + crease * (1 - row)),
      ];
    },
    { closed: true },
  ),
);

/** A white shirt, a grey tie, brown braces and dark trousers. */
export function Outfit() {
  const cotton = (
    <meshStandardMaterial color={SHIRT} roughness={0.9} side={DoubleSide} />
  );
  const silk = (
    <meshStandardMaterial color={TIE} roughness={0.55} side={DoubleSide} />
  );
  const leather = (
    <meshStandardMaterial color={BRACES} roughness={0.6} side={DoubleSide} />
  );
  const wool = (
    <meshStandardMaterial color={TROUSERS} roughness={0.9} side={DoubleSide} />
  );
  return (
    <>
      <mesh geometry={BODY}>{cotton}</mesh>
      <mesh geometry={KNOT}>{silk}</mesh>
      <mesh geometry={BLADE}>{silk}</mesh>
      <mesh geometry={HIPS}>{wool}</mesh>
      <mesh geometry={WAISTBAND}>{wool}</mesh>
      {SIDES.map((side, index) => (
        <group key={side}>
          <mesh geometry={COLLARS[index]}>
            {/* A shade darker, so that it stands out from the shirt. */}
            <meshStandardMaterial
              color={COLLAR_WHITE}
              roughness={0.9}
              side={DoubleSide}
            />
          </mesh>
          <mesh geometry={STRAPS[index]}>{leather}</mesh>
          <mesh geometry={LEGS[index]}>{wool}</mesh>
        </group>
      ))}
      <Emblem />
    </>
  );
}
