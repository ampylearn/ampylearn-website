"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type ShaderMaterial } from "three";

import { COLORS, seeded } from "./config";

const VERTEX = /* glsl */ `
  uniform float uTime, uScale;
  attribute float aSeed;
  varying float vAlpha, vMix;
  void main() {
    vec3 p = position;
    float y = fract(p.y + uTime * (0.012 + aSeed * 0.018));
    p.y = (y - 0.5) * 6.4;
    p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.15;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = (0.025 + aSeed * 0.045) * uScale / -view.z;
    vAlpha = smoothstep(0.0, 0.2, y) * smoothstep(1.0, 0.7, y);
    vMix = fract(aSeed * 7.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uCyan, uAqua;
  varying float vAlpha, vMix;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha * 0.6;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(uCyan, uAqua, vMix), a);
    #include <colorspace_fragment>
  }
`;

const UNIFORMS = {
  uTime: { value: 0 },
  uScale: { value: 1 },
  uCyan: { value: new Color(COLORS.cyan) },
  uAqua: { value: new Color(COLORS.aqua) },
};

/** Cyan dust drifting upwards. The movement is all in the shader. */
export function Particles({ count }: { count: number }) {
  const ref = useRef<ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seeded(i) - 0.5) * 8;
      positions[i * 3 + 1] = seeded(i + 1000);
      positions[i * 3 + 2] = (seeded(i + 2000) - 0.5) * 4 - 0.5;
      seeds[i] = seeded(i + 3000);
    }
    return { positions, seeds };
  }, [count]);

  useFrame(({ clock, size, viewport }) => {
    if (!ref.current) return;
    ref.current.uniforms.uTime.value = clock.elapsedTime;
    ref.current.uniforms.uScale.value = size.height * viewport.dpr * 1.6;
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
