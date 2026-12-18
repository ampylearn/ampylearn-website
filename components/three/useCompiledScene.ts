"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { WebGLRenderTarget } from "three";

/** By this frame <Environment> is in place, which the shaders depend on. */
const COMPILE_AT_FRAME = 3;

/**
 * Compiles the shaders in the background. Keep the scene hidden until this is
 * true: drawing it right away would freeze the page while they compile.
 */
export function useCompiledScene(
  onReady: () => void,
  /** The scene has transmission materials. */
  glass = false,
) {
  const frame = useRef(0);
  const [compiled, setCompiled] = useState(false);

  useFrame(({ gl, scene, camera }) => {
    if (++frame.current !== COMPILE_AT_FRAME) return;
    const jobs = [];
    // Drawing into a texture (the view behind the glass) needs its own set.
    const texture = glass ? new WebGLRenderTarget(1, 1) : null;
    if (texture) {
      gl.setRenderTarget(texture);
      jobs.push(gl.compileAsync(scene, camera));
      gl.setRenderTarget(null);
    }
    jobs.push(gl.compileAsync(scene, camera));
    Promise.allSettled(jobs).then(() => {
      texture?.dispose();
      setCompiled(true);
    });
  });

  useEffect(() => {
    if (compiled) onReady();
  }, [compiled, onReady]);

  return compiled;
}
