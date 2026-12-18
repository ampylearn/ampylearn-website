"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import {
  CanvasTexture,
  Shape,
  type ExtrudeGeometryOptions,
  type Group,
  type Sprite,
} from "three";

import { COLORS, STAR_POSITION } from "./config";
import { useTapTime } from "./useTapTime";

/** After a tap the star spins once, when the ripple on the stairs arrives. */
const SPIN = { delay: 0.5, duration: 1.1 };

const SHAPE = createStarShape();
const EXTRUDE: ExtrudeGeometryOptions = {
  depth: 0.05,
  bevelEnabled: true,
  bevelThickness: 0.05,
  bevelSize: 0.05,
  bevelSegments: 3,
};

/** Long points up, down and sideways, short ones between: the logo's star. */
function createStarShape() {
  const shape = new Shape();
  for (let i = 0; i < 16; i++) {
    const radius = i % 2 === 1 ? 0.13 : i % 4 === 0 ? 0.66 : 0.34;
    const angle = (i / 16) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

let glowTexture: CanvasTexture | undefined;

/** A soft white disc, to tint. */
export function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return (glowTexture = new CanvasTexture(canvas));
}

/**
 * The soft glow is a sprite, not a bloom pass: bloom adds light, and nothing
 * shows brighter than the white page behind it.
 */
export function GoldStar({ position = STAR_POSITION }) {
  const group = useRef<Group>(null);
  const glow = useRef<Sprite>(null);
  const tapTime = useTapTime();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const twinkle = 0.5 + 0.5 * Math.sin(t * 2.1);
    const spin = Math.min(
      1,
      Math.max(0, (t - tapTime.current - SPIN.delay) / SPIN.duration),
    );
    if (group.current) {
      const turned = (1 - Math.pow(1 - spin, 3)) * Math.PI * 2;
      group.current.rotation.y = Math.sin(t * 0.6) * 0.6 + turned;
      group.current.rotation.z = Math.sin(t * 0.35) * 0.2;
      group.current.scale.setScalar(1 + twinkle * 0.08);
    }
    if (glow.current) glow.current.material.opacity = 0.4 + twinkle * 0.2;
  });

  return (
    <group position={position}>
      <sprite ref={glow} scale={2.1} position-z={-0.3}>
        <spriteMaterial
          map={getGlowTexture()}
          color={COLORS.gold}
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </sprite>
      <group ref={group}>
        <mesh position-z={-0.05}>
          <extrudeGeometry args={[SHAPE, EXTRUDE]} />
          {/* Faces, then edges. */}
          <meshStandardMaterial
            attach="material-0"
            color={COLORS.gold}
            emissive={COLORS.gold}
            emissiveIntensity={0.4}
            roughness={0.3}
          />
          <meshStandardMaterial
            attach="material-1"
            color={COLORS.goldDeep}
            emissive={COLORS.goldDeep}
            emissiveIntensity={0.4}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
