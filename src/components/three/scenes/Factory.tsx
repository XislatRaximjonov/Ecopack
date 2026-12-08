'use client';
import { useMemo } from 'react';
import { labelTexture } from '../label';
import { COLORS } from '../types';

/** Clean, smokeless building with a gate on its left side facing the road. */
export function Factory({ x, shadows = true, gateSide = 'left' }: { x: number; shadows?: boolean; gateSide?: 'left' | 'right' }) {
  const sign = useMemo(() => labelTexture(['EcoPack'], { bg: COLORS.accent, fg: COLORS.white, w: 512, h: 160 }), []);
  const gateX = gateSide === 'left' ? -3.52 : 3.52;
  return (
    <group position={[x, 0, -0.2]}>
      <mesh position={[0, 2, 0]} castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[7, 4, 6]} />
        <meshStandardMaterial color={COLORS.white} />
      </mesh>
      {[-2.6, -0.85, 0.9, 2.65].map((rx) => (
        <mesh key={rx} position={[rx, 4.45, 0]} rotation-z={Math.PI / 4} castShadow={shadows}>
          <boxGeometry args={[1.25, 1.25, 6]} />
          <meshStandardMaterial color={COLORS.panel} />
        </mesh>
      ))}
      <mesh position={[gateX, 1.15, 1.8]} rotation-y={gateSide === 'left' ? -Math.PI / 2 : Math.PI / 2}>
        <planeGeometry args={[1.8, 2.3]} />
        <meshStandardMaterial color={COLORS.ink} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0.6, 2.9, 3.01]}>
        <planeGeometry args={[2.6, 0.8]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {[-2, -0.6].map((wx) => (
        <mesh key={wx} position={[wx, 1.6, 3.01]}>
          <planeGeometry args={[1, 1.1]} />
          <meshStandardMaterial color={COLORS.panel} />
        </mesh>
      ))}
    </group>
  );
}
