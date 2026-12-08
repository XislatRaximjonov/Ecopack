'use client';
import { useMemo } from 'react';
import { labelTexture } from '../label';
import { COLORS } from '../types';
import type { Detail } from '@/lib/perf/tier';

type Props = { variant: 'import' | 'ecopack'; x: number; lines: string[]; detail: Detail; shadows?: boolean };

const WHEELS: [number, number][] = [[-1.2, 0.78], [-1.2, -0.78], [0.5, 0.78], [0.5, -0.78], [2.1, 0.78], [2.1, -0.78]];

export function Truck({ variant, x, lines, detail, shadows = true }: Props) {
  const body = variant === 'ecopack' ? COLORS.accent : COLORS.white;
  const cab = variant === 'ecopack' ? COLORS.white : COLORS.line;
  const tex = useMemo(
    () => labelTexture(lines, { bg: body, fg: variant === 'ecopack' ? COLORS.white : COLORS.ink }),
    [lines, body, variant],
  );
  const seg = detail === 'full' ? 20 : 10;
  return (
    <group position={[x, 0, 1.6]}>
      {/* cargo box */}
      <mesh position={[-0.4, 1.35, 0]} castShadow={shadows}>
        <boxGeometry args={[3.6, 1.7, 1.5]} />
        <meshStandardMaterial color={body} />
      </mesh>
      <mesh position={[-0.4, 1.35, 0.752]}>
        <planeGeometry args={[3.4, 1.5]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* cab */}
      <mesh position={[2.0, 1.05, 0]} castShadow={shadows}>
        <boxGeometry args={[1.1, 1.3, 1.45]} />
        <meshStandardMaterial color={cab} />
      </mesh>
      <mesh position={[2.3, 1.35, 0.728]}>
        <planeGeometry args={[0.45, 0.45]} />
        <meshStandardMaterial color={COLORS.panel} />
      </mesh>
      <mesh position={[0.3, 0.42, 0]}>
        <boxGeometry args={[4.6, 0.16, 1.3]} />
        <meshStandardMaterial color={COLORS.ink} />
      </mesh>
      {WHEELS.map(([wx, wz]) => (
        <mesh key={`${wx}${wz}`} position={[wx, 0.34, wz]} rotation-x={Math.PI / 2} castShadow={shadows}>
          <cylinderGeometry args={[0.34, 0.34, 0.24, seg]} />
          <meshStandardMaterial color={COLORS.ink} />
        </mesh>
      ))}
    </group>
  );
}
