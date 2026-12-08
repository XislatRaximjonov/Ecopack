import { useTranslations } from 'next-intl';
import styles from '@/components/story/story.module.css';

export function Footer() {
  const t = useTranslations('footer');
  return (
    <footer className={styles.footer}>
      <div className="wrap">© {new Date().getFullYear()} EcoPack. {t('rights')}</div>
    </footer>
  );
}
