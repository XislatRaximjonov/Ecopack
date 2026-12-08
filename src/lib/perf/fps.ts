/** Says 'downgrade' once fps has stayed under `floor` for a full `windowMs`. */
export function createFpsGovernor(o: { floor: number; windowMs: number }) {
  let streakStart: number | null = null;
  return function check(fps: number, now: number): 'keep' | 'downgrade' {
    if (fps >= o.floor) {
      streakStart = null;
      return 'keep';
    }
    if (streakStart === null) streakStart = now;
    if (now - streakStart >= o.windowMs) {
      streakStart = null;
      return 'downgrade';
    }
    return 'keep';
  };
}
