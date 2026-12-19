"use client";

import type { Ref, RefObject } from "react";
import { SphereGeometry, type Group } from "three";

import { getGlowTexture } from "../hero/GoldStar";
import { MOUTH, TEETH, type Look } from "./config";
import { Hair } from "./Hair";

const SIDES = [-1, 1];

/** One smooth shape: a ball whose lower half narrows into a jaw. */
const SKULL = new SphereGeometry(1, 48, 40);
const points = SKULL.attributes.position;
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i);
  const y = points.getY(i);
  const z = points.getZ(i);
  const jaw = Math.min(y, 0) ** 2;
  points.setXYZ(
    i,
    x * 0.56 * (1 - jaw * 0.26),
    0.58 + y * (y < 0 ? 0.66 : 0.6),
    z * 0.55 * (1 - jaw * 0.12) + jaw * 0.05,
  );
}
SKULL.computeVertexNormals();

type HeadProps = {
  look: Look;
  eyes: Ref<Group>;
  pupils: RefObject<(Group | null)[]>;
  brows: Ref<Group>;
};

/** The neck is at y = 0. It looks along +z. */
export function Head({ look, eyes, pupils, brows }: HeadProps) {
  const { skin, hair, hairStyle, glasses } = look;
  const face = <meshStandardMaterial color={skin} roughness={0.5} />;
  const rim = <meshStandardMaterial color={glasses} roughness={0.25} />;

  return (
    <>
      <mesh geometry={SKULL}>{face}</mesh>
      {SIDES.map((side) => (
        <mesh
          key={side}
          position={[side * 0.57, 0.52, 0]}
          scale={[0.07, 0.12, 0.09]}
        >
          <sphereGeometry args={[1, 16, 12]} />
          {face}
        </mesh>
      ))}
      <mesh position={[0, 0.475, 0.555]} scale={[0.068, 0.075, 0.07]}>
        <sphereGeometry args={[1, 16, 12]} />
        {face}
      </mesh>

      <group ref={eyes} position-y={0.62}>
        {SIDES.map((side, index) => (
          <group
            key={side}
            position={[side * 0.205, 0, 0.475]}
            rotation-y={side * 0.22}
          >
            <mesh scale={[0.095, 0.092, 0.06]}>
              <sphereGeometry args={[1, 24, 18]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </mesh>
            <group
              ref={(group) => {
                pupils.current[index] = group;
              }}
            >
              <mesh position-z={0.045} scale={[0.06, 0.064, 0.035]}>
                <sphereGeometry args={[1, 20, 16]} />
                <meshStandardMaterial color="#2b1511" roughness={0.12} />
              </mesh>
              <mesh position={[0.02, 0.024, 0.078]}>
                <sphereGeometry args={[0.015, 10, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      <group ref={brows}>
        {SIDES.map((side) => (
          <mesh
            key={side}
            position={[side * 0.215, 0.775, 0.485]}
            rotation={[0, side * 0.35, Math.PI / 2 - side * 0.16]}
          >
            <capsuleGeometry args={[0.03, 0.14, 6, 12]} />
            <meshStandardMaterial color={hair} roughness={0.7} />
          </mesh>
        ))}
      </group>

      {glasses && (
        <group position={[0, 0.615, 0.56]}>
          {SIDES.map((side) => (
            <group key={side}>
              <mesh position-x={side * 0.21} rotation-y={side * 0.18}>
                <torusGeometry args={[0.15, 0.017, 12, 40]} />
                {rim}
              </mesh>
              <mesh
                position={[side * 0.455, 0.03, -0.24]}
                rotation={[Math.PI / 2, 0, side * 0.4]}
              >
                <capsuleGeometry args={[0.016, 0.46, 4, 10]} />
                {rim}
              </mesh>
            </group>
          ))}
          <mesh position-y={0.02} rotation-z={Math.PI / 2}>
            <capsuleGeometry args={[0.016, 0.09, 4, 10]} />
            {rim}
          </mesh>
        </group>
      )}

      <group position={[0, 0.275, 0.503]} rotation-x={0.28}>
        <mesh>
          <shapeGeometry args={[MOUTH, 20]} />
          <meshStandardMaterial color="#7a1f25" roughness={0.6} />
        </mesh>
        <mesh position-z={0.004}>
          <shapeGeometry args={[TEETH, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* Rosy cheeks */}
      {SIDES.map((side) => (
        <mesh
          key={side}
          position={[side * 0.37, 0.41, 0.465]}
          rotation={[0.15, side * 0.65, 0]}
        >
          <planeGeometry args={[0.3, 0.24]} />
          <meshBasicMaterial
            map={getGlowTexture()}
            color="#ff6f5e"
            transparent
            opacity={0.2}
            depthWrite={false}
          />
        </mesh>
      ))}

      {look.earrings &&
        SIDES.map((side) => (
          <mesh key={side} position={[side * 0.6, 0.36, 0.08]}>
            <sphereGeometry args={[0.04, 14, 12]} />
            <meshStandardMaterial color="#f3b02f" roughness={0.3} />
          </mesh>
        ))}

      <Hair style={hairStyle} color={hair} />
    </>
  );
}
