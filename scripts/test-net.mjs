// Перевіряє мережу гри кількома штучними гравцями.
// Локально: node scripts/test-net.mjs
// На сайті: node scripts/test-net.mjs https://grim-gran-pri.vercel.app
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import WebSocket from 'ws';

let base = process.argv[2], local;
if (!base) {
  local = (await import('../api/room.js')).default;
  await new Promise(r => local.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${local.address().port}`;
}
const url = base.replace(/^http/, 'ws').replace(/\/$/, '') + '/api/room';
const until = async (what, f, ms = 10000) => {
  const end = Date.now() + ms;
  for (;;) { const v = f(); if (v) return v; if (Date.now() > end) throw new Error('не дочекався: ' + what); await new Promise(r => setTimeout(r, 15)); }
};
const tag = randomBytes(2).toString('hex').toUpperCase();
const sockets = [];

async function join(id, p = {}, key = randomBytes(16).toString('hex')) {
  const c = { key, id: 'GP-' + tag + id, peers: new Map(), leaves: 0, closed: false };
  const ws = c.ws = new WebSocket(url);
  sockets.push(ws);
  ws.on('error', e => { c.error = e; });
  ws.on('close', () => { c.closed = true; });
  ws.on('open', () => ws.send(JSON.stringify({ t: 'hi', key, p: { id: c.id, n: 7, ...p } })));
  ws.on('message', raw => {
    const m = JSON.parse(raw);
    if (m.t === 'all') { c.instance = m.instance; c.peers = new Map(m.peers); }
    if (m.t === 'v') c.peers.set(m.peer, m.p);
    if (m.t === 's' && c.peers.has(m.peer)) c.peers.get(m.peer).s = m.s;
    if (m.t === 'x') { c.leaves++; c.peers.delete(m.peer); }
  });
  c.set = d => ws.send(JSON.stringify({ t: 'p', d }));
  c.see = o => [...c.peers.values()].find(q => q.id === o.id);
  await until('вхід ' + id, () => { if (c.error) throw c.error; return c.instance; });
  return c;
}

try {
  const [a, b, x] = await Promise.all([join('A'), join('B'), join('X')]);
  console.log('екземпляри сервера:', [a, b, x].map(c => c.instance).join(' '));
  await until('усі бачать одне одного', () => a.see(b) && a.see(x) && b.see(a) && x.see(a));

  // запрошення й код кімнати бачить лише запрошений
  a.set({ rc: 'ROOM5', inv: { [b.id]: 1 }, fr: [b.id] });
  await until('запрошення', () => b.see(a)?.inv?.[b.id] === 1);
  assert.equal(b.see(a).rc, 'ROOM5');
  await until('чужий бачить лише позначку', () => x.see(a)?.rc === '*');
  assert.equal(x.see(a).inv, undefined);
  assert.equal(x.see(a).fr, undefined);

  // старт і позиції отримує лише кімната
  b.set({ rc: 'ROOM5' });
  await until('B у кімнаті', () => a.see(b)?.rc === 'ROOM5');
  a.set({ go: { k: .5, t: 1, rc: 'ROOM5' } });
  await until('старт', () => b.see(a)?.go?.k === .5);
  const t0 = Date.now();
  a.set({ s: [1, 2, 3, 4, 5] });
  await until('позиція', () => b.see(a)?.s?.[4] === 5);
  console.log('затримка позиції, мс:', Date.now() - t0);
  a.set({ s: [1, 2, 'зло', 4, 6] });
  a.set({ n: 8 });
  await until('зміна номера', () => x.see(a)?.n === 8);
  assert.equal(b.see(a).s[4], 5);
  assert.equal(x.see(a).go, undefined);
  assert.equal(x.see(a).s, undefined);

  // заміна з'єднання посеред гонки не викидає гравця
  const a2 = await join('A', { rc: 'ROOM5' }, a.key);
  assert.equal(a2.instance, b.instance, 'після перепідключення інший екземпляр сервера');
  await until('старе з’єднання закрито', () => a.closed);
  a2.set({ s: [9, 9, 9, 9, 9] });
  await until('позиція після перепідключення', () => b.see(a)?.s?.[0] === 9);
  assert.equal(b.leaves, 0);

  a2.ws.close();
  await until('вихід гравця', () => !b.see(a));

  // чужий сайт не може підключитися
  const bad = new WebSocket(url, { origin: 'https://example.com' });
  bad.on('error', () => {});
  assert.equal(await new Promise((r, j) => { bad.on('close', r); setTimeout(() => j(new Error('чужий сайт не відхилено')), 8000).unref(); }), 1008);
  console.log('Гаразд: мережа працює');
} catch (e) {
  console.error('ПОМИЛКА:', e.message);
  process.exitCode = 1;
} finally {
  for (const s of sockets) s.terminate();
  if (local) local.close();
}
