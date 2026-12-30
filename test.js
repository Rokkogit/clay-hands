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
for (const t of T.TASKS) for (let n = 0; n < 200; n++) {
  const p = T.pile(t);
  assert.equal(p.length, t.junk + t.recycle + t.lost);
  assert.equal(new Set(p.map(o => o.face)).size, p.length, 'no doubles');
  for (const o of p) {
    assert.equal(t.bins.filter(b => b.takes.includes(o.kind)).length, 1, 'everything has exactly one right bin');
    assert(o.x > 0.1 && o.x < 0.9 && o.y > 0.45 && o.y < 0.8, 'reachable on screen');
  }
  assert(p.slice(0, t.lost).every(o => o.kind === 'lost'), 'lost things start at the bottom');
  assert(T.left(t, p) > 0 && T.left(t, p.filter(o => !t.need.includes(o.kind))) === 0, 'task can be finished');
}
const row = [{ d: 0.4 }, { d: 0.45 }, { d: 0.9 }], by = o => o.d;
assert.equal(T.reach(row, by), row[1], 'takes the top one, not the closest');
assert.equal(T.reach([row[2]], by), row[2], 'forgives a near miss');
assert.equal(T.reach([{ d: 1.2 }], by), null);
assert.equal(T.reach([], by), null);
console.log('trash ok');
