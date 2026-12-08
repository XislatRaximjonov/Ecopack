import { describe, it, expect } from 'vitest';
import { logoIndexAt } from '@/components/three/scenes/logoCycle';

describe('logoIndexAt', () => {
  it('splits logo progress into equal slices', () => {
    expect(logoIndexAt(0, 3)).toBe(0);
    expect(logoIndexAt(0.5, 3)).toBe(1);
    expect(logoIndexAt(1, 3)).toBe(2);
  });
  it('returns 0 when there are no logos', () => {
    expect(logoIndexAt(0.5, 0)).toBe(0);
  });
});
