import { Shape, Vector2 } from "three";

/** The scene is framed to always show this box (world units). */
export const FRAME = { width: 6.3, height: 4.75 };
export const FRAME_CENTRE = { x: 0.1, y: 1.9 };

export const MENTOR_X = -1.35;
export const MENTOR_SCALE = 1.05;
export const DOOR_X = 1.5;

/** Inside of the doorway. */
export const DOOR = { half: 1, straight: 2.5, depth: 1.2, wall: 0.15 };

/** Seconds a tap's celebration lasts. */
export const CHEER_SECONDS = 1.7;

export type Look = {
  skin: string;
  hair: string;
  hairStyle: "curls" | "bob" | "short";
  /** Collar and sleeve hems. The shirt itself is white: the logo needs that. */
  trim: string;
  glasses?: string;
  earrings?: boolean;
  /** Shoulder width: 1 is the widest. */
  build: number;
  /** The colour of the tablet in the resting hand. */
  holds?: string;
};

/**
 * White cloth. A little darker than white, because the lights add to it: pure
 * white would lose all its shading.
 */
export const WHITE = "#c9d3e6";

export const MENTOR: Look = {
  skin: "#c98558",
  hair: "#2a1a1c",
  hairStyle: "curls",
  trim: "#f0ab25",
  glasses: "#0b3fa8",
  build: 1,
};
export const TEAM: [Look, Look] = [
  {
    skin: "#dda077",
    hair: "#3a1f1b",
    hairStyle: "bob",
    trim: "#0fc2c6",
    earrings: true,
    build: 0.86,
    holds: "#e8a020",
  },
  {
    skin: "#a9683f",
    hair: "#17131c",
    hairStyle: "short",
    trim: "#2f7df0",
    glasses: "#16243f",
    build: 0.97,
  },
];

/** What the scene reacts to. Changed outside React, read in useFrame(). */
export type Signals = {
  /** Where the visitor's pointer is, seen from the mentor: -1..1. */
  look: { x: number; y: number; active: boolean };
  /** The mouse is over the panel. */
  eager: boolean;
  /** Scene time of the last tap on the mentor. */
  cheerAt: number;
};

/** An arch, standing on y = 0. */
export function arch(half: number, straight: number) {
  const shape = new Shape();
  shape.moveTo(-half, 0);
  shape.lineTo(half, 0);
  shape.lineTo(half, straight);
  shape.absarc(0, straight, half, 0, Math.PI, false);
  shape.lineTo(-half, 0);
  return shape;
}

/** The T-shirt's outline, turned around the y axis and flattened a little. */
export const TORSO_DEPTH = 0.72;
export const TORSO = [
  [0, 0.56],
  [0.36, 0.56],
  [0.4, 0.58],
  [0.4, 0.66],
  [0.385, 0.82],
  [0.4, 1],
  [0.43, 1.18],
  [0.425, 1.32],
  [0.35, 1.44],
  [0.19, 1.53],
  [0, 1.55],
].map(([x, y]) => new Vector2(x, y));

/** An open, smiling mouth, and the teeth in it. */
export const MOUTH = new Shape();
MOUTH.moveTo(-0.15, 0.035);
MOUTH.quadraticCurveTo(0, -0.005, 0.15, 0.035);
MOUTH.bezierCurveTo(0.14, -0.13, -0.14, -0.13, -0.15, 0.035);

export const TEETH = new Shape();
TEETH.moveTo(-0.135, 0.028);
TEETH.quadraticCurveTo(0, -0.008, 0.135, 0.028);
TEETH.quadraticCurveTo(0.12, -0.012, 0.1, -0.02);
TEETH.quadraticCurveTo(0, -0.05, -0.1, -0.02);
TEETH.quadraticCurveTo(-0.12, -0.012, -0.135, 0.028);

/** A four-pointed star, like the one in the logo. */
export const STAR = new Shape();
for (let i = 0; i < 8; i++) {
  const radius = i % 2 ? 0.032 : 0.1;
  const angle = (i / 8) * Math.PI * 2 + Math.PI / 2;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  if (i === 0) STAR.moveTo(x, y);
  else STAR.lineTo(x, y);
}
STAR.closePath();

export const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
