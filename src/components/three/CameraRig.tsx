'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { DirectionalLight, PerspectiveCamera } from 'three';
import { useStory } from '@/lib/story/store';
import { PULL_BACK, cameraAt, distanceScale, frameShift } from './world';

export function CameraRig() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => useStory.subscribe(() => invalidate()), [invalidate]);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useEffect(() => invalidate(), [aspect, invalidate]);
  useFrame(({ camera }, delta) => {
    // Cap dt so a frame after a long pause (tab switch) doesn't count as half a second.
    if (useStory.getState().tick(Math.min(delta, 0.1))) invalidate();
    const { pos, look } = cameraAt(useStory.getState().view);
    const k = distanceScale(aspect);
    camera.position.set(
      look[0] + (pos[0] - look[0]) * k,
      look[1] + (pos[1] - look[1]) * k,
      look[2] + (pos[2] - look[2]) * k,
    );
    camera.lookAt(...look);
    // Lens shift (moves the picture sideways/down without turning the camera); reset each frame
    // because R3F rebuilds the projection on resize.
    const shift = frameShift(useStory.getState().view, aspect);
    const cam = camera as PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[8] = -2 * shift.x;
      cam.projectionMatrix.elements[9] = 2 * shift.y;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
  });
  return null;
}

/** White fog whose range grows with the camera pull-back, so portrait screens aren't washed out. */
export function ScaledFog() {
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const k = distanceScale(aspect) * PULL_BACK;
  return <fog attach="fog" args={['#ffffff', 26 * k, 60 * k]} key={k} />;
}

/** Sun that travels with the camera, so every scene (not just the first ones) gets shadows. */
export function Sun({ shadows }: { shadows: boolean }) {
  const ref = useRef<DirectionalLight>(null);
  useFrame(() => {
    const light = ref.current;
    if (!light) return;
    const x = cameraAt(useStory.getState().view).look[0];
    light.position.set(x + 20, 18, 12);
    light.target.position.set(x, 0, 0);
    light.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={ref}
      position={[20, 18, 12]}
      intensity={1.1}
      castShadow={shadows}
      shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-30}
      shadow-camera-right={30}
      shadow-camera-top={20}
      shadow-camera-bottom={-20}
    />
  );
}
