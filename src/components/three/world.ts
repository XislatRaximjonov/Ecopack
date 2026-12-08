import { CHAPTERS, chapterAt, localProgress, type ChapterId } from '@/lib/story/chapters';

export type Vec3 = [number, number, number];

/** Each chapter's scene sits on its own spot along the X axis. */
export const SCENE_X: Record<ChapterId, number> = {
  intro: 0,
  quality: 16,
  production: 32,
  cutting: 48,
  logo: 64,
  products: 80,
  eco: 96,
  closing: 112,
};

/** Where the finished bag appears at the end of cutting and is printed on in logo. */
export const BAG_ANCHOR: Vec3 = [SCENE_X.logo - 6, 1.6, 0];

const key = (x: number, pos: Vec3, look: Vec3) => ({
  pos: [x + pos[0], pos[1], pos[2]] as Vec3,
  look: [x + look[0], look[1], look[2]] as Vec3,
});

export const CAMERA_KEYS: Record<ChapterId, { pos: Vec3; look: Vec3 }> = {
  intro: key(SCENE_X.intro, [1.5, 5, 16], [1.5, 0.6, 0]),
  quality: key(SCENE_X.quality, [0, 3.8, 11.5], [0, 1.5, 0]),
  production: key(SCENE_X.production, [0, 4, 11], [0, 1.4, 0]),
  cutting: key(SCENE_X.cutting, [-4.5, 4.4, 8.5], [-0.6, 1.1, 0]),
  logo: key(SCENE_X.logo, [-6, 2.2, 6.5], [-6, 1.8, 0]),
  products: key(SCENE_X.products, [0, 3.2, 10], [0, 1.3, 0]),
  eco: key(SCENE_X.eco, [0, 3, 9], [0, 1.6, 0]),
  closing: key(SCENE_X.closing, [0, 5, 16], [0, 0.8, 0]),
};

const centers = CHAPTERS.map((c) => ({ id: c.id, at: (c.start + c.end) / 2 }));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Camera is a pure function of progress, so jumps and fast scrolls can't desync it. */
export function cameraAt(p: number): { pos: Vec3; look: Vec3 } {
  const v = Number.isNaN(p) ? 0 : p;
  if (v <= centers[0].at) return CAMERA_KEYS[centers[0].id];
  for (let i = 0; i < centers.length - 1; i++) {
    const a = centers[i];
    const b = centers[i + 1];
    if (v === a.at) return CAMERA_KEYS[a.id];
    if (v < b.at) {
      const t = smooth((v - a.at) / (b.at - a.at));
      const ka = CAMERA_KEYS[a.id];
      const kb = CAMERA_KEYS[b.id];
      return { pos: lerp3(ka.pos, kb.pos, t), look: lerp3(ka.look, kb.look, t) };
    }
  }
  return CAMERA_KEYS[centers[centers.length - 1].id];
}

export function sceneState(p: number): Record<ChapterId, { local: number; active: boolean }> {
  const current = CHAPTERS.findIndex((c) => c.id === chapterAt(p));
  return Object.fromEntries(
    CHAPTERS.map((c, i) => [c.id, { local: localProgress(p, c.id), active: Math.abs(i - current) <= 1 }]),
  ) as Record<ChapterId, { local: number; active: boolean }>;
}
