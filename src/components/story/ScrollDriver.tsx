'use client';
import { useEffect } from 'react';
import { progressFromLayout } from '@/lib/story/chapters';
import { useStory } from '@/lib/story/store';

/**
 * Writes scroll progress (0..1) into the story store. The reference line slides from the
 * top of the viewport (at the top of the page) to its bottom (at the end), so progress
 * is exactly 0 on load and exactly 1 at the bottom.
 */
export function ScrollDriver() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_E2E === '1') (window as unknown as { __story: typeof useStory }).__story = useStory;

    let frame = 0;
    let layout: { id: string; top: number; bottom: number }[] = [];
    const measure = () => {
      layout = [...document.querySelectorAll<HTMLElement>('section[data-chapter]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.dataset.chapter!, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
      });
    };
    const update = () => {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const f = Math.min(1, window.scrollY / max);
      const line = window.scrollY + window.innerHeight * f;
      useStory.getState().setProgress(f >= 0.999 ? 1 : progressFromLayout(line, layout));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
