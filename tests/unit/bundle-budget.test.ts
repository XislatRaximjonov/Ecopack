import { describe, it, expect, beforeAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { measureBundle, checkBudget } from '../../scripts/bundle-budget.mjs';

let dir: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'next-'));
  mkdirSync(join(dir, 'static/chunks'), { recursive: true });
  // Random bytes don't compress, so gzip size ≈ raw size.
  const put = (name: string, kb: number) => writeFileSync(join(dir, name), randomBytes(kb * 1024));
  put('static/chunks/shared.js', 40);
  put('static/chunks/page.js', 20);
  put('static/chunks/three.js', 100);
  put('static/chunks/gpu.js', 10);
  writeFileSync(join(dir, 'static/chunks/style.css'), 'a{}');
  writeFileSync(
    join(dir, 'app-build-manifest.json'),
    JSON.stringify({
      pages: {
        '/[locale]/layout': ['static/chunks/shared.js', 'static/chunks/style.css'],
        '/[locale]/page': ['static/chunks/shared.js', 'static/chunks/page.js'],
        '/api/quote/route': ['static/chunks/ignored.js'],
      },
    }),
  );
  writeFileSync(
    join(dir, 'react-loadable-manifest.json'),
    JSON.stringify({
      'components/three/ExperienceLoader.tsx -> ./Experience': { files: ['static/chunks/three.js'] },
      'lib/perf/usePerf.ts -> detect-gpu': { files: ['static/chunks/gpu.js'] },
      'x -> hls.js': { files: [] },
    }),
  );
});

describe('measureBundle', () => {
  it('sums gzip size of page JS once per file, and adds the lazy chunks for the 3D total', () => {
    const m = measureBundle(dir, '/[locale]/page');
    expect(m.initialKb).toBeGreaterThan(59);
    expect(m.initialKb).toBeLessThan(62);
    expect(m.withThreeKb).toBeGreaterThan(169);
    expect(m.withThreeKb).toBeLessThan(173);
  });
});

describe('checkBudget', () => {
  it('passes within budget and lists each overrun otherwise', () => {
    expect(checkBudget({ initialKb: 100, withThreeKb: 400 }, { initialKb: 150, withThreeKb: 450 })).toEqual([]);
    expect(checkBudget({ initialKb: 160, withThreeKb: 460 }, { initialKb: 150, withThreeKb: 450 })).toHaveLength(2);
  });
});
