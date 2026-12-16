"use client";

import { MeshTransmissionMaterial, useFBO } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Color, type Group, type Texture } from "three";

import { useAppStore } from "@/lib/store";

import { COLORS, STEP_COUNT, STEP_SIZE, stepPosition } from "./config";
import { useTapTime } from "./useTapTime";

const STEPS = Array.from({ length: STEP_COUNT }, (_, index) => ({
  index,
  color: new Color(COLORS.royal).lerp(
    new Color(COLORS.cyan),
    index / (STEP_COUNT - 1),
  ),
}));

// Smoother outlines than drei's <RoundedBox>.
const GEOMETRY = new RoundedBoxGeometry(...STEP_SIZE, 5, 0.09);

const WHITE = new Color("#ffffff");
const BOB = 0.04;
const SPREAD = 0.2;
/** The ripple after a tap: seconds per step, seconds between steps, height. */
const HOP = { duration: 0.55, gap: 0.09, height: 0.3 };

/** Six floating glass steps, royal at the bottom to cyan at the top. */
export function GlassStaircase({ transmission }: { transmission: boolean }) {
  const ref = useRef<Group>(null);
  const tapTime = useTapTime();

  useFrame(({ clock }) => {
    const spread = 1 + useAppStore.getState().heroProgress * SPREAD;
    ref.current?.children.forEach((step, index) => {
      const [x, y, z] = stepPosition(index);
      const bob = Math.sin(clock.elapsedTime * 0.9 + index * 0.8) * BOB;
      const hop =
        (clock.elapsedTime - tapTime.current - index * HOP.gap) / HOP.duration;
      const lift =
        hop > 0 && hop < 1 ? Math.sin(hop * Math.PI) * HOP.height : 0;
      step.position.set(x * spread, y * spread + bob + lift, z * spread);
    });
  });

  return transmission ? (
    <RealGlass>
      {(behind) => <group ref={ref}>{renderSteps(behind)}</group>}
    </RealGlass>
  ) : (
    <group ref={ref}>{renderSteps(null)}</group>
  );
}

function renderSteps(behind: Texture | null) {
  return STEPS.map(({ index, color }) => (
    <mesh
      key={index}
      geometry={GEOMETRY}
      position={stepPosition(index)}
      dispose={null} // shared, and reused when the page is shown again
    >
      {behind ? (
        <MeshTransmissionMaterial
          buffer={behind}
          resolution={16} // its own buffer is unused
          samples={5}
          color={color.clone().lerp(WHITE, 0.1)}
          thickness={0.6}
          roughness={0.15}
          chromaticAberration={0.03}
          anisotropicBlur={0.2}
          ior={1.25}
          envMapIntensity={1}
        />
      ) : (
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={0.8}
          roughness={0.2}
          envMapIntensity={1}
        />
      )}
    </mesh>
  ));
}

/**
 * Renders what is behind the glass once per frame for all six steps. (Left
 * alone, every MeshTransmissionMaterial renders the whole scene for itself.)
 */
function RealGlass({
  children,
}: {
  children: (behind: Texture) => React.ReactNode;
}) {
  const glass = useRef<Group>(null);
  const buffer = useFBO(512, 512);

  useFrame(({ gl, scene, camera }) => {
    if (!glass.current) return;
    const background = scene.background;
    glass.current.visible = false;
    scene.background = WHITE; // the page's own white
    gl.setRenderTarget(buffer);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    scene.background = background;
    glass.current.visible = true;
  });

  return <group ref={glass}>{children(buffer.texture)}</group>;
}
