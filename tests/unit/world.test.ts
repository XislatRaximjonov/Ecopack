import { describe, it, expect } from 'vitest';
import { CAMERA_KEYS, SCENE_X, cameraAt, distanceScale, sceneState } from '@/components/three/world';
import { CHAPTERS } from '@/lib/story/chapters';

const center = (id: string) => {
  const c = CHAPTERS.find((x) => x.id === id)!;
  return (c.start + c.end) / 2;
};

describe('cameraAt', () => {
  it('sits exactly on a chapter key at the chapter center', () => {
    for (const c of CHAPTERS) expect(cameraAt(center(c.id))).toEqual(CAMERA_KEYS[c.id]);
  });
  it('holds the first key before the first center and the last after the last', () => {
    expect(cameraAt(0)).toEqual(CAMERA_KEYS.intro);
    expect(cameraAt(1)).toEqual(CAMERA_KEYS.closing);
  });
  it('is between neighbouring keys in between', () => {
    const p = (center('logo') + center('products')) / 2;
    const x = cameraAt(p).pos[0];
    expect(x).toBeGreaterThan(CAMERA_KEYS.logo.pos[0]);
    expect(x).toBeLessThan(CAMERA_KEYS.products.pos[0]);
  });
  it('holds still on the chapter key through the middle of each chapter', () => {
    for (const c of CHAPTERS) {
      const len = c.end - c.start;
      for (const f of [0.2, 0.5, 0.8]) expect(cameraAt(c.start + f * len)).toEqual(CAMERA_KEYS[c.id]);
    }
  });
  it('depends only on progress (same input, same output)', () => {
    expect(cameraAt(0.37)).toEqual(cameraAt(0.37));
  });
});

describe('sceneState', () => {
  it('marks the current chapter and its neighbours active, others not', () => {
    const s = sceneState(center('logo'));
    expect(s.logo.active).toBe(true);
    expect(s.cutting.active).toBe(true);
    expect(s.products.active).toBe(true);
    expect(s.intro.active).toBe(false);
    expect(s.logo.local).toBeCloseTo(0.5);
  });
  it('places scenes left to right in story order', () => {
    const xs = CHAPTERS.map((c) => SCENE_X[c.id]);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });
});

describe('distanceScale', () => {
  it('leaves wide screens alone', () => {
    expect(distanceScale(1.6)).toBe(1);
    expect(distanceScale(2.2)).toBe(1);
  });
  it('pulls the camera back on narrow screens so the scene width still fits', () => {
    for (const a of [0.45, 0.6, 0.75, 1, 1.3]) {
      // visible width ∝ distance × aspect; keep at least 80% of the desktop framing
      expect(distanceScale(a) * a).toBeGreaterThanOrEqual(0.8 * 1.6 - 1e-9);
      expect(distanceScale(a)).toBeLessThanOrEqual(3);
    }
  });
});
