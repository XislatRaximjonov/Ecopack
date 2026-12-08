'use client';
import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useStory } from '@/lib/story/store';
import { cameraAt } from './world';

export function CameraRig() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => useStory.subscribe(() => invalidate()), [invalidate]);
  useFrame(({ camera }) => {
    const { pos, look } = cameraAt(useStory.getState().progress);
    camera.position.set(...pos);
    camera.lookAt(...look);
  });
  return null;
}
