// Serves only the game files, on this PC only; the tunnel makes it reachable.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const files = { '/': ['index.html', 'text/html'], '/draw.html': ['draw.html', 'text/html'], '/clay.js': ['clay.js', 'text/javascript'], '/midnight.html': ['midnight.html', 'text/html'], '/link.js': ['link.js', 'text/javascript'], '/trash.html': ['trash.html', 'text/html'], '/trash.js': ['trash.js', 'text/javascript'], '/hand.js': ['hand.js', 'text/javascript'] };
createServer((q, s) => {
  const f = files[q.url.split('?')[0]];
  if (!f) return s.writeHead(404).end();
  s.writeHead(200, { 'content-type': f[1] + '; charset=utf-8', 'cache-control': 'no-store' });
  s.end(readFileSync(new URL(f[0], import.meta.url)));
}).listen(8137, '127.0.0.1', () => console.log('http://localhost:8137'));
