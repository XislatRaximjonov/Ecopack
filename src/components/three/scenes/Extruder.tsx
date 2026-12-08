'use client';
import { SCENE_X } from '../world';
import { COLORS, type SceneProps } from '../types';

const DIE: [number, number] = [0.4, 2.1];
const ROLL_X = 4.6;
const ROLL_Y = 1.45;

/** Granules fall into the hopper, melt in the barrel and leave the die as clear film rolled up on the right. */
export function Extruder({ local, active, detail }: SceneProps) {
  if (!active) return null;
  const full = detail === 'full';
  const n = full ? 14 : 6;
  const r = 0.3 + local * 0.6;
  const dx = ROLL_X - DIE[0];
  const dy = ROLL_Y + r - DIE[1];
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const marks = full ? 5 : 3;
  return (
    <group position={[SCENE_X.production, 0, 0]}>
      {/* hopper with falling granules */}
      <mesh position={[-4, 3.3, 0]} castShadow={full}>
        <cylinderGeometry args={[1, 0.3, 1.4, full ? 24 : 12, 1, true]} />
        <meshStandardMaterial color={COLORS.white} side={2} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const t = (local * 3 + i / n) % 1;
        return (
          <mesh key={i} position={[-4 + Math.sin(i * 2.1) * 0.35, 4.4 - t * 1.6, Math.cos(i * 1.7) * 0.35]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial color={COLORS.line} />
          </mesh>
        );
      })}
      {/* barrel on a stand */}
      <mesh position={[-2.1, 2.1, 0]} rotation-z={Math.PI / 2} castShadow={full}>
        <cylinderGeometry args={[0.45, 0.45, 3.6, full ? 24 : 12]} />
        <meshStandardMaterial color={COLORS.ink} />
      </mesh>
      {[-3.2, -2.2, -1.2].map((bx) => (
        <mesh key={bx} position={[bx, 2.1, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.5, 0.5, 0.22, full ? 24 : 12]} />
          <meshStandardMaterial color={COLORS.accent} />
        </mesh>
      ))}
      <mesh position={[-2.1, 0.8, 0]} castShadow={full}>
        <boxGeometry args={[3.4, 1.6, 1.2]} />
        <meshStandardMaterial color={COLORS.white} />
      </mesh>
      <mesh position={[0, 2.1, 0]} castShadow={full}>
        <boxGeometry args={[0.8, 1, 1.9]} />
        <meshStandardMaterial color={COLORS.panel} />
      </mesh>
      {/* film from die to roll */}
      <group position={[(DIE[0] + ROLL_X) / 2, (DIE[1] + ROLL_Y + r) / 2, 0]} rotation-z={angle}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[len, 1.7]} />
          <meshStandardMaterial color={COLORS.film} transparent opacity={0.55} side={2} />
        </mesh>
        {Array.from({ length: marks }, (_, i) => {
          const t = ((local * 4 + i / marks) % 1) - 0.5;
          return (
            <mesh key={i} position={[t * len, 0.01, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[0.06, 1.6]} />
              <meshBasicMaterial color={COLORS.white} />
            </mesh>
          );
        })}
      </group>
      {/* growing roll */}
      <mesh position={[ROLL_X, ROLL_Y, 0]} rotation-x={Math.PI / 2} castShadow={full}>
        <cylinderGeometry args={[r, r, 1.8, full ? 32 : 14]} />
        <meshStandardMaterial color={COLORS.film} transparent opacity={0.8} />
      </mesh>
      <mesh position={[ROLL_X, ROLL_Y, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.12, 2.2, 10]} />
        <meshStandardMaterial color={COLORS.ink} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[ROLL_X, ROLL_Y / 2, side * 1.05]}>
          <boxGeometry args={[0.16, ROLL_Y, 0.16]} />
          <meshStandardMaterial color={COLORS.ink} />
        </mesh>
      ))}
    </group>
  );
}
