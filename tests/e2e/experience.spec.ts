import { test, expect } from '@playwright/test';

test('hero text is server-rendered and visible before any JS loads', async ({ page }) => {
  await page.route('**/*.js', async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  const t0 = Date.now();
  await page.goto('/uz', { waitUntil: 'commit' });
  await expect(page.locator('h1')).toBeVisible({ timeout: 1500 });
  expect(Date.now() - t0).toBeLessThan(2500);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('canvas appears when the device can run 3D', async ({ page }) => {
  await page.goto('/uz?tier=high');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
});

test('webglcontextlost falls back to static illustrations', async ({ page }) => {
  await page.goto('/uz?tier=high');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveCount(1, { timeout: 15000 });
  await canvas.evaluate((c) => c.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('section[data-chapter="quality"] svg[role="img"]')).toHaveCount(1);
});

test('jumping to #quote with 3D on logs no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/uz?tier=low');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15000 });
  await page.getByRole('navigation').getByRole('link', { name: "Narx so'rash" }).click();
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
