"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, type PerspectiveCamera } from "three";

import { FOV } from "../hero/config";
import { getGlowTexture } from "../hero/GoldStar";
import { StudioLights } from "../StudioLights";
import { useCompiledScene } from "../useCompiledScene";
import { Character } from "./Character";
import {
  DOOR_X,
  FRAME,
  FRAME_CENTRE,
  MENTOR,
  MENTOR_SCALE,
  MENTOR_X,
  type Signals,
} from "./config";
import { Confetti } from "./Confetti";
import { Doorway } from "./Doorway";

const { clamp, degToRad } = MathUtils;
const HALF_FOV = Math.tan(degToRad(FOV / 2));
/** The gaze goes back to the visitor this long after the pointer stops. */
const FORGET_MS = 4000;
/** The mentor's face, as a fraction of the canvas. */
const FACE = { x: 0.29, y: 0.32 };

type WelcomeScene3DProps = {
  /** Opens the door. */
  open: boolean;
  eager: boolean;
  /** Goes up by one with every tap on the mentor. */
  cheers: number;
  onReady: () => void;
};

/** A mentor outside an open door, with two of the team inside. */
export function WelcomeScene3D({
  open,
  eager,
  cheers,
  onReady,
}: WelcomeScene3DProps) {
  const compiled = useCompiledScene(onReady);
  const gl = useThree((state) => state.gl);
  const clock = useThree((state) => state.clock);
  const signals = useRef<Signals>({
    look: { x: 0, y: 0, active: false },
    eager: false,
    cheerAt: -Infinity,
  });

  useEffect(() => {
    signals.current.eager = eager;
  }, [eager]);

  const seenCheers = useRef(cheers);
  useEffect(() => {
    if (cheers === seenCheers.current) return;
    seenCheers.current = cheers;
    signals.current.cheerAt = clock.elapsedTime;
  }, [cheers, clock]);

  useEffect(() => {
    let timer = 0;
    const onPointer = (event: PointerEvent) => {
      const box = gl.domElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const { look } = signals.current;
      const reach = Math.max(260, box.width * 0.7);
      const faceX = box.left + box.width * FACE.x;
      const faceY = box.top + box.height * FACE.y;
      look.x = clamp((event.clientX - faceX) / reach, -1, 1);
      look.y = clamp((event.clientY - faceY) / reach, -1, 1);
      look.active = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        look.active = false;
      }, FORGET_MS);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [gl]);

  useFrame((state) => {
    const camera = state.camera as PerspectiveCamera;
    const aspect = state.size.width / state.size.height;
    const distance =
      Math.max(FRAME.height, FRAME.width / aspect) / (2 * HALF_FOV);
    camera.position.set(FRAME_CENTRE.x, FRAME_CENTRE.y + 0.75, distance);
    camera.lookAt(FRAME_CENTRE.x, FRAME_CENTRE.y, 0);
  });

  return (
    <>
      <StudioLights />
      {/* From behind: lifts the figures off the dark panel */}
      <directionalLight
        position={[-5, 4, -4]}
        intensity={2.4}
        color="#7fe9ff"
      />

      <group visible={compiled}>
        {/* Stage */}
        <mesh position={[0.1, -0.09, -0.3]} scale-z={0.44}>
          <cylinderGeometry args={[3, 3, 0.16, 72]} />
          <meshStandardMaterial color="#053a94" roughness={0.6} />
        </mesh>
        <mesh
          position={[0.1, -0.02, -0.3]}
          rotation-x={Math.PI / 2}
          scale-y={0.44}
        >
          <torusGeometry args={[3, 0.028, 10, 96]} />
          <meshBasicMaterial color="#08d4d4" />
        </mesh>
        <FloorGlow
          x={MENTOR_X}
          z={0}
          size={[1.9, 1.1]}
          color="#00103f"
          opacity={0.6}
        />
        <FloorGlow
          x={DOOR_X}
          z={0.35}
          size={[3.4, 1.9]}
          color="#ffd27a"
          opacity={open ? 0.85 : 0.2}
        />

        <group position-x={MENTOR_X} scale={MENTOR_SCALE}>
          <Character look={MENTOR} signals={signals} waves={-1} beckons />
        </group>
        <Doorway signals={signals} open={open && compiled} />
        <Confetti signals={signals} />
      </group>
    </>
  );
}

type FloorGlowProps = {
  x: number;
  z: number;
  size: [number, number];
  color: string;
  opacity: number;
};

/** A soft patch on the floor: a shadow, or light. */
function FloorGlow({ x, z, size, color, opacity }: FloorGlowProps) {
  return (
    <mesh position={[x, 0.004, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={getGlowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}
