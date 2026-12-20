"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { setConsoleFunction, WebGLRenderer } from "three";

import { FOV, MAX_DECLINE } from "./hero/config";

// react-three-fiber still uses THREE.Clock, which three.js warns about.
setConsoleFunction((type, message, ...rest) => {
  if (!message.startsWith("THREE.Clock")) console[type](message, ...rest);
});

type SceneCanvasProps = {
  maxDpr: number;
  /** Lights with `castShadow` throw soft shadows. */
  shadows?: boolean;
  /** False stops rendering completely. */
  running: boolean;
  /** The frame rate is too low: lower the quality one step. */
  onDecline: () => void;
  /** No WebGL, or it stopped working. */
  onLost: () => void;
  children: React.ReactNode;
};

/** The setup every 3D scene on the site shares. */
export function SceneCanvas({
  maxDpr,
  shadows = false,
  running,
  onDecline,
  onLost,
  children,
}: SceneCanvasProps) {
  // react-three-fiber gives up the context itself when the canvas goes: that is
  // not a failure.
  const leaving = useRef(false);
  useEffect(() => {
    leaving.current = false;
    return () => {
      leaving.current = true;
    };
  }, []);

  return (
    <Canvas
      shadows={shadows && "percentage"}
      flat // no tone mapping: brand colours stay exact
      dpr={[1, maxDpr]}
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
        state.gl.domElement.addEventListener("webglcontextlost", () => {
          if (!leaving.current) onLost();
        });
      }}
    >
      {/* Mounted only while running, or the pause would read as 0 fps. */}
      {running && (
        <PerformanceMonitor
          bounds={() => [45, 120]}
          flipflops={MAX_DECLINE}
          onDecline={onDecline}
        />
      )}
      {children}
    </Canvas>
  );
}
