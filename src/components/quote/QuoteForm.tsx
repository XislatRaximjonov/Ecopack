'use client';
import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CUSTOMER_TYPES } from '@/lib/quote/schema';
import styles from './QuoteForm.module.css';

type Status = 'idle' | 'sending' | 'success' | 'error';
type ErrorKind = 'delivery' | 'rate' | 'invalid';
const FIELD_KEYS = ['name', 'phone', 'customerType'] as const;
type FieldKey = (typeof FIELD_KEYS)[number];

export function QuoteForm({ phone }: { phone?: string }) {
  const t = useTranslations('quote');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<ErrorKind | null>(null);
  const [invalid, setInvalid] = useState<FieldKey[]>([]);
  const busy = useRef(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const body = { ...data, locale };
    setStatus('sending');
    setError(null);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        form.reset();
        setInvalid([]);
        setStatus('success');
        return;
      }
      if (res.status === 400) {
        const j = (await res.json().catch(() => ({}))) as { fields?: string[] };
        setInvalid(FIELD_KEYS.filter((k) => j.fields?.includes(k)));
        setError('invalid');
      } else {
        setError(res.status === 429 ? 'rate' : 'delivery');
      }
      setStatus('error');
    } catch {
      setError('delivery');
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }

  const sending = status === 'sending';
  const fieldProps = (k: FieldKey) => ({
    'aria-invalid': invalid.includes(k) ? (true as const) : undefined,
    'aria-describedby': invalid.includes(k) ? `q-${k}-err` : undefined,
  });
  const fieldError = (k: FieldKey) =>
    invalid.includes(k) ? <span id={`q-${k}-err`} className={styles.err}>{t(`fieldErrors.${k}`)}</span> : null;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <p className={styles.intro}>{t('intro')}</p>

      <div className={styles.field}>
        <label htmlFor="q-name">{t('name')}</label>
        <input id="q-name" name="name" className={styles.input} autoComplete="name" maxLength={100} required {...fieldProps('name')} />
        {fieldError('name')}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="q-phone">{t('phone')}</label>
          <input id="q-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={t('phonePlaceholder')} className={styles.input} required {...fieldProps('phone')} />
          {fieldError('phone')}
        </div>
        <div className={styles.field}>
          <label htmlFor="q-type">{t('type')}</label>
          <select id="q-type" name="customerType" className={styles.input} defaultValue="" required {...fieldProps('customerType')}>
            <option value="" disabled>—</option>
            {CUSTOMER_TYPES.map((c) => (
              <option key={c} value={c}>{t(`types.${c}`)}</option>
            ))}
          </select>
          {fieldError('customerType')}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="q-volume">
          {t('volume')} <span className={styles.opt}>({t('optional')})</span>
        </label>
        <input id="q-volume" name="volume" className={styles.input} placeholder={t('volumePlaceholder')} maxLength={100} />
      </div>

      <div className={styles.field}>
        <label htmlFor="q-comment">
          {t('comment')} <span className={styles.opt}>({t('optional')})</span>
        </label>
        <textarea id="q-comment" name="comment" className={styles.input} maxLength={1000} />
      </div>

      <div className={styles.hp} aria-hidden="true">
        <label htmlFor="q-website">{t('honeypot')}</label>
        <input id="q-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' && error && (
        <div role="alert" className={styles.alert}>
          {error === 'delivery' && phone ? (
            t.rich('errorDelivery', { phone, tel: (chunks) => <a href={`tel:${phone}`}>{chunks}</a> })
          ) : error === 'delivery' ? (
            t('errorDeliveryNoPhone')
          ) : error === 'rate' ? (
            t('errorRate')
          ) : (
            t('errorInvalid')
          )}
        </div>
      )}
      {status === 'success' && (
        <p role="status" className={styles.ok}>{t('success')}</p>
      )}

      <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={sending}>
        {sending ? t('sending') : t('submit')}
      </button>
    </form>
  );
}
