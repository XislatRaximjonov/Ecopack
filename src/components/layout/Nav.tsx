import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from './LanguageSwitcher';
import styles from './Nav.module.css';

export function Nav() {
  const t = useTranslations('nav');
  return (
    <nav className={styles.nav} aria-label={t('label')}>
      <div className={`wrap ${styles.inner}`}>
        <a href="#top" className={styles.logo} aria-label={t('logoAlt')}>
          Eco<span>Pack</span>
        </a>
        <ul className={styles.links}>
          <li><a href="#production">{t('process')}</a></li>
          <li><a href="#products">{t('products')}</a></li>
          <li><a href="#eco">{t('eco')}</a></li>
          <li><a href="#contact">{t('contact')}</a></li>
        </ul>
        <div className={styles.right}>
          <LanguageSwitcher />
          <a href="#quote" className={`btn btn-dark ${styles.quote}`}>{t('quote')}</a>
        </div>
      </div>
    </nav>
  );
}
