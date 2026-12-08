import { describe, it, expect } from 'vitest';
import { createFpsGovernor } from '@/lib/perf/fps';

function feed(g: ReturnType<typeof createFpsGovernor>, fps: number, from: number, to: number, step = 250) {
  let last: 'keep' | 'downgrade' = 'keep';
  for (let t = from; t <= to; t += step) {
    const r = g(fps, t);
    if (r === 'downgrade') return { r, t };
    last = r;
  }
  return { r: last, t: to };
}

describe('createFpsGovernor', () => {
  it('downgrades after 3 s continuously under 30 fps', () => {
    const g = createFpsGovernor({ floor: 30, windowMs: 3000 });
    const { r, t } = feed(g, 20, 0, 5000);
    expect(r).toBe('downgrade');
    expect(t).toBe(3000);
  });
  it('keeps on a short dip', () => {
    const g = createFpsGovernor({ floor: 30, windowMs: 3000 });
    feed(g, 20, 0, 2000);
    expect(g(60, 2250)).toBe('keep');
    expect(feed(g, 20, 2500, 5000).r).toBe('keep');
  });
  it('needs another full window before the next downgrade', () => {
    const g = createFpsGovernor({ floor: 30, windowMs: 3000 });
    expect(feed(g, 20, 0, 3000).r).toBe('downgrade');
    expect(feed(g, 20, 3250, 6000).r).toBe('keep');
    expect(g(20, 6250)).toBe('downgrade');
  });
});
