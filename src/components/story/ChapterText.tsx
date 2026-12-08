import { useLocale, useTranslations } from 'next-intl';
import type { ChapterId } from '@/lib/story/chapterIds';
import { StaticIllustration } from '@/components/static/StaticStory';
import { ChapterMedia } from './ChapterMedia';
import type { MediaItem } from '@/config/site';
import styles from './story.module.css';

type Props = { id: Exclude<ChapterId, 'intro'>; minVh: number; children?: React.ReactNode; wide?: boolean; media?: MediaItem };

export function ChapterText({ id, minVh, children, wide, media }: Props) {
  const t = useTranslations(`chapters.${id}`);
  const locale = useLocale() as 'uz' | 'ru';
  const figure = media ? <ChapterMedia chapter={id} media={media} locale={locale} /> : null;
  const text = (
    <>
      <span className={styles.label}>{t('label')}</span>
      <h2 id={`${id}-title`} className={styles.title}>{t('title')}</h2>
      <p className={styles.body}>{t('body')}</p>
      {!media && <StaticIllustration chapter={id} />}
    </>
  );
  return (
    <section id={id} data-chapter={id} className={styles.chapter} style={{ minHeight: `${minVh}vh` }} aria-labelledby={`${id}-title`}>
      <div className={wide ? 'wrap' : `wrap ${styles.sticky}`}>
        {wide ? (
          <div className={styles.stack}>
            <div className={styles.card}>{text}</div>
            {figure}
            {children}
          </div>
        ) : figure ? (
          <div className={styles.withMedia}>
            <div className={styles.card}>
              {text}
              {children}
            </div>
            {figure}
          </div>
        ) : (
          <div className={styles.card}>
            {text}
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
