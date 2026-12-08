'use client';
import { Canvas } from '@react-three/fiber';
import { usePerf } from '@/lib/perf/usePerf';
import { TIER_SETTINGS } from '@/lib/perf/tier';
import { CameraRig } from './CameraRig';
import { FpsWatch } from './FpsWatch';
import { Ground } from './Ground';
import { Scenes } from './Scenes';
import { CAMERA_KEYS } from './world';
import styles from './Experience.module.css';

export default function Experience() {
  const tier = usePerf((s) => s.tier);
  if (tier === 'static') return null;
  const settings = TIER_SETTINGS[tier];
  return (
    <div className={styles.stage} aria-hidden="true">
      <Canvas
        key={tier}
        frameloop="demand"
        dpr={settings.dpr}
        shadows={settings.shadows}
        camera={{ fov: 38, near: 0.1, far: 200, position: CAMERA_KEYS.intro.pos }}
        gl={{ antialias: tier === 'high', powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor('#ffffff');
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            usePerf.getState().set('static');
          });
        }}
      >
        <hemisphereLight args={['#ffffff', '#cfe6e3', 1.6]} />
        <directionalLight
          position={[20, 18, 12]}
          intensity={1.6}
          castShadow={settings.shadows}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
        />
        <CameraRig />
        <Ground shadows={settings.shadows} />
        <Scenes detail={settings.detail} />
        <FpsWatch />
      </Canvas>
    </div>
  );
}
