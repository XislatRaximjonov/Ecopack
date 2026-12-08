'use client';
import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { usePerf } from '@/lib/perf/usePerf';
import { TIER_SETTINGS } from '@/lib/perf/tier';
import { CameraRig, ScaledFog, Sun } from './CameraRig';
import { FpsWatch } from './FpsWatch';
import { Ground } from './Ground';
import { Scenes } from './Scenes';
import { CAMERA_KEYS } from './world';
import styles from './Experience.module.css';

export default function Experience() {
  const tier = usePerf((s) => s.tier);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Capture on the wrapper: attached before the canvas exists, so no loss event is missed.
    const onLost = (e: Event) => {
      e.preventDefault();
      usePerf.getState().set('static');
    };
    el.addEventListener('webglcontextlost', onLost, true);
    return () => el.removeEventListener('webglcontextlost', onLost, true);
  }, [tier]);
  if (tier === 'static') return null;
  const settings = TIER_SETTINGS[tier];
  return (
    <div ref={stage} className={styles.stage} aria-hidden="true">
      <Canvas
        key={tier}
        frameloop="demand"
        flat
        dpr={settings.dpr}
        shadows={settings.shadows}
        camera={{ fov: 38, near: 0.1, far: 200, position: CAMERA_KEYS.intro.pos }}
        gl={{ antialias: tier === 'high', powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor('#ffffff');
        }}
      >
        <ScaledFog />
        <hemisphereLight args={['#ffffff', '#d7ecea', 2.2]} />
        <Sun shadows={settings.shadows} />
        <CameraRig />
        <Ground shadows={settings.shadows} />
        <Scenes detail={settings.detail} />
        <FpsWatch />
      </Canvas>
    </div>
  );
}
