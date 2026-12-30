# Грім Гран-прі

3D-перегони у браузері: боліди, гараж, прокачка, траси й погода.

**Грати:** https://grim-gran-pri.vercel.app

- `public/index.html`: уся гра.
- `public/net.js` і `scripts/room.mjs`: гонки з друзями на локальному сервері. На сайті гравці з'єднуються напряму через PeerJS (`p2pRoom` в `index.html`).
- `npm install`: один раз перед першим запуском.
- `node scripts/serve.mjs`: запустити локально на http://localhost:5173.
- `node scripts/check.mjs`: перевірити код перед публікацією.
- `node scripts/test-net.mjs`: перевірити мережу.

Кожен push у `main` автоматично оновлює сайт на Vercel.
У Claude Code є скіли `/update-game` (змінити гру) і `/deploy` (викласти).
