'use client';
import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useStory } from '@/lib/story/store';
import { cameraAt, distanceScale } from './world';

export function CameraRig() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => useStory.subscribe(() => invalidate()), [invalidate]);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useEffect(() => invalidate(), [aspect, invalidate]);
  useFrame(({ camera }) => {
    const { pos, look } = cameraAt(useStory.getState().progress);
    const k = distanceScale(aspect);
    camera.position.set(
      look[0] + (pos[0] - look[0]) * k,
      look[1] + (pos[1] - look[1]) * k,
      look[2] + (pos[2] - look[2]) * k,
    );
    camera.lookAt(...look);
  });
  return null;
}

/** White fog whose range grows with the camera pull-back, so portrait screens aren't washed out. */
export function ScaledFog() {
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const k = distanceScale(aspect);
  return <fog attach="fog" args={['#ffffff', 26 * k, 60 * k]} key={k} />;
}
