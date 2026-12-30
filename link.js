// A friend's name and message travel inside their link (after the #), so they are never stored on the site.
export const MIDNIGHT = Date.UTC(2027, 0, 1, 6); // 12:00 AM Jan 1 2027 in Chicago (CST, UTC-6)

export const pack = (name, msg) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([name, msg])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function unpack(s) {
  try {
    const bytes = Uint8Array.from(atob(s.replace(/^#/, '').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const [name, msg] = JSON.parse(new TextDecoder().decode(bytes));
    return typeof name === 'string' && name && typeof msg === 'string' ? { name, msg } : null;
  } catch { return null; }
}

export function left(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}
