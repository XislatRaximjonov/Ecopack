import { useTranslations } from 'next-intl';
import type { ChapterId } from '@/lib/story/chapterIds';
import { StaticIllustration } from '@/components/static/StaticStory';
import styles from './story.module.css';

type Props = { id: Exclude<ChapterId, 'intro'>; minVh: number; children?: React.ReactNode; wide?: boolean };

export function ChapterText({ id, minVh, children, wide }: Props) {
  const t = useTranslations(`chapters.${id}`);
  const text = (
    <>
      <span className={styles.label}>{t('label')}</span>
      <h2 id={`${id}-title`} className={styles.title}>{t('title')}</h2>
      <p className={styles.body}>{t('body')}</p>
      <StaticIllustration chapter={id} />
    </>
  );
  return (
    <section id={id} data-chapter={id} className={styles.chapter} style={{ minHeight: `${minVh}vh` }} aria-labelledby={`${id}-title`}>
      <div className={wide ? 'wrap' : `wrap ${styles.sticky}`}>
        {wide ? (
          <div className={styles.stack}>
            <div className={styles.card}>{text}</div>
            {children}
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
