import { test, expect } from '@playwright/test';

const ORDER = ['intro', 'quality', 'production', 'cutting', 'logo', 'products', 'eco', 'closing'];

for (const path of ['/uz', '/ru']) {
  test(`8 chapters in order on ${path}`, async ({ page }) => {
    await page.goto(path);
    const ids = await page.locator('section[data-chapter]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-chapter')),
    );
    expect(ids).toEqual(ORDER);
  });

  test(`no horizontal overflow with full content at 360px on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w).toBeLessThanOrEqual(360);
  });
}

test('nav anchors point to existing sections', async ({ page }) => {
  await page.goto('/uz');
  for (const id of ['production', 'products', 'eco', 'contact', 'quote']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});
