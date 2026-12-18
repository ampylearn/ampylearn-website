"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** The same light for every scene, so the gold star always looks the same. */
export function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      {/* Studio lights for the glass to reflect. Nothing is downloaded. */}
      <Environment resolution={128} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={["#f2f8ff"]} />
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 5, 2]}
          rotation-x={Math.PI / 2}
          scale={[8, 4, 1]}
        />
        <Lightformer intensity={2} position={[-5, 1, 3]} scale={[2, 6, 1]} />
        <Lightformer
          intensity={1.5}
          color="#8fe9f0"
          position={[5, 0, 2]}
          scale={[2, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          position={[0, 1, 8]}
          scale={3}
        />
      </Environment>
    </>
  );
}
