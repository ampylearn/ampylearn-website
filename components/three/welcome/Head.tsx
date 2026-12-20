"use client";

import type { Ref } from "react";
import { DoubleSide, type Group } from "three";

import { GLASSES, HAIR, SKIN } from "./config";
import { brow, EYE, HAIR_CAP, HEAD } from "./face";
import { limb, sheet, signedPower } from "./geometry";

const SIDES = [-1, 1];
const BROWS = SIDES.map(brow);

/** The glasses: bold, dark and softly squared. */
const WIRE = 0.012;
const FRAME = sheet(
  72,
  8,
  (row, column) => {
    const angle = row * Math.PI * 2;
    const turn = column * Math.PI * 2;
    const grow = Math.cos(turn) * WIRE;
    const x = signedPower(Math.cos(angle), 0.72) * (0.113 + grow);
    const y = signedPower(Math.sin(angle), 0.72) * (0.092 + grow);
    return [x, y, Math.sin(turn) * WIRE - x * x * 0.6];
  },
  { closed: true },
);
const BRIDGE = limb(
  [
    [-0.034, 0.012, 0],
    [0, 0.022, 0.012],
    [0.034, 0.012, 0],
  ],
  [
    [0, WIRE],
    [1, WIRE],
  ],
);
const TEMPLES = SIDES.map((side) =>
  limb(
    [
      [side * 0.262, 0.03, 0.378],
      [side * 0.318, 0.028, 0.28],
      [side * 0.35, 0.02, 0.06],
      [side * 0.345, -0.01, -0.06],
    ],
    [
      [0, WIRE],
      [1, WIRE],
    ],
  ),
);

const EARS = SIDES.map((side) =>
  sheet(
    28,
    28,
    (row, column) => {
      // A shell: thick at its rim, hollow in the middle.
      const angle = column * Math.PI * 2;
      const turn = row * Math.PI;
      const radius = Math.sin(turn);
      const hollow = Math.cos(turn) > 0 ? -0.022 * (1 - radius) : 0;
      return [
        side * (0.346 + Math.cos(turn) * 0.02 + hollow),
        -0.025 + Math.sin(angle) * radius * 0.1,
        -0.035 + Math.cos(angle) * radius * 0.056,
      ];
    },
    { closed: true },
  ),
);

/** How far the upper and lower lid reach over the eye, as an angle. */
const UPPER = 1.04;
const LOWER = 1.16;
const LID = EYE.radius + 0.004;

type HeadProps = {
  leftLid: Ref<Group>;
  rightLid: Ref<Group>;
  brows: Ref<Group>;
};

/** Looks along +z. Sizes are in heads: see face.ts. */
export function Head({ leftLid, rightLid, brows }: HeadProps) {
  const skin = (
    <meshStandardMaterial color={SKIN} roughness={0.62} side={DoubleSide} />
  );
  const rim = (
    <meshStandardMaterial
      color={GLASSES}
      roughness={0.35}
      metalness={0.3}
      side={DoubleSide}
    />
  );

  return (
    <>
      <mesh geometry={HEAD}>
        <meshStandardMaterial vertexColors roughness={0.62} side={DoubleSide} />
      </mesh>
      <mesh geometry={HAIR_CAP}>
        <meshStandardMaterial color={HAIR} roughness={0.5} side={DoubleSide} />
      </mesh>

      <group ref={brows}>
        {BROWS.map((shape, index) => (
          <mesh key={index} geometry={shape}>
            <meshStandardMaterial
              color={HAIR}
              roughness={0.9}
              side={DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {SIDES.map((side, index) => (
        <group key={side}>
          <mesh geometry={EARS[index]}>{skin}</mesh>

          <group
            position={[side * EYE.x, EYE.y, EYE.z]}
            rotation-y={side * 0.1}
            scale-x={1.04}
          >
            <mesh>
              <sphereGeometry args={[EYE.radius, 32, 24]} />
              <meshStandardMaterial color="#cfcac6" roughness={0.3} />
            </mesh>
            {/* Iris, pupil and the light in them, looking at the visitor */}
            <group rotation-y={side * -0.03}>
              <mesh rotation-x={Math.PI / 2}>
                <sphereGeometry
                  args={[EYE.radius + 0.0008, 28, 8, 0, Math.PI * 2, 0, 0.52]}
                />
                <meshStandardMaterial color="#5b3013" roughness={0.25} />
              </mesh>
              <mesh rotation-x={Math.PI / 2}>
                <sphereGeometry
                  args={[EYE.radius + 0.0016, 20, 6, 0, Math.PI * 2, 0, 0.27]}
                />
                <meshBasicMaterial color="#0a0504" />
              </mesh>
              <mesh position={[0.016, 0.019, EYE.radius - 0.002]}>
                <sphereGeometry args={[0.0085, 12, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>

            {/* The upper lid and its lashes turn forward in a blink. */}
            <group ref={index === 0 ? leftLid : rightLid}>
              <mesh>
                <sphereGeometry
                  args={[LID, 32, 16, 0, Math.PI * 2, 0, UPPER]}
                />
                {skin}
              </mesh>
              <mesh position-y={Math.cos(UPPER) * LID} rotation-x={Math.PI / 2}>
                <torusGeometry args={[Math.sin(UPPER) * LID, 0.0052, 8, 40]} />
                <meshStandardMaterial color="#1d100c" roughness={0.8} />
              </mesh>
            </group>
            <mesh rotation-x={Math.PI}>
              <sphereGeometry args={[LID, 32, 16, 0, Math.PI * 2, 0, LOWER]} />
              {skin}
            </mesh>
          </group>

          <mesh
            geometry={FRAME}
            position={[side * 0.146, -0.004, 0.43]}
            rotation-y={side * 0.16}
          >
            {rim}
          </mesh>
          <mesh geometry={TEMPLES[index]}>{rim}</mesh>
        </group>
      ))}
      <mesh geometry={BRIDGE} position-z={0.43}>
        {rim}
      </mesh>
    </>
  );
}
