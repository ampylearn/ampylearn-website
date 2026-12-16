import type { DeviceTier } from "@/hooks/useDeviceTier";

/** The scene is framed to always show this box (world units), 11:10 like hero-fallback.webp. */
export const FRAME = { width: 6.5, height: 5.9 };
export const FOV = 35;

export const STEP_COUNT = 6;
export const STEP_SIZE: [number, number, number] = [1.2, 0.3, 1.15];

/** Centre of a step. The staircase climbs to the right and away. */
export function stepPosition(index: number): [number, number, number] {
  const t = index - (STEP_COUNT - 1) / 2;
  return [t * 0.62, t * 0.5 - 0.3, t * -0.34];
}

export const STAR_POSITION: [number, number, number] = [1.62, 1.95, -0.85];

export const COLORS = {
  navy: "#032778",
  royal: "#0363cb",
  sky: "#0090f0",
  cyan: "#08d4d4",
  aqua: "#0bebd8",
  gold: "#eeab2b",
  goldDeep: "#e08000",
};

export type Quality = {
  /** MeshTransmissionMaterial instead of plain translucent glass. */
  transmission: boolean;
  particles: number;
  maxDpr: number;
};

/** How far <PerformanceMonitor> may step down. */
export const MAX_DECLINE = 3;

/** Settings for a tier, after `decline` drops: particles, DPR, glass. */
export function getQuality(
  tier: Exclude<DeviceTier, "low">,
  decline: number,
): Quality {
  const high = tier === "high";
  return {
    particles: decline >= 1 ? 0 : high ? 600 : 200,
    maxDpr: decline >= 2 ? 1 : high ? 1.75 : 1.5,
    transmission: high && decline < 3,
  };
}

/** Repeatable "random" 0..1, so rendering stays pure. */
export function seeded(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}
