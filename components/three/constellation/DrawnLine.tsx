"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type ComponentRef } from "react";
import { Color, MathUtils, type Vector3 } from "three";

import { COLORS } from "../hero/config";

const DRAW_SECONDS = 0.9;
const GRADIENT = [new Color(COLORS.royal), new Color(COLORS.cyan)];

type DrawnLineProps = {
  from: Vector3;
  to: Vector3;
  width: number;
  opacity: number;
  /** Seconds after `shown`. */
  delay: number;
  shown: boolean;
  bright?: boolean;
};

/** A royal-to-cyan line that draws itself once the scene shows. */
export function DrawnLine({
  from,
  to,
  width,
  opacity,
  delay,
  shown,
  bright = false,
}: DrawnLineProps) {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const age = useRef(-delay);
  const length = from.distanceTo(to);

  useFrame((_, delta) => {
    if (!line.current) return;
    const step = Math.min(delta, 0.1);
    if (shown) age.current += step;
    const t = MathUtils.clamp(age.current / DRAW_SECONDS, 0, 1);
    const ease = 1 - Math.pow(0.88, step * 60);
    const { material } = line.current;
    // One dash and one gap, each as long as the line: slide the dash in.
    material.dashOffset = length * Math.pow(1 - t, 3);
    material.opacity = MathUtils.lerp(
      material.opacity,
      bright ? 1 : opacity,
      ease,
    );
    material.linewidth = MathUtils.lerp(
      material.linewidth,
      bright ? width * 1.8 : width,
      ease,
    );
  });

  return (
    <Line
      ref={line}
      points={[from, to]}
      vertexColors={GRADIENT}
      lineWidth={width}
      transparent
      opacity={opacity}
      depthWrite={false}
      dashed
      dashSize={length}
      gapSize={length}
      dashOffset={length}
    />
  );
}
