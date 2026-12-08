import { test, expect } from '@playwright/test';

test('uz page has language alternates and uz metadata', async ({ page }) => {
  await page.goto('/uz');
  await expect(page).toHaveTitle(/toza polietilen/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /aralashmasiz/);
  for (const lang of ['uz', 'ru', 'x-default']) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
  }
  await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute('href', /\/ru$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/uz$/);
});

test('ru page has ru metadata', async ({ page }) => {
  await page.goto('/ru');
  await expect(page).toHaveTitle(/полиэтиленовых/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/ru$/);
});

test('sitemap lists both languages and robots points to it', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toMatch(/\/uz<\/loc>/);
  expect(sitemap).toMatch(/\/ru<\/loc>/);
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/Sitemap: .*\/sitemap\.xml/);
});
