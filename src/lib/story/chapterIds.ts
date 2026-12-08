export const CHAPTER_IDS = ['intro', 'quality', 'production', 'cutting', 'logo', 'products', 'eco', 'closing'] as const;
export type ChapterId = (typeof CHAPTER_IDS)[number];
