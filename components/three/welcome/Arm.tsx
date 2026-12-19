"use client";

import type { Ref } from "react";
import type { Group } from "three";

const FINGERS = [-0.27, -0.09, 0.09, 0.27];

type ArmProps = {
  side: -1 | 1;
  /** Shoulder width: 1 is the widest. */
  reach: number;
  skin: string;
  top: string;
  trim: string;
  /** The colour of the tablet in the hand. */
  holds?: string;
  shoulder: Ref<Group>;
  elbow: Ref<Group>;
};

/**
 * A bare arm in a short sleeve. It hangs along -y: turn `shoulder` and `elbow`
 * to pose it.
 */
export function Arm({
  side,
  reach,
  skin,
  top,
  trim,
  holds,
  shoulder,
  elbow,
}: ArmProps) {
  const bare = <meshStandardMaterial color={skin} roughness={0.5} />;
  const sleeve = <meshStandardMaterial color={top} roughness={0.8} />;
  return (
    <group ref={shoulder} position={[side * 0.38 * reach, 1.33, 0]}>
      <mesh>
        <sphereGeometry args={[0.135, 24, 18]} />
        {sleeve}
      </mesh>
      <mesh position-y={-0.16}>
        <cylinderGeometry args={[0.135, 0.15, 0.32, 28]} />
        {sleeve}
      </mesh>
      <mesh position-y={-0.315} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.134, 0.022, 12, 32]} />
        <meshStandardMaterial color={trim} roughness={0.7} />
      </mesh>
      <mesh position-y={-0.33}>
        <capsuleGeometry args={[0.092, 0.36, 8, 20]} />
        {bare}
      </mesh>
      <group ref={elbow} position-y={-0.52}>
        <mesh position-y={-0.22}>
          <capsuleGeometry args={[0.084, 0.42, 8, 20]} />
          {bare}
        </mesh>
        <group position-y={-0.53} scale={0.92}>
          <mesh scale={[0.125, 0.13, 0.08]}>
            <sphereGeometry args={[1, 20, 16]} />
            {bare}
          </mesh>
          {FINGERS.map((angle) => (
            <group key={angle} rotation-z={angle}>
              <mesh position-y={-0.165}>
                <capsuleGeometry args={[0.035, 0.1, 6, 12]} />
                {bare}
              </mesh>
            </group>
          ))}
          {holds && (
            <group position={[0, -0.16, 0.1]}>
              <mesh>
                <boxGeometry args={[0.46, 0.6, 0.05]} />
                <meshStandardMaterial color={holds} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.027]}>
                <boxGeometry args={[0.38, 0.52, 0.006]} />
                <meshStandardMaterial color="#d7e4f7" roughness={0.4} />
              </mesh>
            </group>
          )}
          {/* The thumb */}
          <group rotation-z={side * 1.15}>
            <mesh position-y={-0.14}>
              <capsuleGeometry args={[0.038, 0.08, 6, 12]} />
              {bare}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
