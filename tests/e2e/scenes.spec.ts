import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import { openWith3D, shotAt, diffRatio } from './helpers/scene';

test.describe.configure({ mode: 'serial' });

test('intro and quality scenes draw something and move', async ({ page }) => {
  const errors = await openWith3D(page);
  const a = await shotAt(page, 0.02);
  const b = await shotAt(page, 0.08);
  const c = await shotAt(page, 0.15);
  // At 0.02 the intro is drawn low, under the hero text (covered by the intro layout test).
  for (const s of [b, c]) expect(s.darkRatio).toBeGreaterThan(0.01);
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
  // Moving parts (granules, film) are small in the wide shot: compare the whole frame.
  const full = { x: 0, y: 0, width: 1280, height: 800 };
  const fa = await shotAt(page, 0.24, full);
  const fb = await shotAt(page, 0.32, full);
  expect(diffRatio(fa.buf, fb.buf)).toBeGreaterThan(0.005);
  expect(errors).toEqual([]);
});

test('logo moment prints a different logo later in the chapter', async ({ page }) => {
  const errors = await openWith3D(page);
  const full = { x: 0, y: 0, width: 1280, height: 800 };
  const a = await shotAt(page, 0.47, full);
  const b = await shotAt(page, 0.57, full);
  for (const s of [a, b]) expect(s.darkRatio).toBeGreaterThan(0.005);
  expect(diffRatio(a.buf, b.buf)).toBeGreaterThan(0.004);
  expect(errors).toEqual([]);
});

test('products, eco and delivery scenes draw something', async ({ page }) => {
  const errors = await openWith3D(page);
  // The picture is shifted away from the text cards, so measure the whole frame.
  const full = { x: 0, y: 0, width: 1280, height: 800 };
  const a = await shotAt(page, 0.66, full);
  const b = await shotAt(page, 0.78, full);
  const c = await shotAt(page, 0.95, full);
  for (const s of [a, b, c]) expect(s.darkRatio).toBeGreaterThan(0.002);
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

for (const [w, h] of [[1280, 800], [390, 844]] as const) {
  test(`intro: text area stays clear, the scene sits below it (${w}px)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/uz?tier=high');
    await page.waitForFunction(() => !!window.__story);
    await page.locator('canvas').waitFor({ timeout: 15000 });
    const ctaBottom = await page.locator('#intro a.btn').first().evaluate((el) => el.getBoundingClientRect().bottom);
    expect(ctaBottom).toBeLessThan(h * 0.6);
    await page.addStyleTag({ content: 'main, nav, footer { visibility: hidden !important; }' });
    await page.waitForTimeout(1500);
    const stat = async (y0: number, y1: number) => {
      const buf = await page.screenshot({ clip: { x: 0, y: y0, width: w, height: y1 - y0 } });
      const png = PNG.sync.read(buf);
      let n = 0;
      for (let i = 0; i < png.width * png.height; i++) {
        const r = png.data[i * 4], g = png.data[i * 4 + 1], b = png.data[i * 4 + 2];
        if ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.92) n++;
      }
      return n / (png.width * png.height);
    };
    expect(await stat(72, Math.round(ctaBottom))).toBeLessThan(0.02);
    expect(await stat(Math.round(ctaBottom) + 20, h)).toBeGreaterThan(0.03);
  });
}
