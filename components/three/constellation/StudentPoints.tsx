"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, Vector2, type ShaderMaterial } from "three";

import { COLORS, seeded } from "../hero/config";
import { PX_PER_UNIT } from "./config";

const VERTEX = /* glsl */ `
  uniform float uTime, uDpr;
  uniform vec2 uSize;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    float t = fract(aSeed * 7.0 + uTime * (0.012 + aSeed * 0.014));
    vec3 p = vec3(position.xy * uSize, position.z) * (1.0 - t * 0.85);
    p.y += sin(uTime * 0.4 + aSeed * 40.0) * 0.06;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (4.0 + aSeed * 4.0) * uDpr;
    vAlpha = smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.75, t);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uAqua;
  varying float vAlpha;
  void main() {
    float a = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * vAlpha * 0.8;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uAqua, a);
    #include <colorspace_fragment>
  }
`;

const UNIFORMS = {
  uTime: { value: 0 },
  uDpr: { value: 1 },
  uSize: { value: new Vector2(1, 1) },
  uAqua: { value: new Color(COLORS.aqua) },
};

/** Small points drifting to the star. The movement is all in the shader. */
export function StudentPoints({ count }: { count: number }) {
  const ref = useRef<ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = ((i + seeded(i)) / count) * Math.PI * 2;
      const radius = 0.3 + seeded(i + 1000) * 0.18;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = (seeded(i + 2000) - 0.5) * 1.2;
      seeds[i] = seeded(i + 3000);
    }
    return { positions, seeds };
  }, [count]);

  useFrame(({ clock, size, viewport }) => {
    if (!ref.current) return;
    const { uTime, uDpr, uSize } = ref.current.uniforms;
    uTime.value = clock.elapsedTime;
    uDpr.value = viewport.dpr;
    uSize.value.set(size.width / PX_PER_UNIT, size.height / PX_PER_UNIT);
  });

  return (
    <points key={count} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={ref}
        uniforms={UNIFORMS}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
