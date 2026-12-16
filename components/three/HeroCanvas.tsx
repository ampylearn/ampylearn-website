"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";

import { setConsoleFunction, WebGLRenderer } from "three";

import type { DeviceTier } from "@/hooks/useDeviceTier";

import { AscentScene } from "./hero/AscentScene";
import { FOV, getQuality, MAX_DECLINE } from "./hero/config";

// react-three-fiber still uses THREE.Clock, which three.js warns about.
setConsoleFunction((type, message, ...rest) => {
  if (!message.startsWith("THREE.Clock")) console[type](message, ...rest);
});

type HeroCanvasProps = {
  tier: Exclude<DeviceTier, "low">;
  symbols: 2 | 4;
  climb: boolean;
  /** False stops rendering completely. */
  running: boolean;
  /** The scene is drawn. */
  onReady: () => void;
  /** No WebGL, or it stopped working. */
  onLost: () => void;
};

/** Load it with next/dynamic and ssr: false, and only on capable devices. */
export default function HeroCanvas({
  tier,
  symbols,
  climb,
  running,
  onReady,
  onLost,
}: HeroCanvasProps) {
  const [decline, setDecline] = useState(0);
  const quality = getQuality(tier, decline);

  return (
    <Canvas
      flat // no tone mapping: brand colours stay exact
      dpr={[1, quality.maxDpr]}
      frameloop={running ? "always" : "demand"}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 0, 9] }}
      gl={async (defaults) => {
        try {
          return new WebGLRenderer({
            ...defaults,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            // Without a real GPU it would crawl: the still image is better.
            failIfMajorPerformanceCaveat: true,
          });
        } catch {
          onLost();
          return new Promise<never>(() => {}); // unmounted by onLost
        }
      }}
      onCreated={(state) => {
        state.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
    >
      {/* Mounted only while running, or the pause would read as 0 fps. */}
      {running && (
        <PerformanceMonitor
          bounds={() => [45, 120]}
          flipflops={MAX_DECLINE}
          onDecline={() =>
            setDecline((current) => Math.min(current + 1, MAX_DECLINE))
          }
        />
      )}
      <AscentScene
        quality={quality}
        symbols={symbols}
        climb={climb}
        onReady={onReady}
      />
    </Canvas>
  );
}
