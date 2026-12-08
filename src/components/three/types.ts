import type { Detail } from '@/lib/perf/tier';

export type SceneProps = { local: number; active: boolean; detail: Detail };

export const COLORS = {
  ink: '#0E2A2E',
  accent: '#1F9D63',
  panel: '#DFF1F0',
  line: '#8CCFC9',
  road: '#C9E6E3',
  ground: '#F3F9F9',
  white: '#FFFFFF',
  film: '#BFE3E0',
} as const;
