'use client';
import { useEffect } from 'react';
import { create } from 'zustand';
import { decideTier, downgradeTier, type Tier } from './tier';

type PerfState = { tier: Tier; detected: boolean; set(t: Tier): void; downgrade(): void };

/** SSR and first render are 'static', so the page never waits for 3D. */
export const usePerf = create<PerfState>((set, get) => ({
  tier: 'static',
  detected: false,
  set: (tier) => set({ tier, detected: true }),
  downgrade: () => set({ tier: downgradeTier(get().tier) }),
}));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

let started = false;

export async function detectTier(): Promise<void> {
  try {
    await detect();
  } catch {
    usePerf.getState().set('static');
  }
}

async function detect() {
  if (process.env.NEXT_PUBLIC_E2E === '1') {
    const forced = new URLSearchParams(window.location.search).get('tier');
    if (forced === 'high' || forced === 'low' || forced === 'static') return usePerf.getState().set(forced);
  }
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  const webgl = hasWebGL();
  if (!webgl || reducedMotion) return usePerf.getState().set('static');
  let gpuTier: 0 | 1 | 2 | 3 = 2;
  let isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  try {
    const { getGPUTier } = await import('detect-gpu');
    const r = await getGPUTier({ benchmarksURL: '/detect-gpu' });
    gpuTier = r.tier as 0 | 1 | 2 | 3;
    isMobile = r.isMobile ?? isMobile;
  } catch {
    /* unknown GPU: keep the middle guess */
  }
  usePerf.getState().set(decideTier({ webgl, reducedMotion, gpuTier, isMobile }));
}

export function useTier(): Tier {
  const tier = usePerf((s) => s.tier);
  useEffect(() => {
    if (started) return;
    started = true;
    void detectTier();
  }, []);
  return tier;
}
