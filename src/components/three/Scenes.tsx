'use client';
import { useStory } from '@/lib/story/store';
import type { Detail } from '@/lib/perf/tier';
import { sceneState } from './world';
import { Intro } from './scenes/Intro';
import { Quality } from './scenes/Quality';
import { Extruder } from './scenes/Extruder';
import { Cutter } from './scenes/Cutter';

export function Scenes({ detail }: { detail: Detail }) {
  const progress = useStory((s) => s.progress);
  const s = sceneState(progress);
  return (
    <>
      <Intro {...s.intro} detail={detail} />
      <Quality {...s.quality} detail={detail} />
      <Extruder {...s.production} detail={detail} />
      <Cutter {...s.cutting} detail={detail} />
    </>
  );
}
