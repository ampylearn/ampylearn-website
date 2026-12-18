"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, type Group, type PerspectiveCamera } from "three";

import { useAppStore } from "@/lib/store";

import { StudioLights } from "../StudioLights";
import { useCompiledScene } from "../useCompiledScene";
import { FOV, FRAME, type Quality } from "./config";
import { GlassStaircase } from "./GlassStaircase";
import { GoldStar } from "./GoldStar";
import { Particles } from "./Particles";
import { PCMBSymbols } from "./PCMBSymbols";
import { SwooshRibbon } from "./SwooshRibbon";
import { useTilt } from "./useTilt";

const MAX_YAW = MathUtils.degToRad(8);
const MAX_PITCH = MathUtils.degToRad(5);
/** A finger can turn the scene this far. */
const MAX_TURN = MathUtils.degToRad(42);
const HALF_FOV = Math.tan(MathUtils.degToRad(FOV / 2));

type AscentSceneProps = {
  quality: Quality;
  symbols: 2 | 4;
  /** Laptop and up: the camera climbs as the hero scrolls away. */
  climb: boolean;
  onReady: () => void;
};

/** The logo's idea in 3D: stairs climbing to a gold star along a swoosh. */
export function AscentScene({
  quality,
  symbols,
  climb,
  onReady,
}: AscentSceneProps) {
  const scene = useRef<Group>(null);
  const turntable = useRef<Group>(null);
  const tilt = useTilt();
  const compiled = useCompiledScene(onReady, true);

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    const progress = climb ? useAppStore.getState().heroProgress : 0;

    // Whole frame visible at any canvas shape.
    const aspect = state.size.width / state.size.height;
    const distance =
      Math.max(FRAME.height, FRAME.width / aspect) / (2 * HALF_FOV);
    camera.position.set(0, 0.1 + progress * 1.5, distance - progress * 1.2);

    if (turntable.current)
      turntable.current.rotation.y = useAppStore.getState().heroTurn * MAX_TURN;

    if (!scene.current) return;
    const t = state.clock.elapsedTime;
    const { x, y, source } = tilt.current;
    const yaw = source === "none" ? Math.sin(t * 0.25) * 0.6 : x;
    const pitch = source === "none" ? Math.sin(t * 0.19) * 0.4 : y;
    // 0.05 per frame at 60fps, the same at any frame rate.
    const ease = 1 - Math.pow(0.95, Math.min(delta, 0.1) * 60);
    const { rotation } = scene.current;
    rotation.y = MathUtils.lerp(rotation.y, yaw * MAX_YAW, ease);
    rotation.x = MathUtils.lerp(rotation.x, pitch * MAX_PITCH, ease);
  });

  return (
    <>
      <StudioLights />

      <group ref={turntable}>
        <group ref={scene} visible={compiled}>
          <group rotation={[0.2, -0.32, 0]}>
            <GlassStaircase transmission={quality.transmission} />
            <GoldStar />
            <SwooshRibbon />
          </group>
          <PCMBSymbols count={symbols} />
          {quality.particles > 0 && <Particles count={quality.particles} />}
        </group>
      </group>
    </>
  );
}
