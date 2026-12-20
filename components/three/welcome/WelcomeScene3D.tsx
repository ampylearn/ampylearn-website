"use client";

import { useFrame } from "@react-three/fiber";
import { MathUtils, type PerspectiveCamera } from "three";

import { FOV } from "../hero/config";
import { useCompiledScene } from "../useCompiledScene";
import { FRAME } from "./config";
import { Mentor } from "./Mentor";

const HALF_FOV = Math.tan(MathUtils.degToRad(FOV / 2));

type WelcomeScene3DProps = {
  /** He points down at the button. */
  pointing: boolean;
  onReady: () => void;
};

/** The mentor, from the thighs up, lit like a portrait. */
export function WelcomeScene3D({ pointing, onReady }: WelcomeScene3DProps) {
  const compiled = useCompiledScene(onReady);

  useFrame((state) => {
    const camera = state.camera as PerspectiveCamera;
    const aspect = state.size.width / state.size.height;
    const distance = FRAME.size / Math.min(1, aspect) / (2 * HALF_FOV);
    camera.position.set(0, FRAME.centre + 0.12, distance);
    camera.lookAt(0, FRAME.centre, 0);
  });

  return (
    <>
      <ambientLight intensity={1.15} color="#e8efff" />
      <directionalLight
        position={[-2.2, 5, 5]}
        intensity={2.5}
        color="#fff4e8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={5}
        shadow-bias={-0.0006}
        shadow-normalBias={0.045}
        shadow-camera-left={-1.4}
        shadow-camera-right={1.4}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-1}
        shadow-camera-near={2}
        shadow-camera-far={12}
      />
      <directionalLight position={[4, 2, 3]} intensity={0.55} color="#bfe4ff" />
      {/* From behind: lifts him off the dark panel */}
      <directionalLight position={[4, 4, -4]} intensity={2.2} color="#7fe9ff" />
      <directionalLight
        position={[-4, 3, -4]}
        intensity={1.4}
        color="#7fe9ff"
      />
      <group visible={compiled}>
        <Mentor pointing={pointing} />
      </group>
    </>
  );
}
