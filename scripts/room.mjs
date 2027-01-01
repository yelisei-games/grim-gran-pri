// Мережа гри: лобі, друзі, приватні кімнати та спільна гонка.
// Гравці тримаються в пам'яті одного екземпляра функції, на диск нічого не пишеться.
import http from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { WebSocketServer } from 'ws';

const MAX_PLAYERS = 80, MAX_MESSAGE = 4096, MAX_PRESENCE = 6000, MAX_PER_SECOND = 40;
// Поля, які гра справді надсилає. Решту відкидаємо.
const KEYS = new Set(['id', 'n', 'nm', 'av', 'k', 'fr', 'rc', 'st', 'inv', 'go', 's', 'rec']);
const instance = randomBytes(3).toString('hex');
const players = new Map(); // публічний номер -> { ws, peer, p }

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ ok: true }));
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MESSAGE, perMessageDeflate: false });

const send = (c, m) => { if (c.ws.readyState === 1 && c.ws.bufferedAmount < 262144) c.ws.send(JSON.stringify(m)); };
const room = c => c.p.rc || '';

// Що гравець viewer має право знати про гравця c.
function view(c, viewer) {
  const { id, n, nm, av, k, fr, inv, st, go, s, rec } = c.p, out = { id, n, nm, av, k, st, rec };
  const same = room(c) === room(viewer), me = viewer.p.id;
  const invited = !!(inv && typeof me === 'string' && Object.hasOwn(inv, me));
  out.rc = same || invited ? c.p.rc : '*'; // '*' означає «в іншій кімнаті»
  if (invited) out.inv = { [me]: inv[me] };
  if (Array.isArray(fr) && fr.includes(me)) out.fr = [me];
  if (same) { if (go) out.go = go; if (s) out.s = s; }
  return out;
}

function share(c) { for (const v of players.values()) if (v !== c) send(v, { t: 'v', peer: c.peer, p: view(c, v) }); }
function sendAll(v) { send(v, { t: 'all', instance, peers: [...players.values()].filter(c => c !== v).map(c => [c.peer, view(c, v)]) }); }

function clean(d) {
  const out = {};
  if (d && typeof d === 'object' && !Array.isArray(d)) for (const key of Object.keys(d)) if (KEYS.has(key)) out[key] = d[key];
  if (out.s != null && !(Array.isArray(out.s) && (out.s.length === 5 || out.s.length === 8) && out.s.every(Number.isFinite))) delete out.s;
  return out;
}

function apply(c, d) {
  const next = { ...c.p };
  for (const key of Object.keys(d)) if (d[key] === null) delete next[key]; else next[key] = d[key];
  if (JSON.stringify(next).length > MAX_PRESENCE) return false;
  c.p = next;
  return true;
}

function sameHost(req) {
  if (!req.headers.origin) return true; // не браузер, наприклад перевірка з Node
  try { return new URL(req.headers.origin).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch { return false; }
}

wss.on('connection', (ws, req) => {
  if (!sameHost(req)) { ws.close(1008, 'origin'); return; }
  let c = null, second = 0, count = 0;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  const hello = setTimeout(() => { if (!c) ws.close(1008, 'hello'); }, 8000);

  ws.on('message', raw => {
    const now = Math.floor(Date.now() / 1000);
    if (now !== second) { second = now; count = 0; }
    if (++count > MAX_PER_SECOND) { if (count > MAX_PER_SECOND * 5) ws.close(1008, 'rate'); return; }
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'hi' && !c) {
      if (typeof m.key !== 'string' || !/^[0-9a-f]{32}$/.test(m.key)) { ws.close(1008, 'key'); return; }
      const peer = createHash('sha256').update(m.key).digest('hex').slice(0, 16), old = players.get(peer);
      if (!old && players.size >= MAX_PLAYERS) { ws.close(1013, 'full'); return; }
      clearTimeout(hello);
      c = { ws, peer, p: {} };
      apply(c, clean(m.p));
      players.set(peer, c); // перепідключення замінює старе з'єднання без «виходу» гравця
      if (old) old.ws.close(1000, 'replaced');
      sendAll(c);
      share(c);
    } else if (m.t === 'p' && c && players.get(c.peer) === c) {
      const d = clean(m.d), keys = Object.keys(d), before = room(c), id = c.p.id;
      if (!keys.length || !apply(c, d)) return;
      if (keys.length === 1 && d.s) { // позиція боліда: часто й лише для своєї кімнати
        const text = { t: 's', peer: c.peer, s: d.s };
        for (const v of players.values()) if (v !== c && room(v) === before) send(v, text);
        return;
      }
      if (room(c) !== before || c.p.id !== id) sendAll(c);
      share(c);
    }
  });

  ws.on('close', () => {
    clearTimeout(hello);
    if (!c || players.get(c.peer) !== c) return;
    players.delete(c.peer);
    for (const v of players.values()) send(v, { t: 'x', peer: c.peer });
  });
});

setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
}, 25000).unref();

export default server;
