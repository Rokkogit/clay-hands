// Pure logic: hand pose -> gesture, and clay outline editing. No DOM, so test.js can run it.
export const ROWS = 72, MIN_R = 0.1, MAX_R = 1.7;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const newClay = () => ({
  h: 2,
  r: Array.from({ length: ROWS }, (_, i) => {
    const t = i / (ROWS - 1);
    return Math.max(MIN_R, 0.95 * Math.pow(1 - Math.pow(t, 3.2), 0.5) * (0.88 + 0.12 * Math.sin(t * Math.PI)));
  }),
});

// lm: 21 MediaPipe points. aspect = video width / height, so distances are not skewed.
export function gesture(lm, aspect, was) {
  const d = (a, b) => Math.hypot((lm[a].x - lm[b].x) * aspect, lm[a].y - lm[b].y);
  const curled = [[12, 10], [16, 14], [20, 18]].filter(([tip, mid]) => d(tip, 0) < d(mid, 0)).length;
  const indexCurled = d(8, 0) < d(6, 0);
  // Two thresholds so a pinch does not flicker on and off at the edge.
  const pinched = d(4, 8) / (d(0, 9) || 1) < (was === 'pinch' ? 0.5 : 0.32);
  if (was !== 'pinch' && indexCurled && curled === 3) return 'fist';
  if (pinched) return 'pinch';
  return indexCurled && curled === 3 ? 'fist' : curled === 0 && !indexCurled ? 'palm' : 'none';
}

// Index and middle up, ring and pinky folded. gesture() calls this 'none'.
export function peace(lm, aspect) {
  const d = (a, b) => Math.hypot((lm[a].x - lm[b].x) * aspect, lm[a].y - lm[b].y);
  const up = (tip, mid) => d(tip, 0) > d(mid, 0);
  return up(8, 6) && up(12, 10) && !up(16, 14) && !up(20, 18);
}

const rowAt = (c, y) => clamp(Math.round((y / c.h) * (ROWS - 1)), 0, ROWS - 1);

export function grab(c, x, y) {
  const i = rowAt(c, y), side = x < 0 ? -1 : 1;
  return { side, dr: c.r[i] - side * x, dh: c.h - y, top: y > c.h * 0.88 };
}

export function pull(c, g, x, y) {
  if (g.top) c.h += (clamp(y + g.dh, 0.6, 3) - c.h) * 0.3;
  const i = g.top ? ROWS - 1 : rowAt(c, y);
  const delta = clamp(g.side * x + g.dr, MIN_R, MAX_R) - c.r[i];
  for (let j = 0; j < ROWS; j++)
    c.r[j] = clamp(c.r[j] + delta * 0.3 * Math.exp(-(((j - i) / 7) ** 2)), MIN_R, MAX_R);
}

export function smooth(c, x, y) {
  if (y < -0.2 || y > c.h + 0.2) return;
  const i = rowAt(c, y), ax = Math.abs(x), old = c.r.slice();
  if (ax > old[i] + 0.35) return;
  // Only push near the edge: a palm resting in front of the clay must not crush it.
  const push = ax < old[i] && ax > old[i] * 0.6 ? (ax - old[i]) * 0.08 : 0;
  for (let j = 0; j < ROWS; j++) {
    const w = Math.exp(-(((j - i) / 9) ** 2));
    const avg = (old[Math.max(0, j - 2)] + old[j] + old[Math.min(ROWS - 1, j + 2)]) / 3;
    c.r[j] = clamp(old[j] + w * (push + (avg - old[j]) * 0.35), MIN_R, MAX_R);
  }
}
