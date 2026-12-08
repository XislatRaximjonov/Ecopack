import { describe, it, expect } from 'vitest';
import uz from '../../messages/uz.json';
import ru from '../../messages/ru.json';

function flatKeys(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    flatKeys(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe('messages', () => {
  it('uz va ru kalitlari bir xil', () => {
    expect(new Set(flatKeys(ru))).toEqual(new Set(flatKeys(uz)));
  });

  it("hech bir qiymat bo'sh emas", () => {
    for (const m of [uz, ru]) {
      const json = JSON.stringify(m);
      expect(json).not.toMatch(/:""/);
    }
  });
});

describe('required keys', () => {
  it.each(['nav.quote', 'nav.process', 'nav.products', 'nav.eco', 'nav.contact', 'hero.title', 'hero.subtitle', 'meta.title', 'meta.description'])(
    '%s exists in both locales',
    (key) => {
      for (const m of [uz, ru]) expect(flatKeys(m)).toContain(key);
    },
  );
});
