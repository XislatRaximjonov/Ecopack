import { useTranslations } from 'next-intl';
import type { SiteConfig } from '@/config/site';
import { StaticIllustration } from '@/components/static/StaticStory';
import styles from './story.module.css';

type Props = {
  stats: SiteConfig['stats'];
  phone?: string;
  address?: string;
  telegram?: string;
  form?: React.ReactNode;
};

export function ClosingBlock({ stats, phone, address, telegram, form }: Props) {
  const t = useTranslations('closing');
  const c = useTranslations('chapters.closing');
  const hasContact = Boolean(phone || address || telegram);
  return (
    <div className={styles.closing}>
      <div className={styles.stack}>
        <div className={styles.card} style={{ maxWidth: 'none' }}>
          <span className={styles.label}>{c('label')}</span>
          <h2 id="closing-title" className={styles.title}>{c('title')}</h2>
          <p className={styles.body}>{c('body')}</p>
          <StaticIllustration chapter="closing" />
        </div>
        {stats.length > 0 && (
          <div className={styles.card} style={{ maxWidth: 'none' }}>
            <h3>{t('statsTitle')}</h3>
            <dl className={styles.stats} data-testid="stats">
              {stats.map((s) => (
                <div key={s.labelKey}>
                  <dt>{t(`stats.${s.labelKey}`)}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <div id="contact" className={styles.card} style={{ maxWidth: 'none' }}>
          <h3>{t('contactTitle')}</h3>
          {hasContact && (
            <div className={styles.contact}>
              {phone && (
                <span>
                  {t('phone')}: <a href={`tel:${phone}`}>{phone}</a>
                </span>
              )}
              {telegram && (
                <span>
                  {t('telegram')}: <a href={`https://t.me/${telegram}`} rel="noopener">@{telegram}</a>
                </span>
              )}
              {address && (
                <span>
                  {t('address')}: {address}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <div id="quote" className={styles.quote}>
        <h3>{t('quoteTitle')}</h3>
        {form}
      </div>
    </div>
  );
}
