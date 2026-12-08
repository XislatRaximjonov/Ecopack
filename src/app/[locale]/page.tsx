import { setRequestLocale } from 'next-intl/server';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/story/Hero';
import { ChapterText } from '@/components/story/ChapterText';
import { ProductCards } from '@/components/story/ProductCards';
import { EcoBlock } from '@/components/story/EcoBlock';
import { ClosingBlock } from '@/components/story/ClosingBlock';
import { site } from '@/config/site';
import { ScrollDriver } from '@/components/story/ScrollDriver';
import { ExperienceLoader } from '@/components/three/ExperienceLoader';
import { QuoteForm } from '@/components/quote/QuoteForm';
import styles from '@/components/story/story.module.css';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <ScrollDriver />
      <ExperienceLoader />
      <Nav />
      <main id="top" className={styles.main}>
        <Hero />
        <ChapterText id="quality" minVh={160} />
        <ChapterText id="production" minVh={240} />
        <ChapterText id="cutting" minVh={160} />
        <ChapterText id="logo" minVh={240} />
        <ChapterText id="products" minVh={190} wide>
          <ProductCards products={site.products} />
        </ChapterText>
        <ChapterText id="eco" minVh={210}>
          <EcoBlock />
        </ChapterText>
        <section id="closing" data-chapter="closing" className={styles.chapter} style={{ minHeight: '150vh' }} aria-labelledby="closing-title">
          <div className="wrap">
            <ClosingBlock stats={site.stats} phone={site.phone} address={site.address} telegram={site.telegram} form={<QuoteForm phone={site.phone} />} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
