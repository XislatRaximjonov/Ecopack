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

export type StatKey = 'clients' | 'monthly' | 'years';

export type SiteConfig = {
  phone?: string;
  address?: string;
  /** Telegram username, @ belgisisiz */
  telegram?: string;
  stats: { labelKey: StatKey; value: string }[];
  products: Product[];
  logoSamples: string[];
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
};
