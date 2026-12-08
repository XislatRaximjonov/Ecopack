import { describe, it, expect } from 'vitest';
import { decideTier, TIER_SETTINGS, downgradeTier } from '@/lib/perf/tier';

const base = { webgl: true, reducedMotion: false, gpuTier: 3 as const, isMobile: false };

describe('decideTier', () => {
  it('no WebGL → static', () => expect(decideTier({ ...base, webgl: false })).toBe('static'));
  it('reduced motion → static', () => expect(decideTier({ ...base, reducedMotion: true })).toBe('static'));
  it('gpuTier 0 → static', () => expect(decideTier({ ...base, gpuTier: 0 })).toBe('static'));
  it('gpuTier 1 → low', () => expect(decideTier({ ...base, gpuTier: 1 })).toBe('low'));
  it('mobile with gpuTier 2 → low', () => expect(decideTier({ ...base, isMobile: true, gpuTier: 2 })).toBe('low'));
  it('mobile with gpuTier 3 → high', () => expect(decideTier({ ...base, isMobile: true })).toBe('high'));
  it('desktop gpuTier 2 → high', () => expect(decideTier({ ...base, gpuTier: 2 })).toBe('high'));
});

describe('TIER_SETTINGS', () => {
  it('matches the spec', () => {
    expect(TIER_SETTINGS.high).toEqual({ dpr: [1, 2], shadows: true, detail: 'full' });
    expect(TIER_SETTINGS.low).toEqual({ dpr: [1, 1], shadows: false, detail: 'reduced' });
  });
});

describe('downgradeTier', () => {
  it('high → low → static → static', () => {
    expect(downgradeTier('high')).toBe('low');
    expect(downgradeTier('low')).toBe('static');
    expect(downgradeTier('static')).toBe('static');
  });
});
