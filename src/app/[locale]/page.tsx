import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Nav } from '@/components/layout/Nav';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('hero');

  return (
    <>
      <Nav />
      <main id="top">
        <section className="wrap" style={{ paddingBlock: '64px', textAlign: 'center' }}>
          <h1>{t('title')}</h1>
        </section>
      </main>
    </>
  );
}
