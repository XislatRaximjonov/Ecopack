'use client';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { DoubleSide } from 'three';
import { SCENE_X } from '../world';
import { labelTexture } from '../label';
import { COLORS, type SceneProps } from '../types';
import { bagGeometry } from './bagShape';

const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Three customer kinds side by side: restaurant bag, office bag, a wholesale stack. */
export function Products({ local, active, detail }: SceneProps) {
  const t = useTranslations('scenes');
  const geometry = useMemo(bagGeometry, []);
  const labels = useMemo(
    () => (['restaurant', 'office', 'wholesale'] as const).map((k) => labelTexture([t(k)], { bg: COLORS.white, fg: COLORS.ink, w: 512, h: 128 })),
    [t],
  );
  if (!active) return null;
  const full = detail === 'full';
  const items = [
    { x: -3.2, scale: 0.9, stack: 1 },
    { x: 0, scale: 0.75, stack: 1 },
    { x: 3.2, scale: 0.8, stack: full ? 6 : 3 },
  ];
  return (
    <group position={[SCENE_X.products, 0, 0]}>
      {items.map((it, i) => {
        // Each item rises in turn over the first 60% of the chapter.
        const k = ease(clamp01((local - i * 0.15) / 0.3));
        const y = 0.22 + it.scale * 1.4 + (1 - k) * -1.2;
        return (
          <group key={i} position={[it.x, 0, 0]}>
            {Array.from({ length: it.stack }, (_, j) => (
              <mesh key={j} geometry={geometry} position={[j * 0.06, y + j * 0.04, -j * 0.12]} scale={it.scale * Math.max(0.01, k)} castShadow={full && j === 0}>
                <meshStandardMaterial color={j === 0 ? COLORS.film : COLORS.panel} transparent opacity={0.9} side={DoubleSide} />
              </mesh>
            ))}
            <mesh position={[0, 0.1, 0]} receiveShadow={full}>
              <boxGeometry args={[2.3, 0.2, 1.1]} />
              <meshStandardMaterial color={COLORS.ink} />
            </mesh>
            <mesh position={[0, 0.25, 0.8]} rotation-x={-0.35}>
              <planeGeometry args={[2, 0.5]} />
              <meshBasicMaterial map={labels[i]} transparent opacity={k} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
