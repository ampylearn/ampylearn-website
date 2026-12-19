"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { MathUtils, type Group } from "three";

import { Arm } from "./Arm";
import {
  CHEER_SECONDS,
  smooth,
  TORSO,
  TORSO_DEPTH,
  WHITE,
  type Look,
  type Signals,
} from "./config";
import { Emblem } from "./Emblem";
import { Head } from "./Head";

const { damp, lerp } = MathUtils;
/** How far the long legs lift the body. */
const LEGS = 0.62;
const HEAD_SCALE = 0.66;

type CharacterProps = {
  look: Look;
  signals: RefObject<Signals>;
  /** Which arm waves: -1 is on the left of the screen. */
  waves: -1 | 1;
  /** Points through the door with the other arm. */
  beckons?: boolean;
  /** Keeps a group from moving as one. */
  offset?: number;
};

/**
 * One of the AmpyLearn people, about 3.2 units tall. Looks at the pointer,
 * breathes, blinks and waves; a tap makes everyone jump for joy.
 */
export function Character({
  look,
  signals,
  waves,
  beckons = false,
  offset = 0,
}: CharacterProps) {
  const { skin, trim, build } = look;
  const body = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const pupils = useRef<(Group | null)[]>([]);
  const brows = useRef<Group>(null);
  const waveShoulder = useRef<Group>(null);
  const waveElbow = useRef<Group>(null);
  const restShoulder = useRef<Group>(null);
  const restElbow = useRef<Group>(null);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.1);
    const now = clock.elapsedTime;
    const t = now + offset * 7;
    const { look: target, eager, cheerAt } = signals.current;

    const cheer = now - cheerAt - offset * 0.35;
    const cheering = cheer > 0 && cheer < CHEER_SECONDS;
    /** 0..1: how much of the pose is the celebration. */
    const joy = cheering
      ? smooth(cheer / 0.2) * smooth((CHEER_SECONDS - cheer) / 0.4)
      : 0;

    // Two jumps, squashing at each landing.
    const hop = cheering
      ? Math.abs(Math.sin((cheer / CHEER_SECONDS) * Math.PI * 2))
      : 0;
    if (body.current) {
      body.current.position.y = hop * (cheer < CHEER_SECONDS / 2 ? 0.26 : 0.12);
      const squash = (1 - hop) * 0.035 * joy;
      body.current.scale.set(1 + squash, 1 - squash, 1 + squash);
    }

    // Breathing, and the weight moving from one foot to the other.
    if (torso.current) {
      const { rotation, position } = torso.current;
      rotation.z = Math.sin(t * 0.9) * 0.025;
      position.y = LEGS + Math.sin(t * 1.8) * 0.008;
      const turn = target.active ? target.x * 0.22 : beckons ? 0.14 : 0;
      rotation.y = damp(rotation.y, turn, 4, delta);
    }

    // The head follows the pointer; the eyes get there first. Without one, the
    // mentor looks at the visitor, and now and then at the door.
    const glance = beckons && Math.sin(t * 0.55) > 0.45 ? 0.75 : 0;
    const lookX = target.active ? target.x : glance;
    const lookY = target.active ? target.y : 0;
    if (head.current) {
      const { rotation } = head.current;
      const tilt = Math.sin(t * 0.8) * 0.05 + (eager ? 0.09 * waves : 0);
      rotation.y = damp(rotation.y, lookX * 0.55, 5, delta);
      rotation.x = damp(rotation.x, lookY * 0.3 - joy * 0.22, 5, delta);
      rotation.z = damp(rotation.z, tilt, 4, delta);
    }
    for (const pupil of pupils.current) {
      if (!pupil) continue;
      const { position } = pupil;
      position.x = damp(position.x, lookX * 0.04, 12, delta);
      position.y = damp(position.y, -lookY * 0.04, 12, delta);
    }
    if (eyes.current) {
      const blink = t % 3.7;
      const closed = blink < 0.16 ? Math.sin((blink / 0.16) * Math.PI) : 0;
      eyes.current.scale.y = 1 - closed * 0.92;
    }
    if (brows.current) {
      const raised =
        eager || joy > 0 ? 0.055 : Math.max(0, Math.sin(t * 0.7)) * 0.02;
      brows.current.position.y = damp(
        brows.current.position.y,
        raised,
        9,
        delta,
      );
    }

    // Arms: at 0 they hang down, at π they point straight up.
    const pose = (
      joint: Group | null,
      side: number,
      angle: number,
      celebrating: number,
      forward = 0,
    ) => {
      if (!joint) return;
      const { rotation } = joint;
      rotation.z = damp(
        rotation.z,
        lerp(angle, celebrating, joy) * side,
        9,
        delta,
      );
      rotation.x = damp(rotation.x, forward * (1 - joy), 9, delta);
    };
    const cycle = (t % 9) / 9;
    const waving = eager ? 1 : smooth(cycle * 12) * smooth((0.72 - cycle) * 12);
    const swing = Math.sin(t * 9) * 0.32 * waving;
    pose(waveShoulder.current, waves, 0.2 + waving * 1.75, 2.65, -0.1);
    pose(
      waveElbow.current,
      waves,
      0.12 + waving * 0.8 + swing,
      0.15,
      -0.2 * (1 - waving),
    );
    if (beckons) {
      const beckon = 0.5 + 0.5 * Math.sin(t * 3.2);
      pose(restShoulder.current, -waves, 1.12, 2.65, -0.1);
      pose(restElbow.current, -waves, 0.3 + beckon * 0.42, 0.15);
    } else {
      // The tablet stays down: up, it would hide a face.
      pose(restShoulder.current, -waves, 0.2, look.holds ? 0.3 : 2.65);
      pose(restElbow.current, -waves, 0.1, 0.15, look.holds ? -0.5 : -0.25);
    }
  });

  return (
    <group ref={body}>
      {/* Trousers and shoes */}
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.185 * build}>
          <mesh position-y={0.66}>
            <cylinderGeometry args={[0.175, 0.12, 1.12, 28]} />
            <meshStandardMaterial color="#0b2a6b" roughness={0.85} />
          </mesh>
          <mesh position={[side * 0.02, 0.1, 0.08]} scale={[0.135, 0.1, 0.25]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#8a4f2a" roughness={0.45} />
          </mesh>
          <mesh
            position={[side * 0.02, 0.028, 0.08]}
            scale={[0.14, 0.028, 0.26]}
          >
            <sphereGeometry args={[1, 24, 12]} />
            <meshStandardMaterial color={WHITE} roughness={0.5} />
          </mesh>
        </group>
      ))}

      <group ref={torso} position-y={LEGS}>
        {/* Hips */}
        <mesh position-y={0.58} scale={[0.35 * build, 0.13, 0.25]}>
          <sphereGeometry args={[1, 28, 16]} />
          <meshStandardMaterial color="#0b2a6b" roughness={0.85} />
        </mesh>
        <group scale-x={build}>
          <mesh scale-z={TORSO_DEPTH}>
            <latheGeometry args={[TORSO, 40]} />
            <meshStandardMaterial color={WHITE} roughness={0.8} />
          </mesh>
          {/* Collar */}
          <mesh position-y={1.5} rotation-x={Math.PI / 2 + 0.12}>
            <torusGeometry args={[0.165, 0.03, 14, 40]} />
            <meshStandardMaterial color={trim} roughness={0.7} />
          </mesh>
          <Emblem stretch={1 / build} />
        </group>

        <Arm
          side={waves}
          reach={build}
          skin={skin}
          top={WHITE}
          trim={trim}
          shoulder={waveShoulder}
          elbow={waveElbow}
        />
        <Arm
          side={waves === 1 ? -1 : 1}
          reach={build}
          skin={skin}
          top={WHITE}
          trim={trim}
          shoulder={restShoulder}
          holds={look.holds}
          elbow={restElbow}
        />

        <mesh position-y={1.6}>
          <cylinderGeometry args={[0.115, 0.135, 0.26, 20]} />
          <meshStandardMaterial color={skin} roughness={0.5} />
        </mesh>
        <group ref={head} position-y={1.63} scale={HEAD_SCALE}>
          <Head look={look} eyes={eyes} pupils={pupils} brows={brows} />
        </group>
      </group>
    </group>
  );
}
