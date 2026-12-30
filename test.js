import assert from 'node:assert';
import { newClay, gesture, peace, grab, pull, smooth, MIN_R, MAX_R, ROWS } from './clay.js';

// Hand pointing up, wrist at bottom. ext = fingers extended, pinch = thumb touching index.
const hand = (ext, pinch) => {
  const p = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.8 }));
  [5, 9, 13, 17].forEach((k, f) => {
    const x = 0.4 + f * 0.06;
    [0.55, 0.45, ext ? 0.38 : 0.55, ext ? 0.3 : 0.62].forEach((y, n) => (p[k + n] = { x, y }));
  });
  p[4] = pinch ? { x: p[8].x + 0.02, y: p[8].y } : { x: 0.2, y: 0.55 };
  return p;
};
assert.equal(gesture(hand(true, false), 1, 'none'), 'palm');
assert.equal(gesture(hand(true, true), 1, 'none'), 'pinch');
assert.equal(gesture(hand(false, false), 1, 'none'), 'fist');
assert.equal(gesture(hand(false, true), 1, 'none'), 'fist', 'thumb over a fist is not a pinch');

const two = hand(true, false);
for (const k of [15, 16, 19, 20]) two[k].y = 0.62;
assert(peace(two, 1) && gesture(two, 1, 'none') === 'none', 'peace sign');
for (const h of [hand(true, false), hand(false, false)]) assert(!peace(h, 1), 'palm and fist are not peace');

const mid = ROWS >> 1;
for (const s of [1, -1]) {
  const c = newClay(), before = c.r[mid], g = grab(c, s * 0.9, 1);
  pull(c, g, s * 0.9, 1);
  assert(Math.abs(c.r[mid] - before) < 0.02, 'grabbing alone does not jump');
  for (let i = 0; i < 40; i++) pull(c, g, s * 1.3, 1);
  assert(c.r[mid] > before + 0.3, 'pulling outward widens on either side');
  for (let i = 0; i < 200; i++) pull(c, g, s * 99, 1);
  for (let i = 0; i < 200; i++) pull(c, g, s * -99, 1);
  assert(c.r.every(r => r >= MIN_R && r <= MAX_R), 'stays in bounds');
}
const t = newClay(), tg = grab(t, 0.1, 1.95);
for (let i = 0; i < 40; i++) pull(t, tg, 0.1, 2.6);
assert(t.h > 2.5, 'pulling the top makes it taller');

const p = newClay(), m = p.r[mid];
for (let i = 0; i < 300; i++) smooth(p, 0, 1);
assert(p.r[mid] > m * 0.8, 'palm in front does not crush');
console.log('ok');

const { MIDNIGHT, pack, unpack, left } = await import('./link.js');
assert.equal(new Date(MIDNIGHT).toLocaleString('en-US', { timeZone: 'America/Chicago' }), '1/1/2027, 12:00:00 AM');
for (const [n, m] of [['Sam', 'Happy New Year!'], ['Zoë 🎆', 'line one\nline two ❤️ "quotes" <b>'], ['A', '']]) {
  assert.match(pack(n, m), /^[\w-]+$/, 'safe inside a link');
  assert.deepEqual(unpack('#' + pack(n, m)), { name: n, msg: m });
}
for (const bad of ['', '#', '#hello', '#' + btoa('{}'), '#' + btoa('[1,2]')]) assert.equal(unpack(bad), null);
assert.deepEqual(left(90061000), [1, 1, 1, 1]);
assert.deepEqual(left(-5), [0, 0, 0, 0]);
console.log('links ok');

const T = await import('./trash.js');
const F = { L: 35, R: 355, floor: 712, line: 337, r: 33 };
for (let n = 0; n < 500; n++) {
  const k = T.newTask('🍌'), o = T.spawn(F, k.face);
  assert(k.face !== '🍌' && T.FACES[o.kind].includes(o.face) && T.SIDE[o.kind], 'every item has a right side');
  assert(o.x >= F.L + F.r && o.x <= F.R - F.r, 'drops inside the walls');
}
// Nobody plays: the pile must stack up, settle and bury you in a sensible time.
{
  const items = []; let t = 0, next = 0, over = 0;
  while (t < 200 && !over) {
    if (t >= next) { items.push(T.spawn(F, '🍌')); next = t + T.gap(t); }
    T.step(items, F, 1 / 120); t += 1 / 120;
    if (items.some(o => o.high > 2)) over = t;
  }
  assert(over > 20 && over < 80, 'buried after ' + over + 's');
  assert(items.every(o => o.x >= F.L + F.r - 1 && o.x <= F.R - F.r + 1 && o.y <= F.floor - F.r + 1), 'nothing escapes');
  console.log('idle game lasts', Math.round(over) + 's with', items.length, 'items');
}
{
  const calm = [T.spawn(F, '🍌'), T.spawn(F, '🍌')];
  for (let i = 0; i < 600; i++) T.step(calm, F, 1 / 120);
  assert(calm.every(o => o.high === 0), 'a low pile is safe');
}
const path = (dx, dy) => Array.from({ length: 8 }, (_, i) => ({ x: 200 + dx * i, y: 400 + dy * i, t: i / 30 }));
for (const [dx, dy, want] of [[-20, 0, 'left'], [20, -8, 'right'], [2, -25, 'up'], [0, 25, null], [2, 1, null]]) assert.equal(T.aim(T.flick(path(dx, dy)), 320), want);
assert.equal(T.aim(T.flick([...path(-20, 0), { x: 60, y: 400, t: 8 / 30 }, { x: 60, y: 400, t: 9 / 30 }]), 320), 'left', 'still a throw if the hand stops before letting go');
assert.equal(T.aim(T.flick([]), 320), null);
assert.deepEqual([0, 4, 5, 99].map(T.times), [1, 1, 2, 5]);
assert.equal(T.reach([{ d: 0.9 }, { d: 0.4 }], o => o.d).d, 0.4);
assert.equal(T.reach([{ d: 1.2 }], o => o.d), null);
console.log('trash ok');
