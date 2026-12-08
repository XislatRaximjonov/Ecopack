/** Which sample logo is on the bag: logo progress is split into `count` equal slices. */
export function logoIndexAt(local: number, count: number): number {
  if (count <= 0) return 0;
  const v = Number.isFinite(local) ? Math.min(1, Math.max(0, local)) : 0;
  return Math.min(count - 1, Math.floor(v * count));
}
