import { CHAPTER_IDS, type ChapterId } from './chapterIds';

export { CHAPTER_IDS, type ChapterId };

export const CHAPTERS: readonly { id: ChapterId; start: number; end: number }[] = [
  { id: 'intro', start: 0, end: 0.1 },
  { id: 'quality', start: 0.1, end: 0.2 },
  { id: 'production', start: 0.2, end: 0.35 },
  { id: 'cutting', start: 0.35, end: 0.45 },
  { id: 'logo', start: 0.45, end: 0.6 },
  { id: 'products', start: 0.6, end: 0.72 },
  { id: 'eco', start: 0.72, end: 0.85 },
  { id: 'closing', start: 0.85, end: 1 },
];

const clamp01 = (p: number) => (Number.isNaN(p) ? 0 : Math.min(1, Math.max(0, p)));

export function chapterAt(p: number): ChapterId {
  const v = clamp01(p);
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (v >= CHAPTERS[i].start) return CHAPTERS[i].id;
  return 'intro';
}

export function localProgress(p: number, id: ChapterId): number {
  const c = CHAPTERS.find((x) => x.id === id)!;
  return clamp01((clamp01(p) - c.start) / (c.end - c.start));
}

/**
 * Global progress from where a reference line sits among the rendered sections,
 * so the 3D timeline stays aligned with the text whatever each section's height.
 */
export function progressFromLayout(
  line: number,
  sections: readonly { id: string; top: number; bottom: number }[],
): number {
  if (sections.length === 0) return 0;
  if (line <= sections[0].top) return 0;
  for (const s of sections) {
    if (line < s.bottom) {
      const c = CHAPTERS.find((x) => x.id === s.id);
      if (!c) return 0;
      const local = (line - s.top) / Math.max(1, s.bottom - s.top);
      return clamp01(c.start + clamp01(local) * (c.end - c.start));
    }
  }
  return 1;
}
