// Pure rules for the trash game. No DOM, so test.js can run it. Positions are fractions of the screen.
const JUNK = [...'🍌🍕🧦🦴🍩🐟🌭🥀🧽🍗'], RECYCLE = ['📦', '🥫', '📰', '🍾', '📄', '✉️'], LOST = ['🔑', '💍', '📱'];

// bins: which kinds each bin takes. need: the kinds that must be put away to finish.
export const TASKS = [
  { name: 'Clear the trash', how: 'Everything goes in the can.', junk: 6, recycle: 4, lost: 0, need: ['junk', 'recycle'],
    bins: [{ label: 'Trash', color: '#ff8a3d', x: 0.5, takes: ['junk', 'recycle'] }] },
  { name: 'Sort it', how: 'Food and junk in the trash. Paper, cans and bottles in recycling.', junk: 7, recycle: 6, lost: 0, need: ['junk', 'recycle'],
    bins: [{ label: 'Trash', color: '#ff8a3d', x: 0.25, takes: ['junk'] }, { label: 'Recycling', color: '#4db8ff', x: 0.75, takes: ['recycle'] }] },
  { name: 'Pick through it', how: 'Keys, ring and phone are buried in there. Save them!', junk: 10, recycle: 6, lost: 3, need: ['lost'],
    bins: [{ label: 'Trash', color: '#ff8a3d', x: 0.25, takes: ['junk', 'recycle'] }, { label: 'Keep', color: '#ffd84d', x: 0.75, takes: ['lost'] }] },
];

const shuffle = (a, rand) => a.map(v => [rand(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

// Later items are drawn on top. Lost things go first, in the middle, so they start buried.
export function pile(task, rand = Math.random) {
  const some = (from, n, kind) => shuffle(from, rand).slice(0, n).map(face => ({ face, kind }));
  const top = shuffle([...some(JUNK, task.junk, 'junk'), ...some(RECYCLE, task.recycle, 'recycle')], rand);
  const at = (o, wide) => {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * wide;
    return { ...o, x: 0.5 + Math.cos(a) * r, y: 0.63 + Math.sin(a) * r * 0.4, turn: (rand() - 0.5) * 1.6 };
  };
  return [...some(LOST, task.lost, 'lost').map(o => at(o, 0.12)), ...top.map(o => at(o, 0.34))];
}

// Topmost thing under the fingers; if none, the closest one just out of reach. dist gives distance in item sizes.
export function reach(items, dist) {
  const hit = items.findLast(o => dist(o) < 0.5);
  if (hit) return hit;
  const near = items.reduce((a, o) => (!a || dist(o) < dist(a) ? o : a), null);
  return near && dist(near) < 1 ? near : null;
}

export const left = (task, items) => items.filter(o => task.need.includes(o.kind)).length;
