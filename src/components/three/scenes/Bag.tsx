'use client';
import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { DoubleSide, ExtrudeGeometry, Shape, SRGBColorSpace } from 'three';
import { BAG_ANCHOR } from '../world';
import { COLORS, type SceneProps } from '../types';
import { logoIndexAt } from './logoCycle';

const W = 1.1;
const H = 1.4;

/** T-shirt bag outline: two handles with the U-cut between them. */
function bagGeometry() {
  const s = new Shape();
  s.moveTo(-W, -H);
  s.lineTo(W, -H);
  s.lineTo(W, H);
  s.lineTo(0.55, H);
  s.lineTo(0.55, 0.8);
  s.quadraticCurveTo(0, 0.3, -0.55, 0.8);
  s.lineTo(-0.55, H);
  s.lineTo(-W, H);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
}

type BagProps = SceneProps & {
  /** Logo image URLs; a customer's upload can be passed the same way later. */
  logos: string[];
  /** 0..1 how far the bag has formed (grows in at the end of cutting). */
  form?: number;
};

/** The finished bag gets printed: a roller sweeps down and leaves a logo, once per sample. */
export function Bag({ local, active, detail, logos, form = 1 }: BagProps) {
  const geometry = useMemo(bagGeometry, []);
  const textures = useTexture(logos);
  if (!active || form <= 0) return null;
  for (const t of textures) t.colorSpace = SRGBColorSpace;

  const count = textures.length;
  const index = logoIndexAt(local, count);
  const slice = count > 0 ? Math.min(1, Math.max(0, local * count - index)) : 0;
  // Roller sweeps top→bottom in the first 45% of each slice; the logo shows behind it.
  const sweep = Math.min(1, slice / 0.45);
  const rollerY = H - 0.1 - sweep * (2 * H - 0.2);
  const logoOpacity = local <= 0 ? 0 : Math.min(1, Math.max(0, (sweep - 0.35) / 0.5));
  const scale = 0.4 + 0.6 * Math.min(1, form);

  return (
    <group position={BAG_ANCHOR} scale={scale}>
      <mesh geometry={geometry} position={[0, 0, -0.015]} castShadow={detail === 'full'}>
        <meshStandardMaterial color={COLORS.film} transparent opacity={0.85} side={DoubleSide} />
      </mesh>
      {count > 0 && (
        <mesh position={[0, -0.35, 0.025]}>
          <planeGeometry args={[1.4, 1.4]} />
          <meshBasicMaterial map={textures[index]} transparent opacity={logoOpacity} toneMapped={false} />
        </mesh>
      )}
      {local > 0 && local < 1 && sweep < 1 && (
        <group position={[0, rollerY, 0.18]}>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.12, 0.12, 2.5, detail === 'full' ? 24 : 12]} />
            <meshStandardMaterial color={COLORS.accent} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 1.3, 0, -0.05]}>
              <boxGeometry args={[0.1, 0.3, 0.3]} />
              <meshStandardMaterial color={COLORS.ink} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
