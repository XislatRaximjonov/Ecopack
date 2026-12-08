import { CanvasTexture, SRGBColorSpace } from 'three';

const cache = new Map<string, CanvasTexture>();

/**
 * Text drawn with the page's own font into a texture: Cyrillic works and no font
 * file is fetched for 3D text.
 */
export function labelTexture(lines: string[], opts: { bg: string; fg: string; w?: number; h?: number; size?: number }) {
  const w = opts.w ?? 512;
  const h = opts.h ?? 256;
  const k = [lines.join('\n'), opts.bg, opts.fg, w, h, opts.size].join('|');
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = opts.bg;
  ctx.fillRect(0, 0, w, h);
  const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const size = opts.size ?? Math.round(h / (lines.length + 1.2));
  ctx.fillStyle = opts.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.font = `${i === 0 ? 800 : 600} ${i === 0 ? size : Math.round(size * 0.7)}px ${family}`;
    const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.15;
    ctx.fillText(line, w / 2, y, w * 0.92);
  });
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(k, tex);
  return tex;
}
