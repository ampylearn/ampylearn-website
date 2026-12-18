"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import {
  MathUtils,
  Vector3,
  type Camera,
  type Group,
  type Object3D,
  type Sprite,
} from "three";

import { InstitutionPill } from "@/components/sections/team/InstitutionPill";

import { COLORS } from "../hero/config";
import { getGlowTexture } from "../hero/GoldStar";
import { EDGE, PILL_GAP } from "./config";

const RADIUS = 0.09;
const HALO = 0.75;
/** How long a tapped name stays lit. */
const TAP_MS = 2000;

const projected = new Vector3();

type InstitutionNodeProps = {
  index: number;
  name: string;
  position: Vector3;
  side: -1 | 1;
  active: boolean;
  onActive: (active: boolean) => void;
};

/** A glowing point with the institution's name. */
export function InstitutionNode({
  index,
  name,
  position,
  side,
  active,
  onActive,
}: InstitutionNodeProps) {
  const body = useRef<Group>(null);
  const halo = useRef<Sprite>(null);
  const pillSize = useRef({ width: 0, height: 0 });
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  useFrame(({ clock }, delta) => {
    const ease = 1 - Math.pow(0.88, Math.min(delta, 0.1) * 60);
    if (body.current)
      body.current.scale.setScalar(
        MathUtils.lerp(body.current.scale.x, active ? 1.45 : 1, ease),
      );
    if (halo.current) {
      const pulse = Math.sin(clock.elapsedTime * 1.3 + index * 1.7) * 0.08;
      halo.current.material.opacity = MathUtils.lerp(
        halo.current.material.opacity,
        active ? 1 : 0.6 + pulse,
        ease,
      );
    }
  });

  // Fonts and breakpoints change the name's size.
  const measure = useCallback((pill: HTMLSpanElement | null) => {
    if (!pill) return;
    const observer = new ResizeObserver(() => {
      pillSize.current = { width: pill.offsetWidth, height: pill.offsetHeight };
    });
    observer.observe(pill);
    return () => observer.disconnect();
  }, []);

  /** The name's centre in px: beside its node, and never past the edges. */
  const placePill = (
    node: Object3D,
    camera: Camera,
    size: { width: number; height: number },
  ) => {
    const { width, height } = pillSize.current;
    const clamp = (value: number, length: number, max: number) =>
      MathUtils.clamp(value, length / 2 + EDGE, max - length / 2 - EDGE);
    projected.setFromMatrixPosition(node.matrixWorld).project(camera);
    const x = (projected.x * 0.5 + 0.5) * size.width;
    const y = (-projected.y * 0.5 + 0.5) * size.height;
    return [
      clamp(x, width, size.width),
      clamp(y + side * (height / 2 + PILL_GAP), height, size.height),
    ];
  };

  return (
    <group position={position}>
      <group ref={body}>
        <sprite ref={halo} scale={HALO}>
          <spriteMaterial
            map={getGlowTexture()}
            color={COLORS.cyan}
            transparent
            opacity={0.6}
            depthWrite={false}
          />
        </sprite>
        <mesh>
          <sphereGeometry args={[RADIUS, 32, 16]} />
          <meshStandardMaterial
            color={COLORS.royal}
            emissive={COLORS.royal}
            emissiveIntensity={0.05}
            roughness={0.35}
          />
        </mesh>
      </group>
      <Html center calculatePosition={placePill} zIndexRange={[4, 1]}>
        <InstitutionPill
          ref={measure}
          index={index}
          name={name}
          active={active}
          className="pointer-events-auto"
          onPointerEnter={({ pointerType }) => {
            if (pointerType === "mouse") onActive(true);
          }}
          onPointerLeave={({ pointerType }) => {
            if (pointerType === "mouse") onActive(false);
          }}
          onPointerUp={({ pointerType }) => {
            if (pointerType === "mouse") return;
            clearTimeout(tapTimer.current);
            onActive(true);
            tapTimer.current = setTimeout(() => onActive(false), TAP_MS);
          }}
        />
      </Html>
    </group>
  );
}
