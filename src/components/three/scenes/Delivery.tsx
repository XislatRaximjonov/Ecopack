'use client';
import { SCENE_X } from '../world';
import type { SceneProps } from '../types';
import { Truck } from './Truck';
import { Factory } from './Factory';

const LINES = ['EcoPack'];
const ease = (t: number) => t * t * (3 - 2 * t);

/** The EcoPack truck leaves the factory towards the customer. */
export function Delivery({ local, active, detail }: SceneProps) {
  if (!active) return null;
  const x0 = SCENE_X.closing;
  const full = detail === 'full';
  const truckX = x0 - 3 + ease(Math.min(1, local / 0.8)) * 7;
  return (
    <group>
      <Factory x={x0 - 6} shadows={full} gateSide="right" />
      <Truck variant="ecopack" x={truckX} lines={LINES} detail={detail} shadows={full} />
    </group>
  );
}
