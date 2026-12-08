import { create } from 'zustand';

/** Time constant of the 3D catching up with the scroll, in seconds. */
const TAU = 0.18;
/** Closer than this the view snaps to the target. */
const EPS = 1e-4;
/** Jumps longer than this (menu links, "get a quote") cut instead of fast-forwarding every scene. */
const JUMP = 0.3;

/** One frame of the view easing toward the scroll target (frame-rate independent). */
export function approach(view: number, target: number, dt: number): number {
  const d = target - view;
  if (Math.abs(d) < EPS || Math.abs(d) > JUMP) return target;
  if (dt <= 0) return view;
  const next = view + d * (1 - Math.exp(-dt / TAU));
  return Math.abs(target - next) < EPS ? target : next;
}

type StoryState = {
  /** Where the scroll is (0..1). */
  progress: number;
  /** What the 3D shows: eases toward progress so the story doesn't rush past. */
  view: number;
  setProgress(p: number): void;
  /** Advances the view by dt seconds; returns true while it is still moving. */
  tick(dt: number): boolean;
};

export const useStory = create<StoryState>((set, get) => ({
  progress: 0,
  view: 0,
  setProgress: (progress) => set({ progress }),
  tick: (dt) => {
    const { view, progress } = get();
    const next = approach(view, progress, dt);
    if (next !== view) set({ view: next });
    return next !== progress;
  },
}));
