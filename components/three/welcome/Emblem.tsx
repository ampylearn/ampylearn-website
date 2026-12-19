"use client";

import { useTexture } from "@react-three/drei";
import { PlaneGeometry, SRGBColorSpace } from "three";

import { logoSources } from "@/components/brand/Logo";

import { TORSO, TORSO_DEPTH } from "./config";

const SIZE = 0.36;
/** On the chest, to the right as you look at it: where shirt logos go. */
const CENTRE = { x: 0.155, y: 1.14 };
/** Clear of the cloth, so the two never flicker. */
const LIFT = 0.012;

/** The shirt's radius at a height. */
function radiusAt(y: number) {
  const above = TORSO.findIndex((point) => point.y > y);
  const a = TORSO[above - 1];
  const b = TORSO[above];
  return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
}

/** A flat sheet, bent around the chest without stretching the logo sideways. */
const PRINT = new PlaneGeometry(SIZE, SIZE, 24, 24);
const points = PRINT.attributes.position;
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i) + CENTRE.x;
  const y = points.getY(i) + CENTRE.y;
  const z = Math.sqrt(radiusAt(y) ** 2 - x * x) * TORSO_DEPTH + LIFT;
  points.setXYZ(i, x, y, z);
}
PRINT.computeVertexNormals();

/** The AmpyLearn emblem, printed on a T-shirt. The client's file, unchanged. */
export function Emblem({ stretch }: { stretch: number }) {
  const map = useTexture(logoSources.emblem.src, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
  });
  return (
    // `stretch` undoes a slim shirt's scale, so the logo keeps its shape.
    <group position-x={CENTRE.x * (1 - stretch)} scale-x={stretch}>
      <mesh geometry={PRINT}>
        {/* Unlit: the brand colours stay exact. */}
        <meshBasicMaterial map={map} transparent />
      </mesh>
    </group>
  );
}
