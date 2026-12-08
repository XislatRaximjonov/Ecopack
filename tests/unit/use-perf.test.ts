import { describe, it, expect } from 'vitest';
import { detectTier, usePerf } from '@/lib/perf/usePerf';

describe('detectTier', () => {
  it('falls back to static without matchMedia or WebGL instead of throwing', async () => {
    expect(typeof window.matchMedia).not.toBe('function');
    await expect(detectTier()).resolves.toBeUndefined();
    expect(usePerf.getState()).toMatchObject({ tier: 'static', detected: true });
  });
});
