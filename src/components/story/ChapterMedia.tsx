'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { useStory } from '@/lib/story/store';
import { usePerf } from '@/lib/perf/usePerf';
import { localProgress } from '@/lib/story/chapters';
import type { MediaItem } from '@/config/site';
import type { ChapterId } from '@/lib/story/chapterIds';
import styles from './story.module.css';

/** Where in the clip to be for a given chapter progress (never exactly the last frame). */
export function videoTimeAt(local: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const t = Math.min(1, Math.max(0, local));
  return Math.min(t * duration, Math.max(0, duration - 0.05));
}

/** Slow zoom-out across the chapter (1.08 → 1). */
export function kenBurnsScale(local: number): number {
  const t = Math.min(1, Math.max(0, local));
  return 1.08 - 0.08 * t;
}

type Props = { chapter: ChapterId; media: MediaItem; locale: 'uz' | 'ru' };

/**
 * A real photo or clip for a chapter. Photos zoom slowly with the scroll; clips are
 * scrubbed by the scroll (muted, no autoplay) and load only when near the screen.
 * The static tier gets the poster only.
 */
export function ChapterMedia({ chapter, media, locale }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const staticTier = usePerf((s) => s.detected && s.tier === 'static');
  const alt = media.alt[locale];
  const showVideo = media.kind === 'video' && !staticTier;

  useEffect(() => {
    const apply = (progress: number) => {
      const local = localProgress(progress, chapter);
      if (frame.current) frame.current.style.transform = `scale(${kenBurnsScale(local)})`;
      const v = video.current;
      if (v && v.readyState >= 1) v.currentTime = videoTimeAt(local, v.duration);
    };
    apply(useStory.getState().progress);
    return useStory.subscribe((s) => apply(s.progress));
  }, [chapter]);

  useEffect(() => {
    const v = video.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && v.preload === 'none') {
          v.preload = 'auto';
          v.load();
        }
      },
      { rootMargin: '100% 0px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [showVideo]);

  return (
    <figure className={styles.media} style={{ aspectRatio: `${media.width} / ${media.height}` }}>
      <div ref={frame} className={styles.mediaFrame}>
        {showVideo && media.kind === 'video' ? (
          <video ref={video} src={media.src} poster={media.poster} muted playsInline preload="none" aria-label={alt} />
        ) : (
          <Image
            src={media.kind === 'video' ? media.poster : media.src}
            alt={alt}
            fill
            sizes="(max-width: 860px) 100vw, 60vw"
          />
        )}
      </div>
    </figure>
  );
}
