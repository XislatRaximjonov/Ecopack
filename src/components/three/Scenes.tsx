'use client';
import { Suspense } from 'react';
import { useTexture } from '@react-three/drei';
import { mediaChapters, site } from '@/config/site';
import { useStory } from '@/lib/story/store';
import type { Detail } from '@/lib/perf/tier';
import { sceneState } from './world';
import { Intro } from './scenes/Intro';
import { Quality } from './scenes/Quality';
import { Extruder } from './scenes/Extruder';
import { Cutter } from './scenes/Cutter';
import { Bag } from './scenes/Bag';
import { Products } from './scenes/Products';
import { Recycle } from './scenes/Recycle';
import { Delivery } from './scenes/Delivery';

for (const url of site.logoSamples) useTexture.preload(url);

/** Chapters showing real photos/video don't draw their 3D stand-in. */
const real = mediaChapters(site.media);

export function Scenes({ detail }: { detail: Detail }) {
  const view = useStory((s) => s.view);
  const s = sceneState(view);
  return (
    <>
      {!real.has('intro') && <Intro {...s.intro} detail={detail} />}
      <Quality {...s.quality} detail={detail} />
      {!real.has('production') && <Extruder {...s.production} detail={detail} />}
      {!real.has('cutting') && <Cutter {...s.cutting} detail={detail} />}
      <Suspense fallback={null}>
        <Bag
          {...s.logo}
          detail={detail}
          logos={site.logoSamples}
          form={s.logo.local > 0 ? 1 : Math.max(0, (s.cutting.local - 0.6) / 0.4)}
        />
      </Suspense>
      {!real.has('products') && <Products {...s.products} detail={detail} />}
      <Recycle {...s.eco} detail={detail} />
      {!real.has('closing') && <Delivery {...s.closing} detail={detail} />}
    </>
  );
}
