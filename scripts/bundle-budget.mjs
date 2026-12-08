import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const gzKb = (file) => gzipSync(readFileSync(file)).length / 1024;
const isJs = (f) => f.endsWith('.js');

/**
 * Gzip size of the JS a page loads first (its layouts + page), and of that plus the
 * lazily loaded chunks (3D scene, GPU detection) from react-loadable-manifest.
 */
export function measureBundle(nextDir, page = '/[locale]/page') {
  const app = JSON.parse(readFileSync(join(nextDir, 'app-build-manifest.json'), 'utf8')).pages;
  const prefix = page.replace(/\/page$/, '');
  const keys = Object.keys(app).filter((k) => k === page || (k.endsWith('/layout') && prefix.startsWith(k.replace(/\/layout$/, ''))));
  const initial = new Set(keys.flatMap((k) => app[k]).filter(isJs));
  const loadable = JSON.parse(readFileSync(join(nextDir, 'react-loadable-manifest.json'), 'utf8'));
  const lazy = new Set(Object.values(loadable).flatMap((v) => v.files ?? []).filter((f) => isJs(f) && !initial.has(f)));
  const sum = (files) => [...files].reduce((a, f) => a + gzKb(join(nextDir, f)), 0);
  const initialKb = sum(initial);
  return { initialKb, withThreeKb: initialKb + sum(lazy) };
}

export function checkBudget(measured, budget) {
  const over = [];
  if (measured.initialKb > budget.initialKb) over.push(`initial JS ${measured.initialKb.toFixed(1)} KB > ${budget.initialKb} KB`);
  if (measured.withThreeKb > budget.withThreeKb) over.push(`JS with 3D ${measured.withThreeKb.toFixed(1)} KB > ${budget.withThreeKb} KB`);
  return over;
}
