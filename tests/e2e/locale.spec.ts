import { test, expect } from '@playwright/test';

test('/uz renders Uzbek page', async ({ page }) => {
  await page.goto('/uz');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
});

test('/ru renders Russian page', async ({ page }) => {
  await page.goto('/ru');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('/ redirects by Accept-Language', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'ru-RU' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/ru$/);
  await ctx.close();
});

test('quote link in nav stays visible after scrolling', async ({ page }) => {
  await page.goto('/uz');
  await page.addStyleTag({ content: 'main{min-height:5000px}' });
  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect(page.getByRole('navigation').getByRole('link', { name: /Narx so'rash/ })).toBeInViewport();
});

test('language switcher goes to the other locale', async ({ page }) => {
  await page.goto('/uz');
  await page.getByRole('navigation').getByRole('link', { name: 'RU' }).click();
  await expect(page).toHaveURL(/\/ru$/);
});

for (const path of ['/uz', '/ru']) {
  test(`no horizontal overflow at 360px on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w).toBeLessThanOrEqual(360);
  });
}
