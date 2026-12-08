'use client';
import { useStory } from '@/lib/story/store';
import type { Detail } from '@/lib/perf/tier';
import { sceneState } from './world';

export function Scenes({ detail }: { detail: Detail }) {
  const progress = useStory((s) => s.progress);
  const state = sceneState(progress);
  void state;
  void detail;
  return null;
}
