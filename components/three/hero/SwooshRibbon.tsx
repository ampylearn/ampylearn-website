"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Vector3,
  type ShaderMaterial,
} from "three";

import { COLORS, STAR_POSITION } from "./config";

const DRAW_SECONDS = 1.6;

const [starX, starY, starZ] = STAR_POSITION;
const CURVE = new CatmullRomCurve3([
  new Vector3(-2.35, -1.95, 0.7),
  new Vector3(-0.9, -2.1, 1.2),
  new Vector3(0.9, -1.65, 1.4),
  new Vector3(2.25, -0.5, 1),
  new Vector3(2.55, 0.85, 0),
  new Vector3(starX + 0.3, starY - 0.3, starZ),
]);

const UNIFORMS = {
  uDraw: { value: 0 },
  uNavy: { value: new Color(COLORS.royal) },
  uCyan: { value: new Color(COLORS.cyan) },
  uAqua: { value: new Color(COLORS.aqua) },
};

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalMatrix * normal;
    // Tapers at both ends, like the logo's swoosh.
    float taper = smoothstep(0.0, 0.35, uv.x) * (1.0 - 0.55 * smoothstep(0.7, 1.0, uv.x));
    vec3 p = position - normal * 0.05 * (1.0 - taper);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uDraw;
  uniform vec3 uNavy, uCyan, uAqua;
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    if (vUv.x > uDraw) discard;
    vec3 color = mix(uNavy, uCyan, smoothstep(0.0, 0.55, vUv.x));
    color = mix(color, uAqua, smoothstep(0.55, 1.0, vUv.x));
    float light = 0.5 + 0.5 * normalize(vNormalView).y;
    color = mix(color * 0.82, color + 0.12, light);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Sweeps from below the first step, around the staircase, to the star. */
export function SwooshRibbon() {
  const ref = useRef<ShaderMaterial>(null);

  useFrame((_, delta) => {
    const material = ref.current;
    if (!material || material.userData.done) return;
    const time = (material.userData.time ?? 0) + Math.min(delta, 0.05);
    const t = Math.min(time / DRAW_SECONDS, 1);
    material.userData.time = time;
    material.userData.done = t === 1;
    material.uniforms.uDraw.value = 1 - Math.pow(1 - t, 3);
  });

  return (
    <mesh>
      <tubeGeometry args={[CURVE, 120, 0.05, 10]} />
      <shaderMaterial
        ref={ref}
        uniforms={UNIFORMS}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        side={DoubleSide}
      />
    </mesh>
  );
}
