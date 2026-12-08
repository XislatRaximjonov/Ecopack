import { describe, it, expect, beforeEach } from 'vitest';
import { approach, useStory } from '@/lib/story/store';

describe('approach', () => {
  it('moves part of the way toward the target without overshooting', () => {
    const v = approach(0.1, 0.2, 1 / 60);
    expect(v).toBeGreaterThan(0.1);
    expect(v).toBeLessThan(0.2);
  });
  it('gets most of the way in half a second', () => {
    let v = 0.1;
    for (let i = 0; i < 30; i++) v = approach(v, 0.2, 1 / 60);
    expect(0.2 - v).toBeLessThan(0.01);
  });
  it('snaps when already very close', () => {
    expect(approach(0.19995, 0.2, 1 / 60)).toBe(0.2);
  });
  it('snaps on a long jump (menu link, "get a quote") instead of fast-forwarding every scene', () => {
    expect(approach(0.05, 0.95, 1 / 60)).toBe(0.95);
  });
  it('does not move when no time passed', () => {
    expect(approach(0.1, 0.2, 0)).toBe(0.1);
  });
});

describe('story store', () => {
  beforeEach(() => useStory.setState({ progress: 0, view: 0 }));
  it('setProgress sets the scroll target; the view catches up through tick', () => {
    useStory.getState().setProgress(0.1);
    expect(useStory.getState().progress).toBe(0.1);
    expect(useStory.getState().view).toBe(0);
    const moving = useStory.getState().tick(1 / 60);
    expect(moving).toBe(true);
    expect(useStory.getState().view).toBeGreaterThan(0);
  });
  it('tick reports done once the view reached the target', () => {
    useStory.getState().setProgress(0.00001);
    expect(useStory.getState().tick(1 / 60)).toBe(false);
    expect(useStory.getState().view).toBe(0.00001);
  });
});
