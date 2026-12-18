"use client";

import { useState } from "react";

import type { Breakpoint } from "@/hooks/useBreakpoint";
import type { DeviceTier } from "@/hooks/useDeviceTier";

import { getQuality } from "./constellation/config";
import { ConstellationScene } from "./constellation/ConstellationScene";
import { SceneCanvas } from "./SceneCanvas";

type TeamHeroCanvasProps = {
  names: string[];
  tier: Exclude<DeviceTier, "low">;
  breakpoint: Breakpoint;
  /** False stops rendering completely. */
  running: boolean;
  /** The scene is drawn. */
  onReady: () => void;
  /** No WebGL, or it stopped working. */
  onLost: () => void;
};

/** Load it with next/dynamic and ssr: false, and only on capable devices. */
export default function TeamHeroCanvas({
  names,
  tier,
  breakpoint,
  running,
  onReady,
  onLost,
}: TeamHeroCanvasProps) {
  const [decline, setDecline] = useState(0);
  const { points, maxDpr } = getQuality(tier, breakpoint, decline);

  return (
    <SceneCanvas
      maxDpr={maxDpr}
      running={running}
      onDecline={() => setDecline((current) => current + 1)}
      onLost={onLost}
    >
      <ConstellationScene
        names={names}
        breakpoint={breakpoint}
        points={points}
        onReady={onReady}
      />
    </SceneCanvas>
  );
}
