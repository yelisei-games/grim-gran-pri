/* ===== підказки для новачків: коротка екскурсія по меню й картка керування в першій гонці ===== */
{
    const KEY = 'gp-tips';
    let seen = {}; try { seen = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) {}
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)) } catch (e) {} };
    if (!seen.m && !seen.r && (sv.l | 0) > 0) { seen = { m: 1, r: 1 }; keep() } /* хто вже їздив, той не новачок */
    const touch = matchMedia('(pointer: coarse)').matches;
    const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e };
    const css = document.createElement('style'); css.textContent = `
#tour{position:fixed;inset:0;z-index:10000;font-family:inherit;color:#fff}
#tour .hole{position:fixed;border:3px solid #ff9a2e;border-radius:14px;box-shadow:0 0 0 200vmax rgba(8,5,3,.72),0 0 22px #ff9a2e;pointer-events:none;transition:all .25s}
#tour .bub,#tipr{background:#1a100bf5;border:1px solid #ff9a2e;border-radius:14px;box-shadow:0 10px 34px #000a;font-size:16px;line-height:1.4}
#tour .bub{position:fixed;width:min(330px,calc(100vw - 24px));padding:14px 16px}
#tour b,#tipr b{color:#ffb347}#tour small{opacity:.65;font-size:13px}
#tour .row{display:flex;gap:10px;align-items:center;margin-top:12px}#tour .row small{flex:1}
#tour button,#tipr button{margin:0;width:auto;min-height:40px;padding:0 16px;border-radius:10px;border:1px solid #8a4a1e;background:#2a1a10;color:#fff;font:inherit;cursor:pointer;box-shadow:none}
#tour button.nx,#tipr button{background:linear-gradient(90deg,#ff9a2e,#ff5a1f);border-color:#ff9a2e;font-weight:700}
#tipr{position:fixed;z-index:9999;left:50%;top:64px;transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100vw - 24px));padding:12px 16px;color:#fff;text-align:center}
#tipr .ks{display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:center;margin:8px 0 10px}
#tipr kbd{display:inline-block;min-width:26px;padding:2px 7px;border:1px solid #fff7;border-bottom-width:3px;border-radius:6px;font:700 14px/1.4 inherit;text-align:center}`;
    document.head.append(css);

    const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility != 'hidden';
    const byText = t => [...document.querySelectorAll('#menu button')].find(b => vis(b) && b.textContent.trim().startsWith(t));
    const STEPS = [
        [() => $('next'), '<b>Оберіть машину.</b> Гортайте стрілками ‹ ›.'],
        [() => byText('Гараж'), '<b>Гараж.</b> Фарба, диски, тюнінг і двигуни.'],
        [() => byText('Сюжет'), '<b>Сюжет.</b> Кар’єра з командою, ліги й фінали.'],
        [() => byText('Друзі'), '<b>Друзі.</b> Створіть кімнату, дайте код і їдьте разом.'],
        [() => $('msum'), '<b>Траса й режим.</b> Тут обирають, де їхати, скільки суперників і складність.'],
        [() => $('go'), '<b>Поїхали!</b> Тисніть «На старт».']
    ];
    let T = null, n = 0, list = [];
    const place = () => {
        const t = list[n][0](); if (!vis(t)) return;
        const r = t.getBoundingClientRect(), h = T.querySelector('.hole'), b = T.querySelector('.bub');
        Object.assign(h.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
        const w = b.offsetWidth, bh = b.offsetHeight, x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
        let y = r.top - bh - 18; if (y < 12) y = Math.min(innerHeight - bh - 12, r.bottom + 18);
        b.style.left = x + 'px'; b.style.top = y + 'px';
    };
    const end = () => { if (!T) return; T.remove(); T = null; seen.m = 1; keep() };
    const show = () => {
        const b = T.querySelector('.bub'), last = n == list.length - 1;
        b.innerHTML = `<div>${list[n][1]}</div><div class="row"><small>${n + 1} з ${list.length}</small>${last ? '' : '<button class="sk">Пропустити</button>'}<button class="nx">${last ? 'Зрозуміло' : 'Далі'}</button></div>`;
        b.querySelector('.nx').onclick = () => { if (last) end(); else { n++; show() } };
        if (!last) b.querySelector('.sk').onclick = end;
        place();
    };
    const tour = () => {
        if (T) return; list = STEPS.filter(s => vis(s[0]())); if (list.length < 3) return;
        n = 0; T = el('', '<div class="hole"></div><div class="bub"></div>'); T.id = 'tour'; document.body.append(T); show();
    };
    addEventListener('resize', () => T && place());
    addEventListener('keydown', e => {
        if (!T) return; e.stopImmediatePropagation(); e.preventDefault();
        if (e.code == 'Escape') end(); else if (e.code == 'Enter' || e.code == 'Space' || e.code == 'ArrowRight') T.querySelector('.nx').click();
    }, true);

    let R = null, rt = 0;
    const endRace = () => { if (!R) return; R.remove(); R = null; clearTimeout(rt); seen.r = 1; keep() };
    const raceTip = () => {
        const k = s => `<kbd>${s}</kbd>`;
        R = el('', (touch ? '<b>Керування</b><div class="ks"><span>Кермо зліва</span><span>Газ і гальмо справа</span><span>Дрифт: тримайте «Дрифт» у повороті</span></div>'
            : `<b>Керування</b><div class="ks"><span>${k('W')} ${k('↑')} газ</span><span>${k('S')} ${k('↓')} гальмо</span><span>${k('A')} ${k('D')} кермо</span><span>${k('Пробіл')} дрифт у повороті</span><span>${k('Shift')} нітро</span><span>${k('C')} камера</span><span>${k('P')} пауза</span></div>`) + '<button>Зрозуміло</button>');
        R.id = 'tipr'; document.body.append(R); R.querySelector('button').onclick = e => { endRace(); e.target.blur() };
        rt = setTimeout(endRace, 14000);
    };

    let calm = 0;
    setInterval(() => {
        const top = kbLayer(), inMenu = vis($('menu')) && !run && (!top || top.id == 'menu') && $('garg').style.display != 'flex';
        if (T && !inMenu) { T.remove(); T = null } else if (T) place();
        calm = inMenu ? calm + 1 : 0;
        if (!seen.m && !T && calm >= 3) tour();
        if (!seen.r && !R && run && !paused) raceTip(); else if (R && !run) { R.remove(); R = null; clearTimeout(rt) }
    }, 400);

    const more = document.querySelector('.sp[data-sp="more"]');
    if (more) {
        const b = document.createElement('button'); b.className = 'o'; b.textContent = '❓ Показати підказки ще раз'; more.prepend(b);
        b.onclick = () => { seen = {}; keep(); calm = 0; if (typeof closeAll == 'function') closeAll(); if (run) toast('Підказки з’являться в меню та в гонці') };
    }
}
