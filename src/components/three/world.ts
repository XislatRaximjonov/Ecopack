import { CHAPTERS, chapterAt, localProgress, type ChapterId } from '@/lib/story/chapters';

export type Vec3 = [number, number, number];

/** Each chapter's scene sits on its own spot along the X axis. */
export const SCENE_X: Record<ChapterId, number> = {
  intro: 0,
  quality: 24,
  production: 48,
  cutting: 72,
  logo: 96,
  products: 120,
  eco: 144,
  closing: 168,
};

/** Where the finished bag appears at the end of cutting and is printed on in logo. */
export const BAG_ANCHOR: Vec3 = [SCENE_X.logo - 6, 1.6, 0];

/** Every shot is pulled back along its view line by this much (wide framing). */
export const PULL_BACK = 1.4;

const key = (x: number, pos: Vec3, look: Vec3) => ({
  pos: [
    x + look[0] + (pos[0] - look[0]) * PULL_BACK,
    look[1] + (pos[1] - look[1]) * PULL_BACK,
    look[2] + (pos[2] - look[2]) * PULL_BACK,
  ] as Vec3,
  look: [x + look[0], look[1], look[2]] as Vec3,
});

export const CAMERA_KEYS: Record<ChapterId, { pos: Vec3; look: Vec3 }> = {
  intro: key(SCENE_X.intro, [1.5, 4.6, 16], [1.5, 1.4, 0]),
  quality: key(SCENE_X.quality, [0, 3.8, 11.5], [0, 1.5, 0]),
  production: key(SCENE_X.production, [0, 4, 11], [0, 1.4, 0]),
  cutting: key(SCENE_X.cutting, [-4.5, 4.4, 8.5], [-0.6, 1.1, 0]),
  logo: key(SCENE_X.logo, [-6, 2.2, 6.5], [-6, 1.8, 0]),
  products: key(SCENE_X.products, [0, 3.2, 10], [0, 1.3, 0]),
  eco: key(SCENE_X.eco, [0, 3, 9], [0, 1.6, 0]),
  closing: key(SCENE_X.closing, [0, 5, 16], [0, 0.8, 0]),
};

/** Share of each chapter (at both ends) spent moving; the middle holds the camera still. */
const EDGE = 0.18;
const holds = CHAPTERS.map((c) => ({
  id: c.id,
  from: c.start + (c.end - c.start) * EDGE,
  to: c.end - (c.end - c.start) * EDGE,
}));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Which two chapter keys apply at p, and how far between them (0 = a, 1 = b). */
function chapterBlend(p: number): { a: ChapterId; b: ChapterId; t: number } {
  const v = Number.isNaN(p) ? 0 : p;
  for (let i = 0; i < holds.length; i++) {
    const h = holds[i];
    if (v <= h.to) {
      if (i === 0 || v >= h.from) return { a: h.id, b: h.id, t: 0 };
      const prev = holds[i - 1];
      return { a: prev.id, b: h.id, t: smooth((v - prev.to) / (h.from - prev.to)) };
    }
  }
  const last = holds[holds.length - 1].id;
  return { a: last, b: last, t: 0 };
}

/**
 * Camera is a pure function of progress, so jumps and fast scrolls can't desync it.
 * It holds on a chapter's key through the chapter's middle and moves across boundaries.
 */
export function cameraAt(p: number): { pos: Vec3; look: Vec3 } {
  const { a, b, t } = chapterBlend(p);
  if (a === b) return CAMERA_KEYS[a];
  const ka = CAMERA_KEYS[a];
  const kb = CAMERA_KEYS[b];
  return { pos: lerp3(ka.pos, kb.pos, t), look: lerp3(ka.look, kb.look, t) };
}

type Shift = { x: number; y: number };
const NONE: Shift = { x: 0, y: 0 };
/** Where the picture moves (share of screen) so the HTML text doesn't cover it. */
const SHIFT_WIDE: Record<ChapterId, Shift> = {
  intro: NONE,
  quality: { x: 0.2, y: 0 },
  production: { x: 0.2, y: 0 },
  cutting: { x: 0.2, y: 0 },
  logo: { x: 0.2, y: 0 },
  products: { x: 0, y: 0.22 },
  eco: { x: 0.2, y: 0 },
  closing: NONE,
};
const SHIFT_NARROW: Record<ChapterId, Shift> = {
  intro: NONE,
  quality: { x: 0, y: -0.22 },
  production: { x: 0, y: -0.22 },
  cutting: { x: 0, y: -0.22 },
  logo: { x: 0, y: -0.22 },
  products: { x: 0, y: 0.18 },
  eco: { x: 0, y: -0.28 },
  closing: NONE,
};

/**
 * Lens shift for the current frame: text cards sit left on wide screens and at the
 * bottom on phones, so the picture moves right or up; at the top it sits under the hero.
 */
export function frameShift(p: number, aspect: number): Shift {
  const table = aspect >= 1 ? SHIFT_WIDE : SHIFT_NARROW;
  const { a, b, t } = chapterBlend(p);
  const sa = table[a];
  const sb = table[b];
  return { x: sa.x + (sb.x - sa.x) * t, y: sa.y + (sb.y - sa.y) * t + lensShift(p) };
}

export function sceneState(p: number): Record<ChapterId, { local: number; active: boolean }> {
  const current = CHAPTERS.findIndex((c) => c.id === chapterAt(p));
  return Object.fromEntries(
    CHAPTERS.map((c, i) => [c.id, { local: localProgress(p, c.id), active: Math.abs(i - current) <= 1 }]),
  ) as Record<ChapterId, { local: number; active: boolean }>;
}

/** Aspect ratio the camera keys were framed for. */
export const DESIGN_ASPECT = 1.6;

/**
 * How far to pull the camera back along its view line on narrow (portrait) screens so
 * that at least 80% of the desktop framing width stays visible. Capped at 3×.
 */
export function distanceScale(aspect: number): number {
  if (!(aspect > 0) || aspect >= DESIGN_ASPECT) return 1;
  return Math.min(3, Math.max(1, (0.8 * DESIGN_ASPECT) / aspect));
}

/** How far (share of screen height) the intro picture is pushed down, below the hero text. */
const HERO_SHIFT = 0.32;

/**
 * Vertical lens shift: at the top of the page the scene is drawn lower so the hero text
 * sits on clean white above it; it recentres as the text scrolls away during the intro.
 */
export function lensShift(p: number): number {
  const intro = CHAPTERS.find((c) => c.id === 'intro')!;
  const t = Math.min(1, Math.max(0, ((Number.isNaN(p) ? 0 : p) - intro.start) / (intro.end - intro.start)));
  const fade = Math.min(1, Math.max(0, (t - 0.25) / 0.75));
  const k = 1 - fade * fade * (3 - 2 * fade);
  return k < 1e-6 ? 0 : HERO_SHIFT * k;
}
