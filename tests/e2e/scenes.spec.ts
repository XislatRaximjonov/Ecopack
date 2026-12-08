import { test, expect } from '@playwright/test';
import { openWith3D, shotAt, diffRatio } from './helpers/scene';

test.describe.configure({ mode: 'serial' });

test('intro and quality scenes draw something and move', async ({ page }) => {
  const errors = await openWith3D(page);
  const a = await shotAt(page, 0.02);
  const b = await shotAt(page, 0.08);
  const c = await shotAt(page, 0.15);
  for (const s of [a, b, c]) expect(s.darkRatio).toBeGreaterThan(0.01);
  expect(diffRatio(a.buf, b.buf)).toBeGreaterThan(0.01);
  expect(c.accentRatio).toBeGreaterThan(0.002);
  expect(errors).toEqual([]);
});

test('production and cutting scenes draw something and move', async ({ page }) => {
  const errors = await openWith3D(page);
  const a = await shotAt(page, 0.24);
  const b = await shotAt(page, 0.32);
  const c = await shotAt(page, 0.4);
  for (const s of [a, b, c]) expect(s.darkRatio).toBeGreaterThan(0.01);
  expect(diffRatio(a.buf, b.buf)).toBeGreaterThan(0.005);
  expect(errors).toEqual([]);
});

test('logo moment prints a different logo later in the chapter', async ({ page }) => {
  const errors = await openWith3D(page);
  const a = await shotAt(page, 0.47);
  const b = await shotAt(page, 0.57);
  for (const s of [a, b]) expect(s.darkRatio).toBeGreaterThan(0.01);
  expect(diffRatio(a.buf, b.buf)).toBeGreaterThan(0.01);
  expect(errors).toEqual([]);
});

test('products, eco and delivery scenes draw something', async ({ page }) => {
  const errors = await openWith3D(page);
  const a = await shotAt(page, 0.66);
  const b = await shotAt(page, 0.78);
  const c = await shotAt(page, 0.95);
  for (const s of [a, b, c]) expect(s.darkRatio).toBeGreaterThan(0.01);
  expect(errors).toEqual([]);
});

test('quote form stays readable over the 3D at the end', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/uz?tier=high');
  await page.locator('canvas').waitFor({ timeout: 15000 });
  const form = page.locator('#quote');
  await form.scrollIntoViewIfNeeded();
  await expect(form).toBeInViewport();
  const alpha = await form.evaluate((el) => {
    const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
    const parts = m ? m[1].split(',').map(Number) : [];
    return parts.length === 4 ? parts[3] : parts.length === 3 ? 1 : 0;
  });
  expect(alpha).toBeGreaterThan(0.85);
});
