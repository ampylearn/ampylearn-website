"use client";

import { useLayoutEffect, useRef } from "react";
import { Object3D, type InstancedMesh } from "three";

import { seeded } from "../hero/config";
import type { Look } from "./config";

type Vec3 = [number, number, number];

/** Curls: balls spread evenly over the head, leaving the face free. */
const CURLS: { position: Vec3; size: number }[] = [];
const SPREAD = 130;
for (let i = 0; i < SPREAD; i++) {
  const y = 1 - (i / (SPREAD - 1)) * 2;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  const x = Math.cos(angle) * ring;
  const z = Math.sin(angle) * ring;
  if (y < -0.1) continue;
  if (z > 0.1 && y < 0.5) continue; // the face
  if (Math.abs(x) > 0.8 && z > -0.15 && y < 0.2) continue; // the ears
  CURLS.push({
    position: [x * 0.59, 0.6 + y * 0.57, z * 0.54 - 0.04],
    size: 0.11 + seeded(i) * 0.04,
  });
}

type Blob = { position: Vec3; rotation?: Vec3; scale: Vec3 };

const CROWN: Blob = { position: [0, 0.72, -0.1], scale: [0.62, 0.6, 0.58] };
const BLOBS: Record<"bob" | "short", Blob[]> = {
  bob: [
    CROWN,
    { position: [0, 0.32, -0.22], scale: [0.64, 0.88, 0.42] },
    // Side locks and a parted fringe
    {
      position: [-0.54, 0.4, 0],
      rotation: [0, 0, -0.06],
      scale: [0.13, 0.6, 0.24],
    },
    {
      position: [0.54, 0.4, 0],
      rotation: [0, 0, 0.06],
      scale: [0.13, 0.6, 0.24],
    },
    {
      position: [0.2, 0.98, 0.33],
      rotation: [0.3, 0.3, -0.45],
      scale: [0.4, 0.14, 0.2],
    },
    {
      position: [-0.3, 0.95, 0.3],
      rotation: [0.3, -0.3, 0.7],
      scale: [0.3, 0.13, 0.2],
    },
  ],
  // A quiff
  short: [
    CROWN,
    ...[-0.3, -0.1, 0.12, 0.32].map((x, index): Blob => ({
      position: [x, 1.1 + (index % 2) * 0.05, 0.26],
      rotation: [-0.5, 0, -0.35],
      scale: [0.2, 0.19, 0.26],
    })),
  ],
};

type HairProps = { style: Look["hairStyle"]; color: string };

export function Hair({ style, color }: HairProps) {
  const curls = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = curls.current;
    if (!mesh) return;
    const dummy = new Object3D();
    CURLS.forEach(({ position, size }, index) => {
      dummy.position.set(...position);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [style]);

  if (style === "curls")
    return (
      <instancedMesh ref={curls} args={[undefined, undefined, CURLS.length]}>
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </instancedMesh>
    );

  return BLOBS[style].map(({ position, rotation, scale }, index) => (
    <mesh key={index} position={position} rotation={rotation} scale={scale}>
      <sphereGeometry args={[1, 28, 20]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  ));
}
