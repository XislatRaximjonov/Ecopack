import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

for (const [path, sample] of [['/uz', /Yuk mashinasi/], ['/ru', /Грузовик/]] as const) {
  test(`reduced motion shows static illustrations, no canvas, on ${path}`, async ({ page }) => {
    await page.goto(path);
    const sections = page.locator('section[data-chapter]');
    await expect(sections).toHaveCount(8);
    for (let i = 0; i < 8; i++) {
      await expect(sections.nth(i).locator('svg[role="img"]')).toHaveCount(1);
    }
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(sections.first().locator('svg[role="img"]')).toHaveAttribute('aria-label', sample);
  });
}
