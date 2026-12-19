"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { MathUtils, Shape, type Group, type PointLight } from "three";

import { getGlowTexture } from "../hero/GoldStar";
import { Character } from "./Character";
import { arch, DOOR, DOOR_X, STAR, TEAM, WHITE, type Signals } from "./config";

const { half, straight, depth, wall } = DOOR;
const GOLD = "#f3b02f";

const FRAME_SHAPE = arch(half + wall, straight);
FRAME_SHAPE.holes.push(arch(half, straight));
const ROOM_SHAPE = arch(half, straight);
/** The fixed window over the doors. */
const FANLIGHT = new Shape();
FANLIGHT.absarc(0, 0, half, 0, Math.PI, false);
const SIDES = [-1, 1];
/** Open, the leaves rest against the inner walls. */
const OPEN = MathUtils.degToRad(86);

type DoorwayProps = { signals: RefObject<Signals>; open: boolean };

/** A doorway that opens as soon as it is seen; two of the team step forward. */
export function Doorway({ signals, open }: DoorwayProps) {
  const hinges = useRef<(Group | null)[]>([]);
  const people = useRef<(Group | null)[]>([]);
  const light = useRef<PointLight>(null);
  const amount = useRef(0);

  useFrame((_, frameDelta) => {
    const delta = Math.min(frameDelta, 0.1);
    amount.current = MathUtils.damp(amount.current, open ? 1 : 0, 2.6, delta);
    const opened = amount.current;
    SIDES.forEach((side, index) => {
      const hinge = hinges.current[index];
      if (hinge) hinge.rotation.y = -side * opened * OPEN;
    });
    // They wait at the back until the door is out of their way.
    const come = MathUtils.smoothstep(opened, 0.55, 0.98);
    people.current.forEach((person, index) => {
      if (person)
        person.position.z = MathUtils.lerp(-0.75, index ? 0.5 : 0.72, come);
    });
    if (light.current) light.current.intensity = opened * 9;
  });

  return (
    <group position={[DOOR_X, 0, -0.55]}>
      <mesh position-z={-depth}>
        <extrudeGeometry
          args={[
            FRAME_SHAPE,
            {
              depth,
              bevelSize: 0.035,
              bevelThickness: 0.035,
              bevelSegments: 4,
              curveSegments: 40,
            },
          ]}
        />
        <meshStandardMaterial color={WHITE} roughness={0.6} />
      </mesh>
      <mesh position-z={-depth + 0.01}>
        <shapeGeometry args={[ROOM_SHAPE, 40]} />
        <meshBasicMaterial color="#ffd98c" />
      </mesh>
      <mesh position={[0, 1.7, -depth + 0.05]}>
        <planeGeometry args={[2, 2.4]} />
        <meshBasicMaterial
          map={getGlowTexture()}
          color="#fffdf2"
          transparent
          depthWrite={false}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[0, 2.3, -0.5]}
        color="#ffc766"
        intensity={0}
        distance={5}
        decay={1.6}
      />

      {/* Fanlight: warm glass, the star, and the beam under it */}
      <group position={[0, straight, -0.12]}>
        <mesh>
          <shapeGeometry args={[FANLIGHT, 40]} />
          <meshBasicMaterial color="#ffe9b8" />
        </mesh>
        <mesh position={[0, 0.42, 0.02]} scale={3}>
          <extrudeGeometry
            args={[STAR, { depth: 0.012, bevelEnabled: false }]}
          />
          <meshStandardMaterial
            color={GOLD}
            emissive={GOLD}
            emissiveIntensity={0.2}
            roughness={0.35}
          />
        </mesh>
        <mesh position-z={0.03}>
          <boxGeometry args={[half * 2, 0.09, 0.1]} />
          <meshStandardMaterial color={WHITE} roughness={0.6} />
        </mesh>
      </group>

      {SIDES.map((side, index) => (
        <group
          key={side}
          ref={(group) => {
            hinges.current[index] = group;
          }}
          position={[side * half, 0, -0.1]}
        >
          <group position={[-side * (half / 2), straight / 2, 0]}>
            <mesh>
              <boxGeometry args={[half - 0.02, straight - 0.03, 0.06]} />
              <meshStandardMaterial color="#0a55c0" roughness={0.45} />
            </mesh>
            {/* Panels and knob */}
            {[-0.5, 0.48].map((y) => (
              <mesh key={y} position={[0, y, 0.035]}>
                <boxGeometry args={[0.66, 0.8, 0.02]} />
                <meshStandardMaterial color="#1a6fe0" roughness={0.5} />
              </mesh>
            ))}
            <mesh position={[-side * 0.4, 0, 0.07]}>
              <sphereGeometry args={[0.05, 16, 12]} />
              <meshStandardMaterial color={GOLD} roughness={0.3} />
            </mesh>
          </group>
        </group>
      ))}

      {TEAM.map((look, index) => (
        <group
          key={look.hairStyle}
          ref={(group) => {
            people.current[index] = group;
          }}
          position={[index ? 0.5 : -0.48, 0, -0.75]}
          scale={index ? 0.82 : 0.77}
        >
          <Character
            look={look}
            signals={signals}
            waves={index ? 1 : -1}
            offset={index ? 0.9 : 0.5}
          />
        </group>
      ))}
    </group>
  );
}
