'use client';
import { useLocale, useTranslations } from 'next-intl';
import type { Product } from '@/config/site';
import styles from './story.module.css';

export function ProductCards({ products }: { products: Product[] }) {
  const t = useTranslations('products');
  const locale = useLocale();
  const fmt = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'uz-UZ');
  return (
    <div className={styles.grid}>
      {products.map((p) => {
        const specs: [string, string][] = [];
        if (p.size) specs.push([t('size'), p.size]);
        if (p.thicknessMicron != null) specs.push([t('thickness'), `${p.thicknessMicron} ${t('micron')}`]);
        if (p.minOrder != null) specs.push([t('minOrder'), `${fmt.format(p.minOrder)} ${t('pcs')}`]);
        return (
          <article key={p.id} className={styles.product}>
            <h3>{t(`${p.id}.name`)}</h3>
            <p>{t(`${p.id}.desc`)}</p>
            {specs.length > 0 && (
              <dl className={styles.specs}>
                {specs.map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
        );
      })}
    </div>
  );
}
