/**
 * Saytdagi barcha faktlar shu yerda. Bo'sh qoldirilgan maydon saytda ko'rsatilmaydi:
 * hech qachon taxminiy yoki to'qilgan qiymat yozmang.
 */
export type ProductId = 'restaurant' | 'office' | 'wholesale';

export type Product = {
  id: ProductId;
  /** Masalan: "30×50 sm" */
  size?: string;
  thicknessMicron?: number;
  minOrder?: number;
};

/** Chapters that can show real photos/video instead of their 3D scene. */
export type MediaChapter = 'intro' | 'production' | 'cutting' | 'products' | 'closing';

/** A real photo or short clip. Files go in public/media/; alt text in both languages. */
export type MediaItem =
  | { kind: 'image'; src: string; width: number; height: number; alt: { uz: string; ru: string } }
  | { kind: 'video'; src: string; poster: string; width: number; height: number; alt: { uz: string; ru: string } };

export type MediaMap = Partial<Record<MediaChapter, MediaItem>>;

/** Chapters with real media; their 3D scene is hidden. */
export function mediaChapters(media: MediaMap): Set<MediaChapter> {
  return new Set(Object.keys(media) as MediaChapter[]);
}

export type StatKey = 'clients' | 'monthly' | 'years';

export type SiteConfig = {
  phone?: string;
  address?: string;
  /** Telegram username, @ belgisisiz */
  telegram?: string;
  stats: { labelKey: StatKey; value: string }[];
  products: Product[];
  logoSamples: string[];
  /** Real photos/video per chapter. Empty = the 3D scene is shown. */
  media: MediaMap;
  seriesLabel?: string;
  originCountry?: string;
};

export const site: SiteConfig = {
  phone: undefined,
  address: undefined,
  telegram: undefined,
  stats: [],
  products: [{ id: 'restaurant' }, { id: 'office' }, { id: 'wholesale' }],
  logoSamples: ['/logo-samples/restaurant.svg', '/logo-samples/office.svg', '/logo-samples/shop.svg'],
  seriesLabel: undefined,
  originCountry: undefined,
  // Example (file in public/media/):
  // production: { kind: 'video', src: '/media/line.mp4', poster: '/media/line.jpg', width: 1600, height: 900,
  //               alt: { uz: 'Ekstruder plyonka chiqarmoqda', ru: 'Экструдер выпускает плёнку' } },
  media: {},
};
