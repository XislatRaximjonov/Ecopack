'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { createFpsGovernor } from '@/lib/perf/fps';
import { usePerf } from '@/lib/perf/usePerf';

/** Frames render on demand, so only measure while frames come back to back (scrolling). */
export function FpsWatch() {
  const governor = useMemo(() => createFpsGovernor({ floor: 30, windowMs: 3000 }), []);
  const ema = useRef(60);
  useFrame((_, delta) => {
    if (delta <= 0 || delta > 0.25) return;
    ema.current = ema.current * 0.8 + (1 / delta) * 0.2;
    if (governor(ema.current, performance.now()) === 'downgrade') usePerf.getState().downgrade();
  });
  return null;
}
