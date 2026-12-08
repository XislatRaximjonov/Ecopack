import { useTranslations } from 'next-intl';
import styles from './story.module.css';

const KEYS = ['clean', 'noMix', 'recyclable'] as const;

export function EcoBlock() {
  const t = useTranslations('chapters.eco.points');
  return (
    <ul className={styles.points}>
      {KEYS.map((k) => (
        <li key={k}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {t(k)}
        </li>
      ))}
    </ul>
  );
}
