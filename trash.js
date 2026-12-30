// Pure rules for the trash game. No DOM, so test.js can run it. Everything is in screen pixels and seconds.
export const FACES = { junk: [...'🍌🍕🧦🦴🍩🐟🌭🥀🧽🍗'], recycle: ['📦', '🥫', '📰', '🍾', '📄', '✉️'], lost: ['🔑', '💍', '📱'] };
export const SIDE = { junk: 'left', recycle: 'right', lost: 'up' };
const any = (a, rand) => a[Math.floor(rand() * a.length)];
const kindOf = face => Object.keys(FACES).find(k => FACES[k].includes(face));

export function newTask(was, rand = Math.random) {
  const face = any([...FACES.junk, ...FACES.recycle].filter(f => f !== was), rand);
  return { face, need: 3, got: 0 };
}
// The task's item turns up often, so a task never stalls.
export function spawn(f, taskFace, rand = Math.random) {
  const roll = rand(), kind = roll < 0.07 ? 'lost' : rand() < 0.55 ? 'junk' : 'recycle';
  const face = roll > 0.65 ? taskFace : any(FACES[kind], rand);
  return { face, kind: kindOf(face), x: f.L + f.r + rand() * (f.R - f.L - 2 * f.r), y: -f.r, vx: 0, vy: 0, turn: rand() - 0.5, high: 0 };
}
// Seconds between drops: gentle at first, faster than anyone can clear by about a minute and a half.
export const gap = t => Math.max(0.45, 1.9 - t * 0.016);

// Round things falling and stacking between walls f.L..f.R above f.floor. Held and flying things are skipped.
export function step(items, f, dt) {
  const on = items.filter(o => !o.held && !o.fly);
  for (const o of on) { o.vy += f.r * 55 * dt; o.px = o.x; o.py = o.y; o.x += o.vx * dt; o.y += o.vy * dt; }
  for (let n = 0; n < 5; n++) {
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
      const a = on[i], b = on[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= 2 * f.r) continue;
      if (d < 0.01) { dx = 0.01; dy = 0; d = 0.01; }
      const p = (2 * f.r - d) / d / 2; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p;
    }
    for (const o of on) { o.x = Math.min(f.R - f.r, Math.max(f.L + f.r, o.x)); o.y = Math.min(f.floor - f.r, o.y); }
  }
  // Capped, so things squeezed together settle instead of popping.
  const cap = v => Math.max(-f.r * 40, Math.min(f.r * 40, v));
  for (const o of on) {
    o.vx = cap((o.x - o.px) / dt) * 0.96; o.vy = cap((o.y - o.py) / dt) * 0.995;
    const still = Math.hypot(o.vx, o.vy) < f.r * 3;
    o.high = still && o.y - f.r < f.line ? o.high + dt : 0;
  }
}

// Fastest recent stretch of the hand's path, because the hand slows down right as it lets go.
export function flick(path) {
  const end = path.at(-1)?.t; let best = { vx: 0, vy: 0 };
  for (const a of path) for (const b of path) {
    const dt = b.t - a.t;
    if (dt < 0.05 || dt > 0.15 || end - a.t > 0.25) continue;
    const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    if (Math.hypot(vx, vy) > Math.hypot(best.vx, best.vy)) best = { vx, vy };
  }
  return best;
}
export function aim({ vx, vy }, wide) {
  if (Math.hypot(vx, vy) < wide * 0.9) return null;
  if (-vy > Math.abs(vx) * 1.3) return 'up';
  return Math.abs(vx) > Math.abs(vy) * 0.5 ? (vx < 0 ? 'left' : 'right') : null;
}
export const times = combo => Math.min(5, 1 + Math.floor(combo / 5));

// Closest thing to the fingers. dist gives distance in item sizes.
export function reach(items, dist) {
  const near = items.reduce((a, o) => (!a || dist(o) < dist(a) ? o : a), null);
  return near && dist(near) < 1 ? near : null;
}
