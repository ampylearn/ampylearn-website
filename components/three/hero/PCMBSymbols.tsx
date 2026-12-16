"use client";

import { Edges, Instance, Instances } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Quaternion, Vector3, type Group } from "three";

import { COLORS } from "./config";

function Plastic({
  color,
  opacity = 0.9,
}: {
  color: string;
  opacity?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.25}
      transparent={opacity < 1}
      opacity={opacity}
      envMapIntensity={0.9}
    />
  );
}

const ORBIT_TILTS = [0, Math.PI / 3, -Math.PI / 3];

/** Physics */
export function Atom() {
  const electrons = useRef<Group>(null);

  useFrame(({ clock }) => {
    electrons.current?.children.forEach((orbit, index) => {
      const angle = clock.elapsedTime * 1.4 + index * 2.1;
      orbit.children[0]?.position.set(
        Math.cos(angle) * 0.46,
        Math.sin(angle) * 0.46 * 0.38,
        0,
      );
    });
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.13, 24, 24]} />
        <Plastic color={COLORS.royal} />
      </mesh>
      {ORBIT_TILTS.map((tilt) => (
        <mesh key={tilt} rotation-z={tilt} scale={[1, 0.38, 1]}>
          <torusGeometry args={[0.46, 0.012, 6, 56]} />
          <Plastic color={COLORS.sky} opacity={0.75} />
        </mesh>
      ))}
      <group ref={electrons}>
        {ORBIT_TILTS.map((tilt) => (
          <group key={tilt} rotation-z={tilt}>
            <mesh>
              <sphereGeometry args={[0.045, 12, 12]} />
              <Plastic color={COLORS.cyan} opacity={1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

const UP = new Vector3(0, 1, 0);
const BONDS = (
  [
    [0.4, 0.14, 0.1],
    [-0.3, 0.3, -0.08],
    [-0.08, -0.4, 0.14],
  ] as const
).map(([x, y, z]) => {
  const end = new Vector3(x, y, z);
  return {
    end,
    middle: end.clone().multiplyScalar(0.5),
    length: end.length(),
    quaternion: new Quaternion().setFromUnitVectors(
      UP,
      end.clone().normalize(),
    ),
  };
});

/** Chemistry */
export function Molecule() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.19, 24, 24]} />
        <Plastic color={COLORS.royal} />
      </mesh>
      {BONDS.map(({ end, middle, length, quaternion }) => (
        <group key={end.x}>
          <mesh position={middle} quaternion={quaternion}>
            <cylinderGeometry args={[0.035, 0.035, length, 10]} />
            <Plastic color="#9cc4f2" opacity={1} />
          </mesh>
          <mesh position={end}>
            <sphereGeometry args={[0.12, 20, 20]} />
            <Plastic color={COLORS.sky} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Mathematics */
export function Icosahedron() {
  return (
    <mesh>
      <icosahedronGeometry args={[0.42, 0]} />
      <meshStandardMaterial
        color={COLORS.sky}
        transparent
        opacity={0.14}
        flatShading
        depthWrite={false}
      />
      <Edges threshold={1} color={COLORS.royal} lineWidth={1.6} />
    </mesh>
  );
}

const DNA_PAIRS = Array.from({ length: 9 }, (_, index) => ({
  y: (index - 4) * 0.125,
  angle: index * 0.62,
}));
const DNA_RADIUS = 0.2;

/** Biology */
export function DNAHelix() {
  return (
    <group rotation-z={-0.35}>
      <Instances limit={18} frustumCulled={false}>
        <sphereGeometry args={[0.06, 14, 14]} />
        <meshStandardMaterial roughness={0.25} transparent opacity={0.92} />
        {DNA_PAIRS.flatMap(({ y, angle }, index) =>
          [0, Math.PI].map((side) => (
            <Instance
              key={`${index}-${side}`}
              color={side === 0 ? COLORS.royal : COLORS.cyan}
              position={[
                Math.cos(angle + side) * DNA_RADIUS,
                y,
                Math.sin(angle + side) * DNA_RADIUS,
              ]}
            />
          )),
        )}
      </Instances>
      <Instances limit={9} frustumCulled={false}>
        <cylinderGeometry args={[0.014, 0.014, DNA_RADIUS * 2, 6]} />
        <meshStandardMaterial color="#9cc4f2" roughness={0.4} />
        {DNA_PAIRS.map(({ y, angle }) => (
          <Instance
            key={y}
            position-y={y}
            rotation={[Math.PI / 2, 0, angle - Math.PI / 2, "YXZ"]}
          />
        ))}
      </Instances>
    </group>
  );
}

const ALL = [
  { Symbol: Atom, y: 1.35, size: 1 },
  { Symbol: Molecule, y: -0.75, size: 0.85 },
  { Symbol: DNAHelix, y: 0.5, size: 1 },
  { Symbol: Icosahedron, y: -1.5, size: 0.9 },
];
const FEW = ALL.filter(({ Symbol }) => Symbol === Atom || Symbol === DNAHelix);

/** Two symbols (atom, DNA) on phones, all four elsewhere. */
export function PCMBSymbols({ count }: { count: 2 | 4 }) {
  const ref = useRef<Group>(null);
  const symbols = count === 2 ? FEW : ALL;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current?.children.forEach((symbol, index, { length }) => {
      const { y } = symbols[index];
      // Starts with the symbols spread left and right of the staircase.
      const angle = Math.PI * 0.95 + t * 0.07 + (index / length) * Math.PI * 2;
      symbol.position.set(
        Math.cos(angle) * 2.7,
        y + Math.sin(t * 0.5 + index * 1.7) * 0.12,
        Math.sin(angle) * 2.2 - 0.3,
      );
      symbol.rotation.set(
        Math.sin(t * 0.3 + index) * 0.25,
        Math.sin(t * 0.4 + index) * 0.6,
        0,
      );
    });
  });

  return (
    <group ref={ref}>
      {symbols.map(({ Symbol, size }, index) => (
        <group key={index} scale={size}>
          <Symbol />
        </group>
      ))}
    </group>
  );
}
