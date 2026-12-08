'use client';
import dynamic from 'next/dynamic';
import { usePerf, useTier } from '@/lib/perf/usePerf';

const Experience = dynamic(() => import('./Experience'), { ssr: false });

/** three.js is only downloaded once detection says this device should run 3D. */
export function ExperienceLoader() {
  const tier = useTier();
  const detected = usePerf((s) => s.detected);
  if (!detected || tier === 'static') return null;
  return <Experience />;
}
