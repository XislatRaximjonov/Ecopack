'use client';
import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { SCENE_X } from '../world';
import { COLORS, type SceneProps } from '../types';
import { bagGeometry } from './bagShape';

const ARROWS = 3;
const R = 1.7;

/**
 * "Technically recyclable": a loop of three arrows around a bag that turns back into
 * granules. No claims beyond clean, unmixed material.
 */
export function Recycle({ local, active, detail }: SceneProps) {
  const geometry = useMemo(bagGeometry, []);
  if (!active) return null;
  const full = detail === 'full';
  const spin = local * Math.PI * 1.5;
  const melt = Math.min(1, Math.max(0, (local - 0.3) / 0.4));
  const arc = (Math.PI * 2) / ARROWS - 0.45;
  const granules = full ? 14 : 7;
  return (
    <group position={[SCENE_X.eco, 1.8, 0]}>
      <group rotation-z={spin}>
        {Array.from({ length: ARROWS }, (_, i) => {
          const a0 = (i * Math.PI * 2) / ARROWS;
          const tip = a0 + arc;
          return (
            <group key={i}>
              <mesh rotation-z={a0}>
                <torusGeometry args={[R, 0.09, full ? 10 : 6, full ? 32 : 16, arc]} />
                <meshStandardMaterial color={COLORS.accent} />
              </mesh>
              <mesh position={[Math.cos(tip) * R, Math.sin(tip) * R, 0]} rotation-z={tip}>
                <coneGeometry args={[0.24, 0.45, full ? 16 : 8]} />
                <meshStandardMaterial color={COLORS.accent} />
              </mesh>
            </group>
          );
        })}
      </group>
      {melt < 1 && (
        <mesh geometry={geometry} scale={0.55 * (1 - melt) + 0.01} position={[0, 0, -0.015]}>
          <meshStandardMaterial color={COLORS.film} transparent opacity={0.9 * (1 - melt) + 0.1} side={DoubleSide} />
        </mesh>
      )}
      {melt > 0 &&
        Array.from({ length: granules }, (_, i) => {
          const a = (i / granules) * Math.PI * 2;
          const r = 0.25 + (i % 3) * 0.2;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r - 0.1, 0]} scale={melt}>
              <sphereGeometry args={[0.1, full ? 12 : 6, full ? 8 : 4]} />
              <meshStandardMaterial color={COLORS.line} />
            </mesh>
          );
        })}
    </group>
  );
}
