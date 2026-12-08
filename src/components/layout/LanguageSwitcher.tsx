import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import styles from './LanguageSwitcher.module.css';

export function LanguageSwitcher() {
  const t = useTranslations('nav');
  const current = useLocale();
  return (
    <div className={styles.group} role="group" aria-label={t('language')}>
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href="/"
          locale={locale}
          className={styles.item}
          aria-current={locale === current ? 'true' : undefined}
          hrefLang={locale}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
