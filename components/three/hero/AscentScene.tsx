"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import {
  MathUtils,
  WebGLRenderTarget,
  type Group,
  type PerspectiveCamera,
} from "three";

import { useAppStore } from "@/lib/store";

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

/** By this frame <Environment> is in place, which the shaders depend on. */
const COMPILE_AT_FRAME = 3;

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
  const frame = useRef(0);
  const [compiled, setCompiled] = useState(false);

  // Shaders compile in the background, with the scene hidden: drawing it right
  // away would freeze the page while they do.
  useFrame(({ gl, scene: root, camera }) => {
    if (++frame.current !== COMPILE_AT_FRAME) return;
    // Drawing into a texture (the view behind the glass) needs its own set.
    const texture = new WebGLRenderTarget(1, 1);
    gl.setRenderTarget(texture);
    const behind = gl.compileAsync(root, camera);
    gl.setRenderTarget(null);
    const front = gl.compileAsync(root, camera);
    Promise.allSettled([behind, front]).then(() => {
      texture.dispose();
      setCompiled(true);
    });
  });

  useEffect(() => {
    if (compiled) onReady();
  }, [compiled, onReady]);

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
