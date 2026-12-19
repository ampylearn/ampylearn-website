"use client";

import { useState } from "react";

import type { DeviceTier } from "@/hooks/useDeviceTier";

import { SceneCanvas } from "./SceneCanvas";
import { WelcomeScene3D } from "./welcome/WelcomeScene3D";

type WelcomeCanvasProps = {
  tier: Exclude<DeviceTier, "low">;
  open: boolean;
  eager: boolean;
  cheers: number;
  /** False stops rendering completely. */
  running: boolean;
  /** The scene is drawn. */
  onReady: () => void;
  /** No WebGL, or it stopped working. */
  onLost: () => void;
};

/** Load it with next/dynamic and ssr: false, and only on capable devices. */
export default function WelcomeCanvas({
  tier,
  running,
  onLost,
  ...scene
}: WelcomeCanvasProps) {
  const [declined, setDeclined] = useState(false);
  return (
    <SceneCanvas
      maxDpr={declined ? 1 : tier === "high" ? 1.75 : 1.5}
      running={running}
      onDecline={() => setDeclined(true)}
      onLost={onLost}
    >
      <WelcomeScene3D {...scene} />
    </SceneCanvas>
  );
}
