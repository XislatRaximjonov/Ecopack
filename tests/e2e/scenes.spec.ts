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
