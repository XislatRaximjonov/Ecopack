import { useLocale, useTranslations } from 'next-intl';
import { StaticIllustration } from '@/components/static/StaticStory';
import { ChapterMedia } from './ChapterMedia';
import type { MediaItem } from '@/config/site';
import styles from './story.module.css';

export function Hero({ media }: { media?: MediaItem }) {
  const t = useTranslations('hero');
  const locale = useLocale() as 'uz' | 'ru';
  const c = useTranslations('chapters.intro');
  return (
    <section id="intro" data-chapter="intro" aria-labelledby="hero-title">
      <div className={`wrap ${styles.hero}`}>
        <div className={styles.heroText}>
          <span className={styles.eyebrow}>{t('eyebrow')}</span>
          <h1 id="hero-title" className={styles.heroTitle}>{t('title')}</h1>
          <p className={styles.heroSub}>{t('subtitle')}</p>
          <div className={styles.heroCtas}>
            <a href="#quote" className="btn btn-primary">{t('cta')}</a>
            <a href="#quality" className={`btn ${styles.btnGhost}`}>{t('secondary')} ↓</a>
          </div>
        </div>
        <p className={styles.heroCaption}>
          <strong>{c('label')}:</strong> {c('title')}
        </p>
        {media ? (
          <div className={styles.heroMedia}>
            <ChapterMedia chapter="intro" media={media} locale={locale} />
          </div>
        ) : (
          <div className={styles.heroArt}>
            <StaticIllustration chapter="intro" />
          </div>
        )}
      </div>
    </section>
  );
}
