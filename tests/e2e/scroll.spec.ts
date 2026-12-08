import { test, expect } from '@playwright/test';

declare global {
  interface Window { __story?: { getState(): { progress: number; setProgress(p: number): void } } }
}

test('progress follows scroll and jumps to the end via #quote', async ({ page }) => {
  await page.goto('/uz');
  await page.waitForFunction(() => !!window.__story);
  expect(await page.evaluate(() => window.__story!.getState().progress)).toBeLessThan(0.05);
  await page.getByRole('navigation').getByRole('link', { name: "Narx so'rash" }).click();
  await expect.poll(() => page.evaluate(() => window.__story!.getState().progress)).toBeGreaterThan(0.85);
});
