import type { Breakpoint } from "@/hooks/useBreakpoint";
import type { DeviceTier } from "@/hooks/useDeviceTier";

/**
 * Where everything sits, shared by the 3D scene and its still version so that
 * one fades into the other without a jump. The star is always in the centre.
 */
export type NodeLayout = {
  /** Percent of the visual's width and height. */
  x: number;
  y: number;
  /** Towards the viewer, in world units. 3D only. */
  z: number;
  /** The name sits above (-1) or below (1) its node. */
  side: -1 | 1;
};

export type LayoutName = "mobile" | "tablet" | "laptop";

/** In the order of team.hero.institutions. */
export const LAYOUTS: Record<LayoutName, NodeLayout[]> = {
  mobile: [
    { x: 22, y: 43, z: 0.2, side: 1 },
    { x: 50, y: 25, z: -0.3, side: -1 },
    { x: 78, y: 43, z: 0.1, side: 1 },
    { x: 50, y: 76, z: 0.3, side: 1 },
  ],
  tablet: [
    { x: 22, y: 46, z: 0.3, side: 1 },
    { x: 50, y: 24, z: -0.4, side: -1 },
    { x: 78, y: 46, z: 0.1, side: 1 },
    { x: 50, y: 77, z: 0.4, side: 1 },
  ],
  laptop: [
    { x: 23, y: 37, z: 0.6, side: -1 },
    { x: 57, y: 19, z: -0.8, side: -1 },
    { x: 73, y: 62, z: 0.3, side: 1 },
    { x: 34, y: 81, z: -0.4, side: 1 },
  ],
};

export const layoutFor = (breakpoint: Breakpoint): LayoutName =>
  breakpoint === "desktop" ? "laptop" : breakpoint;

/** Faint lines between neighbouring nodes. */
export const NEIGHBOURS = [
  [0, 1],
  [2, 3],
] as const;

/** From a node's centre to the edge of its name, in px. */
export const PILL_GAP = 16;
/** Names stay this far inside the visual, in px. */
export const EDGE = 8;

/** World units are hundreds of px, so a scale of 1 is a star about 140px tall. */
export const PX_PER_UNIT = 100;
export const STAR_SCALE: Record<Breakpoint, number> = {
  mobile: 0.5,
  tablet: 0.62,
  laptop: 0.72,
  desktop: 1,
};

const POINTS: Record<Breakpoint, number> = {
  mobile: 25,
  tablet: 40,
  laptop: 60,
  desktop: 60,
};

/** Settings after `decline` drops in quality: the points go first, then DPR. */
export function getQuality(
  tier: Exclude<DeviceTier, "low">,
  breakpoint: Breakpoint,
  decline: number,
) {
  return {
    points: decline >= 1 ? 0 : POINTS[breakpoint],
    maxDpr: decline >= 2 ? 1 : tier === "high" ? 1.75 : 1.5,
  };
}
