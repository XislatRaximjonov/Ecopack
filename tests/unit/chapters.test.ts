import { describe, it, expect } from 'vitest';
import { CHAPTERS, chapterAt, localProgress } from '@/lib/story/chapters';

describe('CHAPTERS', () => {
  it('matches the spec ranges exactly', () => {
    expect(CHAPTERS).toEqual([
      { id: 'intro', start: 0, end: 0.1 },
      { id: 'quality', start: 0.1, end: 0.2 },
      { id: 'production', start: 0.2, end: 0.35 },
      { id: 'cutting', start: 0.35, end: 0.45 },
      { id: 'logo', start: 0.45, end: 0.6 },
      { id: 'products', start: 0.6, end: 0.72 },
      { id: 'eco', start: 0.72, end: 0.85 },
      { id: 'closing', start: 0.85, end: 1 },
    ]);
  });
  it('is contiguous and ends at 1', () => {
    for (let i = 1; i < CHAPTERS.length; i++) expect(CHAPTERS[i].start).toBe(CHAPTERS[i - 1].end);
    expect(CHAPTERS.at(-1)!.end).toBe(1);
  });
});

describe('chapterAt', () => {
  it.each([
    [0, 'intro'], [0.1, 'quality'], [0.5, 'logo'], [1, 'closing'],
    [-1, 'intro'], [2, 'closing'], [Number.NaN, 'intro'],
  ] as const)('%s → %s', (p, id) => expect(chapterAt(p)).toBe(id));
});

describe('localProgress', () => {
  it('is 0.5 in the middle of logo', () => expect(localProgress(0.525, 'logo')).toBeCloseTo(0.5));
  it('is 1 after the chapter', () => expect(localProgress(0.9, 'logo')).toBe(1));
  it('is 0 before the chapter', () => expect(localProgress(0.1, 'logo')).toBe(0));
  it('is 0 for NaN', () => expect(localProgress(Number.NaN, 'logo')).toBe(0));
});

import { progressFromLayout } from '@/lib/story/chapters';

describe('progressFromLayout', () => {
  const sections = [
    { id: 'intro', top: 0, bottom: 100 },
    { id: 'quality', top: 100, bottom: 300 },
    { id: 'production', top: 300, bottom: 400 },
    { id: 'cutting', top: 400, bottom: 500 },
    { id: 'logo', top: 500, bottom: 600 },
    { id: 'products', top: 600, bottom: 700 },
    { id: 'eco', top: 700, bottom: 800 },
    { id: 'closing', top: 800, bottom: 2000 },
  ] as const;
  it('maps a line inside a section onto that chapter range', () => {
    expect(progressFromLayout(200, sections)).toBeCloseTo(0.15);
  });
  it('a very tall closing section still spans 0.85..1', () => {
    expect(progressFromLayout(1400, sections)).toBeCloseTo(0.925);
  });
  it('clamps above and below', () => {
    expect(progressFromLayout(-50, sections)).toBe(0);
    expect(progressFromLayout(5000, sections)).toBe(1);
  });
  it('returns 0 with no sections', () => expect(progressFromLayout(10, [])).toBe(0));
});
