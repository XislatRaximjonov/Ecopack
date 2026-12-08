export type Tier = 'high' | 'low' | 'static';
export type Detail = 'full' | 'reduced';

export function decideTier(i: { webgl: boolean; reducedMotion: boolean; gpuTier: 0 | 1 | 2 | 3; isMobile: boolean }): Tier {
  if (!i.webgl || i.reducedMotion || i.gpuTier === 0) return 'static';
  if (i.gpuTier === 1 || (i.isMobile && i.gpuTier < 3)) return 'low';
  return 'high';
}

export const TIER_SETTINGS: Record<Exclude<Tier, 'static'>, { dpr: [number, number]; shadows: boolean; detail: Detail }> = {
  high: { dpr: [1, 2], shadows: true, detail: 'full' },
  low: { dpr: [1, 1], shadows: false, detail: 'reduced' },
};

export function downgradeTier(t: Tier): Tier {
  return t === 'high' ? 'low' : 'static';
}
