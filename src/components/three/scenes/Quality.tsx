'use client';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { labelTexture } from '../label';
import { SCENE_X } from '../world';
import { COLORS, type SceneProps } from '../types';

const SACKS = [-2.2, 0, 2.2];

function Sack({ x, detail }: { x: number; detail: SceneProps['detail'] }) {
  const dots = detail === 'full' ? 10 : 5;
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.9, 0]} castShadow={detail === 'full'}>
        <capsuleGeometry args={[0.7, 0.6, 4, detail === 'full' ? 16 : 8]} />
        <meshStandardMaterial color={COLORS.white} />
      </mesh>
      {Array.from({ length: dots }, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 2.4) * 0.4, 0.6 + ((i * 0.37) % 0.8), 0.68]}>
          <sphereGeometry args={[0.07, 6, 6]} />
          <meshStandardMaterial color={COLORS.line} />
        </mesh>
      ))}
    </group>
  );
}

export function Quality({ local, active, detail }: SceneProps) {
  const t = useTranslations('scenes');
  const badge = useMemo(
    () => labelTexture([t('checkClean'), t('checkSeries')], { bg: COLORS.accent, fg: COLORS.white, w: 512, h: 256, size: 70 }),
    [t],
  );
  if (!active) return null;
  const x0 = SCENE_X.quality;
  const scanX = -3.2 + Math.min(1, local / 0.5) * 6.4;
  const badgeScale = Math.max(0, Math.min(1, (local - 0.35) / 0.25));
  return (
    <group position={[x0, 0, 0]}>
      {SACKS.map((sx) => (
        <Sack key={sx} x={sx} detail={detail} />
      ))}
      {/* scanner: a frame with a light curtain that sweeps over the sacks */}
      <group position={[scanX, 0, 0]}>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.9, 1.25, 0.9]}>
            <boxGeometry args={[0.14, 2.5, 0.14]} />
            <meshStandardMaterial color={COLORS.ink} />
          </mesh>
        ))}
        <mesh position={[0, 2.5, 0.9]}>
          <boxGeometry args={[1.94, 0.14, 0.14]} />
          <meshStandardMaterial color={COLORS.ink} />
        </mesh>
        <mesh position={[0, 1.25, 0.9]}>
          <planeGeometry args={[1.66, 2.36]} />
          <meshBasicMaterial color={COLORS.accent} transparent opacity={0.28} />
        </mesh>
      </group>
      <mesh position={[0, 2.85, 0.6]} scale={badgeScale || 0.0001}>
        <planeGeometry args={[2.6, 1.3]} />
        <meshBasicMaterial map={badge} toneMapped={false} />
      </mesh>
    </group>
  );
}
