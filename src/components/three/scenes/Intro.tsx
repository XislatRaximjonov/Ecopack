'use client';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { site } from '@/config/site';
import { SCENE_X } from '../world';
import type { SceneProps } from '../types';
import { Truck } from './Truck';
import { Factory } from './Factory';

const ease = (t: number) => 1 - (1 - t) ** 3;

export function Intro({ local, active, detail }: SceneProps) {
  const t = useTranslations('scenes');
  const lines = useMemo(() => {
    const second = [site.seriesLabel && `${t('series')} ${site.seriesLabel}`, site.originCountry].filter(Boolean).join(' · ');
    return second ? [t('truckLabel'), second] : [t('truckLabel')];
  }, [t]);
  if (!active) return null;
  const x0 = SCENE_X.intro;
  const truckX = x0 - 9 + ease(local) * 10;
  return (
    <group>
      <Truck variant="import" x={truckX} lines={lines} detail={detail} shadows={detail === 'full'} />
      <Factory x={x0 + 6.5} shadows={detail === 'full'} />
    </group>
  );
}
