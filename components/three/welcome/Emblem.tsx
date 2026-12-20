"use client";

import { useTexture } from "@react-three/drei";
import { PlaneGeometry, SRGBColorSpace } from "three";

import { logoSources } from "@/components/brand/Logo";

import { front } from "./body";

const SIZE = 0.14;
/** On the chest, to the right as you look at it: beside the braces. */
const CENTRE = { x: 0.238, y: 2.27 };
/** Clear of the cloth, so they never flicker. */
const LIFT = 0.006;

/** A flat sheet, bent around the chest without stretching the logo sideways. */
const BADGE = new PlaneGeometry(SIZE, SIZE, 24, 24);
const points = BADGE.attributes.position;
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i) + CENTRE.x;
  const y = points.getY(i) + CENTRE.y;
  points.setXYZ(i, x, y, front(x, y, LIFT));
}
BADGE.computeVertexNormals();

/** The AmpyLearn emblem, printed on the shirt. The client's file, unchanged. */
export function Emblem() {
  const map = useTexture(logoSources.emblem.src, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
  });

  return (
    <mesh geometry={BADGE}>
      {/* Unlit: the brand colours stay exact. */}
      <meshBasicMaterial map={map} transparent />
    </mesh>
  );
}
