'use client';
import { SCENE_X } from '../world';
import { COLORS, type SceneProps } from '../types';

/** Film runs over the table, the blade cuts it, cut sheets stack up on the right. */
export function Cutter({ local, active, detail }: SceneProps) {
  if (!active) return null;
  const full = detail === 'full';
  const lift = Math.abs(Math.sin(local * Math.PI * 6)) * 0.7;
  const sheets = Math.floor(local * 7);
  return (
    <group position={[SCENE_X.cutting, 0, 0]}>
      <mesh position={[-1, 0.45, 0]} castShadow={full} receiveShadow={full}>
        <boxGeometry args={[7, 0.9, 2.4]} />
        <meshStandardMaterial color={COLORS.white} />
      </mesh>
      <mesh position={[-2.6, 0.93, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.6, 1.8]} />
        <meshStandardMaterial color={COLORS.film} transparent opacity={0.7} />
      </mesh>
      {/* blade on a gantry */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[-0.6, 1.6, side * 1.15]}>
          <boxGeometry args={[0.14, 1.4, 0.14]} />
          <meshStandardMaterial color={COLORS.ink} />
        </mesh>
      ))}
      <mesh position={[-0.6, 2.3, 0]}>
        <boxGeometry args={[0.2, 0.16, 2.44]} />
        <meshStandardMaterial color={COLORS.ink} />
      </mesh>
      <mesh position={[-0.6, 1.05 + lift, 0]} castShadow={full}>
        <boxGeometry args={[0.06, 0.24, 2.1]} />
        <meshStandardMaterial color={COLORS.accent} />
      </mesh>
      {/* stack of cut sheets */}
      {Array.from({ length: sheets }, (_, i) => (
        <mesh key={i} position={[1.2, 0.93 + i * 0.05, 0]}>
          <boxGeometry args={[1.6, 0.03, 1.8]} />
          <meshStandardMaterial color={COLORS.film} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}
