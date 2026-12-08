import { describe, it, expect } from 'vitest';
import { CAMERA_KEYS, SCENE_X, cameraAt, distanceScale, frameShift, lensShift, sceneState } from '@/components/three/world';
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

describe('framing distance', () => {
  it('keeps every chapter camera at least 9 units from what it looks at (wide shots, not close-ups)', () => {
    for (const c of CHAPTERS) {
      const { pos, look } = CAMERA_KEYS[c.id];
      const d = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
      expect(d, c.id).toBeGreaterThanOrEqual(9);
    }
  });
});

describe('lensShift', () => {
  it('pushes the picture down at the very top, under the hero text', () => {
    expect(lensShift(0)).toBeGreaterThanOrEqual(0.3);
  });
  it('fades out by the end of the intro and stays 0 after', () => {
    const introEnd = CHAPTERS.find((c) => c.id === 'intro')!.end;
    expect(lensShift(introEnd)).toBe(0);
    expect(lensShift(0.5)).toBe(0);
    expect(lensShift(1)).toBe(0);
  });
  it('never increases as the story moves on', () => {
    for (let p = 0; p < 0.12; p += 0.005) expect(lensShift(p + 0.005)).toBeLessThanOrEqual(lensShift(p));
  });
});

describe('frameShift', () => {
  const mid = (id: string) => center(id);
  it('on wide screens moves the picture right, away from the text card on the left', () => {
    for (const id of ['quality', 'production', 'cutting', 'logo', 'eco']) expect(frameShift(mid(id), 1.6).x, id).toBeGreaterThan(0.1);
  });
  it('on wide screens moves products down, below the product cards', () => {
    expect(frameShift(mid('products'), 1.6).y).toBeGreaterThan(0.1);
  });
  it('on phones moves the picture up, away from the card at the bottom', () => {
    for (const id of ['quality', 'production', 'cutting', 'logo', 'eco']) {
      const s = frameShift(mid(id), 0.46);
      expect(s.y, id).toBeLessThan(-0.1);
      expect(s.x, id).toBe(0);
    }
  });
  it('keeps the hero shift at the very top', () => {
    expect(frameShift(0, 1.6).y).toBeCloseTo(lensShift(0));
  });
  it('blends between chapters instead of jumping', () => {
    const a = frameShift(0.44, 1.6).x;
    const b = frameShift(0.45, 1.6).x;
    expect(Math.abs(a - b)).toBeLessThan(0.05);
  });
});
