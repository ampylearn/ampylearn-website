"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import { MathUtils, Vector3, type Group, type PerspectiveCamera } from "three";

import type { Breakpoint } from "@/hooks/useBreakpoint";
import { useAppStore } from "@/lib/store";

import { FOV } from "../hero/config";
import { GoldStar } from "../hero/GoldStar";
import { useTilt } from "../hero/useTilt";
import { StudioLights } from "../StudioLights";
import { useCompiledScene } from "../useCompiledScene";
import {
  layoutFor,
  LAYOUTS,
  NEIGHBOURS,
  PX_PER_UNIT,
  STAR_SCALE,
} from "./config";
import { DrawnLine } from "./DrawnLine";
import { InstitutionNode } from "./InstitutionNode";
import { StudentPoints } from "./StudentPoints";

const MAX_YAW = MathUtils.degToRad(6);
const MAX_PITCH = MathUtils.degToRad(4);
/** How much closer the nodes come as the hero scrolls away. */
const CONVERGE = 0.22;
const HALF_FOV = Math.tan(MathUtils.degToRad(FOV / 2));
const CENTRE: [number, number, number] = [0, 0, 0];

type ConstellationSceneProps = {
  names: string[];
  breakpoint: Breakpoint;
  points: number;
  onReady: () => void;
};

/** Four institutions, linked around the brand's gold star. */
export function ConstellationScene({
  names,
  breakpoint,
  points,
  onReady,
}: ConstellationSceneProps) {
  const scene = useRef<Group>(null);
  const nodesGroup = useRef<Group>(null);
  const tilt = useTilt();
  const compiled = useCompiledScene(onReady);
  const { width, height } = useThree((state) => state.size);
  const [active, setActive] = useState<number | null>(null);

  const distance = height / PX_PER_UNIT / (2 * HALF_FOV);
  const layout = LAYOUTS[layoutFor(breakpoint)];
  const starScale = STAR_SCALE[breakpoint];

  const { nodes, starEdges } = useMemo(() => {
    const nodes = layout.map(({ x, y, z }) => {
      // Undo the perspective, so depth does not move a node on the screen.
      const keep = (distance - z) / distance / PX_PER_UNIT;
      return new Vector3(
        (x / 100 - 0.5) * width * keep,
        (0.5 - y / 100) * height * keep,
        z,
      );
    });
    const starEdges = nodes.map((node) =>
      node.clone().setLength(0.25 * starScale),
    );
    return { nodes, starEdges };
  }, [layout, width, height, distance, starScale]);

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    camera.position.set(0, 0, distance);

    nodesGroup.current?.scale.setScalar(
      1 - useAppStore.getState().teamHeroProgress * CONVERGE,
    );

    if (!scene.current) return;
    const t = state.clock.elapsedTime;
    // Only the mouse steers. On touch it drifts slowly by itself.
    const { x, y, source } = tilt.current;
    const mouse = source === "mouse";
    const yaw = mouse ? x : Math.sin(t * 0.25) * 0.6;
    const pitch = mouse ? y : Math.sin(t * 0.19) * 0.6;
    // 0.05 per frame at 60fps, the same at any frame rate.
    const ease = 1 - Math.pow(0.95, Math.min(delta, 0.1) * 60);
    const { rotation } = scene.current;
    rotation.y = MathUtils.lerp(rotation.y, yaw * MAX_YAW, ease);
    rotation.x = MathUtils.lerp(rotation.x, pitch * MAX_PITCH, ease);
  });

  return (
    <>
      <StudioLights />
      <group ref={scene} visible={compiled}>
        <group scale={starScale}>
          <GoldStar position={CENTRE} />
        </group>
        <group ref={nodesGroup}>
          {nodes.map((node, index) => (
            <DrawnLine
              key={index}
              from={node}
              to={starEdges[index]}
              width={1.75}
              opacity={0.7}
              delay={0.3 + index * 0.25}
              shown={compiled}
              bright={active === index}
            />
          ))}
          {NEIGHBOURS.map(([a, b], index) => (
            <DrawnLine
              key={`${a}-${b}`}
              from={nodes[a]}
              to={nodes[b]}
              width={1}
              opacity={0.3}
              delay={1.4 + index * 0.25}
              shown={compiled}
            />
          ))}
          {nodes.map((node, index) => (
            <InstitutionNode
              key={names[index]}
              index={index}
              name={names[index]}
              position={node}
              side={layout[index].side}
              active={active === index}
              onActive={(on) =>
                setActive((current) =>
                  on ? index : current === index ? null : current,
                )
              }
            />
          ))}
        </group>
        {points > 0 && <StudentPoints count={points} />}
      </group>
    </>
  );
}
