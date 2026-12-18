"use client";

import { useState } from "react";

import type { DeviceTier } from "@/hooks/useDeviceTier";

import { AscentScene } from "./hero/AscentScene";
import { getQuality, MAX_DECLINE } from "./hero/config";
import { SceneCanvas } from "./SceneCanvas";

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
    <SceneCanvas
      maxDpr={quality.maxDpr}
      running={running}
      onDecline={() =>
        setDecline((current) => Math.min(current + 1, MAX_DECLINE))
      }
      onLost={onLost}
    >
      <AscentScene
        quality={quality}
        symbols={symbols}
        climb={climb}
        onReady={onReady}
      />
    </SceneCanvas>
  );
}
