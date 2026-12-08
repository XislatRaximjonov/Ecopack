import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChapterMedia, kenBurnsScale, videoTimeAt } from '@/components/story/ChapterMedia';
import { usePerf } from '@/lib/perf/usePerf';
import { mediaChapters, type MediaItem } from '@/config/site';

const photo: MediaItem = { kind: 'image', src: '/media/line.jpg', width: 1600, height: 1000, alt: { uz: 'Liniya', ru: 'Линия' } };
const clip: MediaItem = { kind: 'video', src: '/media/line.mp4', poster: '/media/line.jpg', width: 1600, height: 900, alt: { uz: 'Liniya', ru: 'Линия' } };

describe('ChapterMedia', () => {
  beforeEach(() => usePerf.setState({ tier: 'high', detected: true }));

  it('shows a photo with the alt text in the page language', () => {
    render(<ChapterMedia chapter="production" media={photo} locale="ru" />);
    expect(screen.getByRole('img', { name: 'Линия' })).toBeInTheDocument();
  });

  it('renders a muted inline video that loads nothing until it is near the screen', () => {
    const { container } = render(<ChapterMedia chapter="production" media={clip} locale="uz" />);
    const v = container.querySelector('video')!;
    expect(v).not.toBeNull();
    expect(v.muted).toBe(true);
    expect(v.hasAttribute('playsinline')).toBe(true);
    expect(v.getAttribute('preload')).toBe('none');
    expect(v.getAttribute('poster')).toBe('/media/line.jpg');
    expect(v.hasAttribute('autoplay')).toBe(false);
    expect(v.getAttribute('aria-label')).toBe('Liniya');
  });

  it('on the static tier shows only the poster image, no video', () => {
    usePerf.setState({ tier: 'static', detected: true });
    const { container } = render(<ChapterMedia chapter="production" media={clip} locale="uz" />);
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('img', { name: 'Liniya' })).toBeInTheDocument();
  });
});

describe('videoTimeAt', () => {
  it('maps chapter progress onto the clip, clamped', () => {
    expect(videoTimeAt(0.5, 10)).toBeCloseTo(5);
    expect(videoTimeAt(-1, 10)).toBe(0);
    expect(videoTimeAt(2, 10)).toBeLessThan(10);
  });
  it('is 0 while the duration is unknown', () => {
    expect(videoTimeAt(0.5, NaN)).toBe(0);
    expect(videoTimeAt(0.5, 0)).toBe(0);
  });
});

describe('kenBurnsScale', () => {
  it('slowly zooms out from 1.08 to 1 across the chapter', () => {
    expect(kenBurnsScale(0)).toBeCloseTo(1.08);
    expect(kenBurnsScale(1)).toBeCloseTo(1);
    expect(kenBurnsScale(0.5)).toBeLessThan(1.08);
    expect(kenBurnsScale(0.5)).toBeGreaterThan(1);
  });
});

describe('mediaChapters', () => {
  it('lists the chapters that have real media (their 3D scene is then hidden)', () => {
    expect(mediaChapters({ production: photo })).toEqual(new Set(['production']));
    expect(mediaChapters({})).toEqual(new Set());
  });
});

describe('ChapterText with media', () => {
  it('shows the photo next to the text when the chapter has media', async () => {
    const { renderIntl } = await import('../utils/intl');
    const { ChapterText } = await import('@/components/story/ChapterText');
    renderIntl(<ChapterText id="production" minVh={100} media={photo} />);
    expect(screen.getByRole('img', { name: 'Liniya' })).toBeInTheDocument();
  });
  it('shows no media frame without media', async () => {
    const { renderIntl } = await import('../utils/intl');
    const { ChapterText } = await import('@/components/story/ChapterText');
    const { container } = renderIntl(<ChapterText id="production" minVh={100} />);
    expect(container.querySelector('figure')).toBeNull();
  });
});
