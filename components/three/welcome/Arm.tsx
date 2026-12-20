"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import {
  DoubleSide,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
  type Group,
  type Mesh,
} from "three";

import { SHIRT, SKIN } from "./config";
import { bendLimb, bump, limb, ramp, type Point, type Table } from "./geometry";

const { lerp, smootherstep } = MathUtils;

/* ---------------------------------------------------------------- poses -- */

type Pose = {
  wrist: Point;
  /** The elbow bends towards this point. */
  elbow: Point;
  /** Where the fingers point, and which way the palm faces. */
  fingers: Point;
  palm: Point;
};
type Move = {
  side: -1 | 1;
  from: Pose;
  /** The wrist swings out past this point, clear of the body. */
  via: Point;
  to: Pose;
  /** Part of the gesture during which this arm moves. */
  start: number;
  end: number;
  /** At the end only the index finger is stretched out. */
  points: boolean;
};

/** Folded high on the chest; then one hand rests on the hip. */
export const HIP: Move = {
  side: -1,
  from: {
    wrist: [0.05, 2.1, 0.385],
    elbow: [-0.75, 2.05, 0.15],
    fingers: [1, 0.06, -0.12],
    palm: [0, 0, -1],
  },
  via: [-0.36, 1.98, 0.62],
  to: {
    wrist: [-0.4, 1.73, 0.06],
    elbow: [-0.95, 1.95, -0.12],
    fingers: [0.5, -0.42, 0.62],
    palm: [0.75, 0.1, -0.55],
  },
  start: 0,
  end: 0.8,
  points: false,
};
/** The other arm lies under it; then it points down at the button. */
export const POINT: Move = {
  side: 1,
  from: {
    wrist: [-0.05, 1.99, 0.31],
    elbow: [0.75, 1.98, 0.12],
    fingers: [-1, 0.04, -0.15],
    palm: [0, 0, -1],
  },
  via: [0.42, 2.15, 0.66],
  to: {
    wrist: [0.17, 1.74, 0.47],
    elbow: [0.8, 1.9, 0.02],
    fingers: [-0.12, -1, 0.1],
    palm: [0, 0, -1],
  },
  start: 0.2,
  end: 1,
  points: true,
};

const UPPER_ARM = 0.42;
const FOREARM = 0.44;

/** Two bones from shoulder to wrist: where is the elbow? */
function findElbow(shoulder: Vector3, wrist: Vector3, hint: Vector3) {
  const reach = wrist.clone().sub(shoulder);
  const length = Math.min(reach.length(), (UPPER_ARM + FOREARM) * 0.995);
  reach.normalize();
  const along = (UPPER_ARM ** 2 - FOREARM ** 2 + length ** 2) / (2 * length);
  const out = hint.clone().sub(shoulder);
  out.addScaledVector(reach, -out.dot(reach)).normalize();
  return shoulder
    .clone()
    .addScaledVector(reach, along)
    .addScaledVector(out, Math.sqrt(Math.max(0, UPPER_ARM ** 2 - along ** 2)));
}

/** The hand hangs along -y with its palm towards +z before this turn. */
function handTurn({ fingers, palm }: Pose) {
  const up = new Vector3(...fingers).normalize().negate();
  const out = new Vector3(...palm);
  out.addScaledVector(up, -out.dot(up)).normalize();
  const across = new Vector3().crossVectors(up, out);
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(across, up, out),
  );
}

const mix = (a: Point, b: Point, t: number): Point => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** The sleeve's path at a moment of the move. */
function sleevePath({ side, from, via, to }: Move, t: number): Point[] {
  const wrist = new Vector3(
    ...mix(mix(from.wrist, via, t), mix(via, to.wrist, t), t),
  );
  const shoulder = new Vector3(side * 0.335, 2.365, -0.01);
  const elbow = findElbow(
    shoulder,
    wrist,
    new Vector3(...mix(from.elbow, to.elbow, t)),
  );
  const between = (a: Vector3, b: Vector3, at: number) =>
    a.clone().lerp(b, at).toArray();
  return [
    [side * 0.23, 2.405, -0.01],
    shoulder.toArray(),
    between(shoulder, elbow, 0.5),
    between(shoulder, elbow, 0.88),
    between(elbow, wrist, 0.12),
    between(elbow, wrist, 0.55),
    wrist.toArray(),
  ];
}

/* --------------------------------------------------------------- shapes -- */

/** Along a shirt's sleeve: shoulder, elbow, and the buttoned cuff. */
const SLEEVE: Table = [
  [0, 0.07],
  [0.14, 0.102],
  [0.32, 0.096],
  [0.55, 0.084],
  [0.8, 0.07],
  [0.885, 0.06],
  [0.9, 0.066],
  [1, 0.063],
];
/** Soft folds at the elbow, and where the cuff gathers the cloth. */
const wrinkle = (along: number, angle: number) =>
  bump(along - 0.55, 0.08) *
    Math.sin(along * 120 + Math.cos(angle) * 1.6) *
    0.004 +
  bump(along - 0.84, 0.03) * Math.sin(angle * 9) * 0.0025;
const SLEEVE_SHAPE = { rows: 72, wrinkle };

/** [x at the knuckle, length, spread] of each finger, from the index on. */
const FINGERS = [
  [-0.036, 0.088, -0.07],
  [-0.0125, 0.1, -0.02],
  [0.0115, 0.095, 0.03],
  [0.034, 0.075, 0.09],
] as const;
const FINGER: Table = [
  [0, 0.0128],
  [0.5, 0.0122],
  [1, 0.0092],
];
const FINGER_SHAPE = { rows: 24, columns: 14 };

/** A finger's path: `curl` 0 is relaxed, 1 is closed into the palm. */
function fingerPath(index: number, curl: number): Point[] {
  const [x, length, spread] = FINGERS[index];
  const path: Point[] = [[x, -0.092, 0]];
  let [y, z, bend] = [-0.1, 0, lerp(0.04, 0.75, curl)];
  path.push([x, y, z]);
  for (let joint = 1; joint <= 3; joint++) {
    y -= (Math.cos(bend) * length) / 3;
    z += (Math.sin(bend) * length) / 3;
    path.push([x + (spread * length * joint * (1 - curl)) / 3, y, z]);
    bend += lerp(0.14, 1.15, curl);
  }
  return path;
}
const THUMB: Table = [
  [0, 0.019],
  [0.5, 0.0148],
  [1, 0.0108],
];
const thumbPath = (curl: number): Point[] => [
  [-0.026, -0.03, 0.008],
  mix([-0.058, -0.07, 0.02], [-0.046, -0.075, 0.034], curl),
  mix([-0.068, -0.125, 0.03], [-0.014, -0.112, 0.058], curl),
];
const PALM = limb(
  [
    [0, 0.05, 0],
    [0, -0.02, 0],
    [-0.001, -0.118, 0.002],
  ],
  [
    [0, 0.034],
    [0.4, 0.036],
    [0.75, 0.05],
    [1, 0.046],
  ],
  { flat: 0.42 },
);
const HAND_SCALE = 1.18;

type ArmProps = {
  /** One of the moves above. */
  move: Move;
  /** 0: arms folded. 1: the end of the gesture. */
  gesture: RefObject<number>;
};

/** An arm in a shirt sleeve. It is only rebuilt while it moves. */
export function Arm({ move, gesture }: ArmProps) {
  const sleeve = useRef<Mesh>(null);
  const hand = useRef<Group>(null);
  const digits = useRef<(Mesh | null)[]>([]);
  const drawn = useRef(0);

  const start = useMemo(
    () => ({
      sleeve: limb(sleevePath(move, 0), SLEEVE, SLEEVE_SHAPE),
      digits: [
        ...FINGERS.map((_, index) =>
          limb(fingerPath(index, 0), FINGER, FINGER_SHAPE),
        ),
        limb(thumbPath(0), THUMB, FINGER_SHAPE),
      ],
      from: handTurn(move.from),
      to: handTurn(move.to),
    }),
    [move],
  );

  useFrame(() => {
    const t = smootherstep(gesture.current, move.start, move.end);
    if (t === drawn.current || !sleeve.current || !hand.current) return;
    drawn.current = t;

    const path = sleevePath(move, t);
    bendLimb(sleeve.current.geometry, path, SLEEVE, SLEEVE_SHAPE);
    hand.current.position.set(...path[path.length - 1]);
    hand.current.quaternion.slerpQuaternions(start.from, start.to, t);
    if (!move.points) return;
    const curl = ramp(t, 0.35, 0.95);
    digits.current.forEach((digit, index) => {
      if (!digit || index === 0) return; // the index finger stays out
      if (index < FINGERS.length)
        bendLimb(digit.geometry, fingerPath(index, curl), FINGER, FINGER_SHAPE);
      else bendLimb(digit.geometry, thumbPath(curl), THUMB, FINGER_SHAPE);
    });
  });

  const skin = (
    <meshStandardMaterial color={SKIN} roughness={0.62} side={DoubleSide} />
  );
  return (
    <>
      <mesh ref={sleeve} geometry={start.sleeve} frustumCulled={false}>
        <meshStandardMaterial color={SHIRT} roughness={0.9} side={DoubleSide} />
      </mesh>
      <group
        ref={hand}
        position={move.from.wrist}
        quaternion={start.from}
        scale={[-move.side * HAND_SCALE, HAND_SCALE, HAND_SCALE]}
      >
        <mesh geometry={PALM}>{skin}</mesh>
        {start.digits.map((digit, index) => (
          <mesh
            key={index}
            ref={(mesh) => {
              digits.current[index] = mesh;
            }}
            geometry={digit}
            frustumCulled={false}
          >
            {skin}
          </mesh>
        ))}
      </group>
    </>
  );
}
