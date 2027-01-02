/* ===== поліція на справжніх машинах: синьо-білий принт без слів, мигалка й стробоскопи ===== */
const COP_CARS = ['dodge-challenger-srt', 'audi-rs7', 'bmw-m2', 'volvo-v60', 'subaru-impreza'], COP_BR = COP_CARS.map(id => REAL_BY.find(i => CARS[i].real.id === id));
/* щит із блискавкою й зіркою, без жодних слів */
function copShield(g, x, y, r) {
    g.save(); g.translate(x, y); g.scale(r / 100, r / 100);
    const sh = k => { g.beginPath(); g.moveTo(0, -100 * k); g.quadraticCurveTo(44 * k, -74 * k, 84 * k, -78 * k); g.quadraticCurveTo(92 * k, 34 * k, 0, 104 * k); g.quadraticCurveTo(-92 * k, 34 * k, -84 * k, -78 * k); g.quadraticCurveTo(-44 * k, -74 * k, 0, -100 * k); g.fill() };
    g.fillStyle = '#ffffff'; sh(1.12); g.fillStyle = '#f4b90d'; sh(1); g.fillStyle = '#0a1c52'; sh(.87);
    g.fillStyle = '#dfe7f3'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? 30 : 62; g.lineTo(Math.cos(a) * q, Math.sin(a) * q - 6) } g.fill();
    g.fillStyle = '#0a1c52'; g.beginPath(); g.arc(0, -6, 31, 0, 7); g.fill();
    g.fillStyle = '#ffd21a'; g.beginPath(); for (const [u, v] of [[8, -32], [-17, 0], [-3, 0], [-9, 22], [17, -11], [3, -11]]) g.lineTo(u, v); g.fill(); g.restore();
}
/* принт боку: ліворуч корма, праворуч ніс; колісні арки P: [[u,v,ru,rv],...] вирізаємо */
function copSide(P) {
    const q = QL >= 2 ? 1 : .5, t = tex(2048 * q, 512 * q, g => {
        g.scale(q, q); g.clearRect(0, 0, 2048, 512);
        const N = '#0a1c52', B = '#1558f0', Y = '#ffd21a', poly = (c, L) => { g.fillStyle = c; g.beginPath(); L.forEach(p => g.lineTo(...p)); g.fill() }, K = .55, sl = (x, w, a, b, c) => poly(c, [[x + (b - a) * K, a], [x + w + (b - a) * K, a], [x + w, b], [x, b]]);
        /* темний низ, що звужується до носа */
        poly(N, [[0, 120], [470, 120], [560, 176], [1260, 176], [1390, 250], [2048, 300], [2048, 512], [0, 512]]);
        poly(B, [[0, 92], [486, 92], [574, 148], [1276, 148], [1404, 222], [2048, 274], [2048, 292], [1396, 242], [1266, 168], [566, 168], [476, 112], [0, 112]]);
        /* шахова смуга з нахилом, що розчиняється вперед */
        for (let i = 0; i < 30; i++) for (let j = 0; j < 3; j++) { const f = 1 - i / 30; if ((i + j) % 2 || (i > 20 && j == 0) || (i > 25 && j < 2)) continue; g.globalAlpha = Math.min(1, f * 1.6 + .15); sl(-60 + i * 52 - j * 34 * K, 52, 262 + j * 34, 296 + j * 34, '#f2f6fb') } g.globalAlpha = 1;
        poly(Y, [[0, 376], [1500, 376], [1560, 398], [2048, 398], [2048, 412], [1552, 412], [1494, 392], [0, 392]]);
        /* швидкі штрихи на передньому крилі */
        for (const [x, w, c] of [[1500, 54, '#f2f6fb'], [1592, 38, B], [1666, 26, '#f2f6fb'], [1726, 16, Y]]) sl(x, w, 256, 372, c);
        copShield(g, 1120, 268, 104);
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
        for (const [u, v, ru, rv] of P) { g.beginPath(); g.ellipse(u * 2048, (1 - v) * 512, ru * 2048, rv * 512, 0, 0, 7); g.fill() }
    }); t.anisotropy = 8; return t;
}
const copTop = (() => { const C = {}; return k => C[k] || (C[k] = tex(512, 512, g => {
    g.clearRect(0, 0, 512, 512); const N = '#0a1c52', Y = '#ffd21a', B = '#1558f0', poly = (c, L) => { g.fillStyle = c; g.beginPath(); L.forEach(p => g.lineTo(...p)); g.fill() };
    if (k == 'hood') { for (const s of [0, 1]) { g.save(); if (s) { g.translate(512, 0); g.scale(-1, 1) } poly(N, [[0, 0], [150, 0], [206, 512], [96, 512], [0, 250]]); poly(B, [[160, 0], [176, 0], [232, 512], [216, 512]]); poly(Y, [[186, 0], [194, 0], [248, 512], [240, 512]]); g.restore() } copShield(g, 256, 250, 92) }
    else { g.fillStyle = N; g.fillRect(0, 0, 512, 512); g.fillStyle = Y; g.fillRect(0, 486, 512, 10); g.fillStyle = '#f2f6fb'; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) g.fillRect(i * 32, 410 + j * 32, 32, 32) }
}), C[k].anisotropy = 8, C[k]) })();
/* латка, що лягає на поверхню кузова; P(u,v) -> [x,y,z] або null */
function skinPatch(P, nu, nv, map) {
    const v = [], uv = [], ix = [], ok = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i / nu, j / nv); ok.push(!!p); v.push(...(p || [0, 0, 0])); uv.push(i / nu, j / nv) }
    const n = nu + 1, far = (a, b) => Math.hypot(v[a * 3] - v[b * 3], v[a * 3 + 1] - v[b * 3 + 1], v[a * 3 + 2] - v[b * 3 + 2]) > .2;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; if (ok[a] && ok[b] && ok[c] && ok[d] && !far(a, b) && !far(a, c) && !far(b, d)) ix.push(a, b, d, a, d, c) }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals();
    return new T.Mesh(G, new T.MeshStandardMaterial({ map, transparent: true, side: T.DoubleSide, roughness: .72, metalness: 0, envMapIntensity: .3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, depthWrite: false }));
}
/* мигалка: плаский ліхтар на всю ширину даху, два кольори блимають по черзі */
function copBar(w) {
    const on = new T.Group(), st = new T.Group(), sh = (a, d) => { const s = new T.Shape(), r = d * .48; s.moveTo(-a + r, -d / 2); s.lineTo(a - r, -d / 2); s.quadraticCurveTo(a, -d / 2, a, 0); s.quadraticCurveTo(a, d / 2, a - r, d / 2); s.lineTo(-a + r, d / 2); s.quadraticCurveTo(-a, d / 2, -a, 0); s.quadraticCurveTo(-a, -d / 2, -a + r, -d / 2); return s };
    const ex = (s, h, m, y, p) => { const k = new T.Mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2), m); k.position.y = y; p.add(k); return k };
    const bk = new T.MeshStandardMaterial({ color: 0x111317, roughness: .45, metalness: .3 });
    ex(sh(w, .27), .03, bk, .035, st); ex(sh(w * .985, .25), .012, bk, .128, st);
    for (const x of [-.72, .72]) { const f = new T.Mesh(new T.BoxGeometry(.05, .05, .2), bk); f.position.set(x * w, .02, 0); st.add(f) }
    const mid = new T.Mesh(new T.BoxGeometry(w * .34, .06, .235), new T.MeshStandardMaterial({ color: 0x1b1e24, roughness: .2, metalness: .5 })); mid.position.y = .096; st.add(mid);
    /* [червоні лінза й сяйво, сині лінза й сяйво]: порядок важливий, ним блимає режим погоні */
    [[1, 0xff1a1a], [-1, 0x1d5bff]].forEach(([s, c]) => {
        const L = sh(w * .405, .245), off = ex(L, .072, new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.42), roughness: .12, metalness: 0, transparent: true, opacity: .93, envMapIntensity: 1.6 }), .058, st); off.position.x = s * w * .578;
        const l = ex(sh(w * .407, .25), .074, new T.MeshBasicMaterial({ color: new T.Color(c).lerp(new T.Color(0xffffff), .22) }), .057, on); l.position.x = s * w * .578;
        const g = new T.Sprite(new T.SpriteMaterial({ map: dot, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); g.position.set(s * w * .58, .11, 0); g.scale.set(2.3, 1.5, 1); on.add(g);
    });
    return { on, st };
}
function copCar(i) {
    const br = COP_BR[i % COP_BR.length], o = { num: 7 + i, br, acc: 0x15181d, liv: 0, rim: 0, neon: 0, hero: false, suit: 0x101a3a, suit2: 0x15181d, helm: 0xf4f6f8, fin: 0 }, c = 0xf5f7fa, g = car(c, o), lights = new T.Group(), M_ = CARS[br].real;
    const dress_ = () => {
        const D = g.userData.hiCop && REAL_RD['hi/' + M_.id] || REAL_RD['lo/' + M_.id], S_ = realSurf(D, !!g.userData.hiCop, M_.dk);
        const y0 = S_.sy + .09, y1 = Math.min(S_.H * .69, 1.02), L = M_.L / 2, wh = g.w.slice(0, 4).map(w => w.piv.position).filter(p => p.x > 0).map(p => [p.z, p.y, p.y * 1.12 + .02]), med = l => { l.sort((p, q) => p - q); return l[l.length >> 1] };
        /* бік: згладжена відстань; над колесом продовжуємо крило, а саму арку вирізано на картинці */
        const sx = (z, y) => { const l = []; for (const w of wh) if (Math.hypot(z - w[0], y - w[1]) < w[2] + .07) y = Math.max(y, w[1] + Math.sqrt(Math.max(0, (w[2] + .07) ** 2 - (z - w[0]) ** 2))); for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { const s = S_.side(z + a * .04, y + b * .04); if (s > M_.W * .3) l.push(s) } return l.length < 6 ? null : med(l) };
        const ym = (y0 + y1) / 2, xm = Math.max(sx(0, ym) || 0, .6); let za = -.5, zb = .5; while (za > -L * .93 && (sx(za - .04, ym) || 0) > xm - .1) za -= .04; while (zb < L * .9 && (sx(zb + .04, ym) || 0) > xm - .09) zb += .04;
        const gr = {}, at = (i, j) => gr[i + '_' + j] ?? (gr[i + '_' + j] = sx(za + (zb - za) * i / 72, y0 + (y1 - y0) * j / 12) ?? 0), sm = (i, j) => { let s = 0, n = 0; for (let a = -1; a <= 1; a++) { const x = i + a < 0 || i + a > 72 ? 0 : at(i + a, j); if (x) { s += x; n++ } } return at(i, j) && n ? s / n : 0 };
        const side = copSide(wh.map(w => [(w[0] - za) / (zb - za), (w[1] - y0) / (y1 - y0), w[2] / (zb - za), w[2] / (y1 - y0)]));
        for (const s of [1, -1]) g.canopy.add(skinPatch((u, v) => { const x = sm(Math.round(u * 72), Math.round(v * 12)); return x ? [s * (x + .009), y0 + (y1 - y0) * v, za + (zb - za) * u] : null }, 72, 12, side));
        /* капот і дах */
        const lay = (z1, z0, w, k, e = .01) => { const T_ = (x, z) => { const l = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const y = S_.top(x + a * .05, z + b * .05); if (y > .4) l.push(y) } return l.length ? med(l) : 0 }; g.canopy.add(skinPatch((u, v) => { const x = (u - .5) * w, z = z1 + (z0 - z1) * v, y = T_(x, z); return y ? [x, y + e, z] : null }, 20, 20, copTop(k))) };
        lay(L * .82, L * .44, M_.W * .56, 'hood');
        /* мигалка на даху */
        let zc = 0, b = 0; for (let z = -1.2; z < 1; z += .04) { const y = S_.top(0, z); if (y > b + .004) { b = y; zc = z } } let z2 = zc, zk = zc; while (S_.top(0, z2 + .04) > b - .035) z2 += .04; while (S_.top(0, zk - .04) > b - .035) zk -= .04; zc = clamp(z2 - .22, zk, z2);
        let w = .3; while (w < .7 && S_.top(w + .04, zc) > b - .06) w += .04; w = clamp(w, .46, .62);
        lay(z2 - .02, zk + .04, w * 2.02, 'roof', .006);
        const bar = copBar(w), y = S_.top(0, zc) - .012, low = g.canopy.position.y; bar.st.position.set(0, y, zc); g.canopy.add(bar.st);
        while (lights.children.length) lights.remove(lights.children[0]); const [rl, rg, bl, bg] = bar.on.children, A = [new T.Group(), new T.Group(), new T.Group(), new T.Group()]; [rl, rg, bl, bg].forEach((m, k) => A[k].add(m)); A.forEach(k => { k.children[0].position.y += y + low; k.children[0].position.z += zc });
        /* маленькі стробоскопи: у решітці й під заднім склом */
        const yf = S_.fy + .3, led = (x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(.13, .03, .025), new T.MeshBasicMaterial({ color: new T.Color(c).lerp(new T.Color(0xffffff), .3) })); m.position.set(x, y, z); A[k].add(m); const s = new T.Sprite(new T.SpriteMaterial({ map: dot, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.position.set(x, y, z); s.scale.set(.8, .5, 1); A[k + 1].add(s) };
        for (const s of [1, -1]) { const c = s > 0 ? 0xff1a1a : 0x1d5bff, k = s > 0 ? 0 : 2, x = s * .2, f = S_.front(x, yf), r = S_.rear(x, S_.ye - .1); if (f > 0) led(x, yf + low, f + .015, c, k); if (r < 0) led(x, S_.ye - .1 + low, r - .015, c, k) }
        lights.add(...A);
    };
    g.userData.onReal = dress_; if (g.userData.ready) dress_();
    if (QL >= 2 && !LITE && !MOBILE) realGet(M_.id, true).then(D => { if (!g.parent) return; g.userData.hiCop = 1; realApply(g, c, o, true, D) }).catch(() => { });
    g.add(lights); return { g, lights };
}
