import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';

declare global {
  interface Window { __story?: { getState(): { progress: number; view: number; setProgress(p: number): void } } }
}

export async function openWith3D(page: Page, path = '/uz') {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${path}?tier=high`);
  await page.waitForFunction(() => !!window.__story);
  await page.locator('canvas').waitFor({ timeout: 15000 });
  // Hide the HTML layer so only the 3D canvas is measured.
  await page.addStyleTag({ content: 'main, nav, footer { visibility: hidden !important; }' });
  return errors;
}

/** Sets story progress directly and returns stats about the centre of the canvas. */
export async function shotAt(page: Page, p: number, clip = { x: 340, y: 200, width: 600, height: 400 }) {
  await page.evaluate((v) => window.__story!.getState().setProgress(v), p);
  // The 3D eases toward the scroll target; wait until it has arrived, then for a render.
  await page.waitForFunction((v) => window.__story!.getState().view === v, p);
  await page.waitForTimeout(400);
  const buf = await page.screenshot({ clip });
  const png = PNG.sync.read(buf);
  let dark = 0;
  let accent = 0;
  const n = png.width * png.height;
  for (let i = 0; i < n; i++) {
    const r = png.data[i * 4], g = png.data[i * 4 + 1], b = png.data[i * 4 + 2];
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (lum < 0.6) dark++;
    if (g > r + 40 && g > b + 10) accent++;
  }
  return { darkRatio: dark / n, accentRatio: accent / n, buf };
}

export function diffRatio(a: Buffer, b: Buffer) {
  const pa = PNG.sync.read(a), pb = PNG.sync.read(b);
  let d = 0;
  const n = pa.width * pa.height;
  for (let i = 0; i < n * 4; i += 4) {
    if (Math.abs(pa.data[i] - pb.data[i]) + Math.abs(pa.data[i + 1] - pb.data[i + 1]) + Math.abs(pa.data[i + 2] - pb.data[i + 2]) > 30) d++;
  }
  return d / n;
}
