"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { DoubleSide, MathUtils, Mesh, type Group } from "three";

import { Arm, HIP, POINT } from "./Arm";
import { NECK_SKIN } from "./config";
import { limb } from "./geometry";
import { Head } from "./Head";
import { Outfit } from "./Outfit";

/** Chin to crown, in world units. */
const HEAD = 0.64;
/** Seconds from folded arms to the pointing finger. */
const GESTURE_SECONDS = 1.3;

const NECK = limb(
  [
    [0, 2.5, -0.02],
    [0, 2.64, -0.012],
    [0, 2.8, 0.012],
  ],
  [
    [0, 0.135],
    [0.3, 0.111],
    [1, 0.106],
  ],
);

/**
 * The AmpyLearn mentor: a young professor. He stands with his arms folded;
 * when `pointing` turns true, he points down at the button. Otherwise he only
 * breathes, blinks and slowly tilts his head.
 */
export function Mentor({ pointing }: { pointing: boolean }) {
  const figure = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const leftLid = useRef<Group>(null);
  const rightLid = useRef<Group>(null);
  const brows = useRef<Group>(null);
  const gesture = useRef(0);

  useLayoutEffect(() => {
    figure.current?.traverse((part) => {
      if (part instanceof Mesh) part.castShadow = part.receiveShadow = true;
    });
  }, []);

  useFrame(({ clock }, delta) => {
    // Out of sight it goes back at once: every visit sees the whole gesture.
    gesture.current = pointing
      ? Math.min(1, gesture.current + Math.min(delta, 0.05) / GESTURE_SECONDS)
      : 0;
    const t = clock.elapsedTime;
    const done = MathUtils.smootherstep(gesture.current, 0.15, 1);
    if (torso.current) torso.current.position.y = Math.sin(t * 1.3) * 0.004;
    if (head.current) {
      // A nod towards the button as the arm comes down, then back to you.
      head.current.rotation.x =
        Math.sin(Math.min(1, gesture.current * 1.1) * Math.PI) * 0.16;
      head.current.rotation.y = -0.04 + done * 0.1;
      head.current.rotation.z = Math.sin(t * 0.5) * 0.012 - done * 0.05;
    }
    if (brows.current) brows.current.position.y = done * 0.014;
    const blink = t % 4.6;
    const closed = blink < 0.18 ? Math.sin((blink / 0.18) * Math.PI) : 0;
    for (const lid of [leftLid, rightLid])
      if (lid.current) lid.current.rotation.x = closed * 0.8;
  });

  return (
    <group ref={figure}>
      <group ref={torso}>
        <Outfit />
        <Arm move={HIP} gesture={gesture} />
        <Arm move={POINT} gesture={gesture} />
        <mesh geometry={NECK}>
          <meshStandardMaterial
            color={NECK_SKIN}
            roughness={0.65}
            side={DoubleSide}
          />
        </mesh>
        {/* It turns on the neck, not on its own middle. */}
        <group ref={head} position={[0, 2.665, 0.01]}>
          <group position-y={HEAD / 2} scale={HEAD}>
            <Head leftLid={leftLid} rightLid={rightLid} brows={brows} />
          </group>
        </group>
      </group>
    </group>
  );
}
