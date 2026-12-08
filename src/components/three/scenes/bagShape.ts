import { ExtrudeGeometry, Shape } from 'three';

export const BAG_W = 1.1;
export const BAG_H = 1.4;

/** T-shirt bag outline (half-width BAG_W, half-height BAG_H): two handles with the U-cut between them. */
export function bagGeometry() {
  const s = new Shape();
  s.moveTo(-BAG_W, -BAG_H);
  s.lineTo(BAG_W, -BAG_H);
  s.lineTo(BAG_W, BAG_H);
  s.lineTo(0.55, BAG_H);
  s.lineTo(0.55, 0.8);
  s.quadraticCurveTo(0, 0.3, -0.55, 0.8);
  s.lineTo(-0.55, BAG_H);
  s.lineTo(-BAG_W, BAG_H);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
}
