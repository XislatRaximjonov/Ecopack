import { test, expect } from '@playwright/test';

declare global {
  interface Window { __story?: { getState(): { progress: number; view: number; setProgress(p: number): void } } }
}

test('progress follows scroll and jumps to the end via #quote', async ({ page }) => {
  await page.goto('/uz');
  await page.waitForFunction(() => !!window.__story);
  expect(await page.evaluate(() => window.__story!.getState().progress)).toBeLessThan(0.05);
  await page.getByRole('navigation').getByRole('link', { name: "Narx so'rash" }).click();
  await expect.poll(() => page.evaluate(() => window.__story!.getState().progress)).toBeGreaterThan(0.85);
});

test('the story is long enough to read: at least 15 screens of scroll on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/uz');
  const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
  expect(screens).toBeGreaterThanOrEqual(15);
});

test('3D view eases after a scroll step instead of jumping with it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/uz?tier=high');
  await page.waitForFunction(() => !!window.__story);
  await page.locator('canvas').waitFor({ timeout: 15000 });
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.__story!.getState().progress)).toBeGreaterThan(0);
  const s = await page.evaluate(() => window.__story!.getState());
  expect(s.view).toBeLessThan(s.progress);
  await expect.poll(() => page.evaluate(() => { const g = window.__story!.getState(); return g.view === g.progress; })).toBe(true);
});
