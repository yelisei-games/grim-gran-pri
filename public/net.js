// Мережева кімната для сайту. Має ті самі методи, що й кімната всередині Claude:
// presence(зміни), peers(), connected(), onPeers(функція).
// Порожня адреса означає, що гра з'єднує гравців напряму (p2pRoom в index.html). Локально працює сервер зі scripts/room.mjs.
window.ROOM_URL = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'ws://' + location.host + '/api/room' : '';
function webRoom() {
  const RENEW = 270000;   // Vercel закриває з'єднання через 5 хвилин, тож міняємо його раніше
  const IDLE = 600000;    // 10 хвилин без дій: від'єднуємось, щоб не витрачати безкоштовний ліміт
  const HIDDEN = 60000;   // хвилина у фоні: теж від'єднуємось
  const key = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  const mine = {}, others = new Map();
  let ws = null, joining = null, delay = 1000, retry = 0, renew = 0, hideT = 0, active = Date.now(), asleep = false, notify = () => {};

  const list = () => [...others].map(([peer, presence]) => ({ peer, presence, kind: 'viewer', sameTab: false }));
  const changed = () => { try { notify({ peers: list() }); } catch (e) { console.error(e); } };
  const live = () => !!ws && ws.readyState === 1;

  function open() {
    clearTimeout(retry);
    if (joining || asleep) return;
    const s = joining = new WebSocket(window.ROOM_URL);
    const late = setTimeout(() => s.close(), 10000);
    s.onopen = () => s.send(JSON.stringify({ t: 'hi', key, p: mine }));
    s.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'all') {
        if (s === joining) {
          clearTimeout(late);
          const old = ws; ws = s; joining = null; delay = 1000;
          if (old) old.close();
          clearTimeout(renew); renew = setTimeout(open, RENEW);
          // що змінилося, поки з'єднання відкривалося
          s.send(JSON.stringify({ t: 'p', d: mine }));
        }
        if (s !== ws) return;
        others.clear(); for (const [peer, p] of m.peers) others.set(peer, p);
        changed();
      } else if (s !== ws) return;
      else if (m.t === 'v') { others.set(m.peer, m.p); changed(); }
      else if (m.t === 's') { const p = others.get(m.peer); if (p) p.s = m.s; }
      else if (m.t === 'x') { others.delete(m.peer); changed(); }
    };
    s.onclose = () => {
      clearTimeout(late);
      if (s === joining) joining = null; else if (s === ws) { ws = null; others.clear(); changed(); } else return;
      if (asleep) return;
      clearTimeout(retry); retry = setTimeout(open, delay * (.7 + Math.random() * .6)); delay = Math.min(delay * 2, 30000);
    };
  }
  function sleep() {
    asleep = true; clearTimeout(retry); clearTimeout(renew);
    if (joining) joining.close(); if (ws) ws.close();
  }
  function wake() { active = Date.now(); if (asleep && !document.hidden) { asleep = false; delay = 1000; open(); } }

  for (const e of ['pointerdown', 'keydown', 'touchstart']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { clearTimeout(hideT); if (document.hidden) hideT = setTimeout(sleep, HIDDEN); else wake(); });
  addEventListener('pagehide', sleep);
  addEventListener('pageshow', e => { if (e.persisted) wake(); });
  addEventListener('online', () => { if (!live()) { delay = 1000; open(); } });
  setInterval(() => { if (!asleep && Date.now() - active > IDLE) sleep(); }, 30000);
  open();

  return {
    connected: live,
    peers: list,
    onPeers(f) { notify = f; changed(); },
    presence(d) {
      for (const k in d) if (d[k] === null) delete mine[k]; else mine[k] = d[k];
      if (live()) ws.send(JSON.stringify({ t: 'p', d }));
      return Promise.resolve();
    }
  };
}
