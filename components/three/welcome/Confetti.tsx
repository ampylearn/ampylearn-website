"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { Color, Object3D, type InstancedMesh } from "three";

import { seeded } from "../hero/config";
import { MENTOR_X, STAR, type Signals } from "./config";

const COUNT = 34;
const SECONDS = 2;
const COLORS = ["#f3b02f", "#08d4d4", "#ffffff", "#5fb0ff"];
const dummy = new Object3D();

/** Little stars that burst out when the mentor is tapped. */
export function Confetti({ signals }: { signals: RefObject<Signals> }) {
  const stars = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = stars.current;
    if (!mesh) return;
    for (let i = 0; i < COUNT; i++)
      mesh.setColorAt(i, new Color(COLORS[i % COLORS.length]));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    const mesh = stars.current;
    if (!mesh) return;
    const t = clock.elapsedTime - signals.current.cheerAt - 0.1;
    mesh.visible = t > 0 && t < SECONDS;
    if (!mesh.visible) return;
    const fade = Math.min(1, (SECONDS - t) * 2.5, t * 4);
    for (let i = 0; i < COUNT; i++) {
      const angle = seeded(i) * Math.PI * 2;
      const speed = 0.7 + seeded(i + 50) * 1.3;
      dummy.position.set(
        MENTOR_X + Math.cos(angle) * speed * t * 1.1,
        3.2 + (1.4 + seeded(i + 90) * 1.8) * t - 2.1 * t * t,
        0.5 + Math.sin(angle) * speed * t * 0.5,
      );
      dummy.rotation.set(t * 4 * speed, t * 5, t * 3 + angle);
      dummy.scale.setScalar((0.7 + seeded(i + 20) * 0.7) * fade);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={stars}
      args={[undefined, undefined, COUNT]}
      frustumCulled={false}
    >
      <extrudeGeometry args={[STAR, { depth: 0.02, bevelEnabled: false }]} />
      <meshStandardMaterial roughness={0.4} />
    </instancedMesh>
  );
}
