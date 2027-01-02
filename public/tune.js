/* ===== тюнінг справжніх машин: диски (cars/wh) і обвіс, що підганяється під форму кузова ===== */
const WRIM = [['', 'Заводські'], ['porsche-911-gt2', 'Porsche GT2'], ['porsche-911-carrera', 'Porsche Carrera'], ['bmw-m2', 'BMW M2'], ['bmw-e34', 'BBS глибокі'], ['bmw-m3-e30', 'BBS спиці'], ['audi-rs7', 'Audi RS7'], ['audi-rs5', 'Audi RS5'], ['lamborghini-aventador', 'Lambo Aventador'], ['lamborghini-gallardo', 'Lambo Gallardo'], ['ferrari', 'Ferrari зірка'], ['ford-mustang-shelby', 'Mustang GT500'], ['dodge-challenger-srt', 'Dodge SRT'], ['chevrolet-camaro-pro', 'Camaro'], ['nissan-gtr-r34', 'GT-R R34'], ['nissan-custom-gtr', 'GT-R R35'], ['lexus-lc-500', 'Бронза Lexus'], ['honda-nsx', 'Honda NSX'], ['mazda-rx-7-fd', 'Mazda RX-7'], ['toyota-supra-mk', 'Toyota Supra'], ['toyota-ae86-black', 'Золоті AE86']];
const WRC = {}, WRD = {};

/* розмір колеса: радіус, зовнішній край, де шина і гальма */
function wheelInfo(G) {
    if (G.userData.wm) return G.userData.wm;
    let r = 0, xo = 0, xi = 0; const L = [];
    G.traverse(m => { if (!m.isMesh) return; const P = m.geometry.attributes.position; let q = 0; for (let i = 0; i < P.count; i++) { const d = Math.hypot(P.getY(i), P.getZ(i)); if (d > q) q = d } L.push([m, q]); r = Math.max(r, q) });
    for (const [m, q] of L) {
        const n = m.material.name || '', P = m.geometry.attributes.position; m.userData.tyre = q > r * .93; m.userData.brk = /disc|disk|brake|rotor|cali|ceramic|logo|emblem|ferrari_y/i.test(n);
        if (q > r * .6) for (let i = 0; i < P.count; i++) { const x = P.getX(i); if (Math.hypot(P.getY(i), P.getZ(i)) > r * .6) { if (x > xo) xo = x; if (x < xi) xi = x } }
    }
    return G.userData.wm = { r, xo, xi };
}
function rimGet(id) {
    return WRC[id] || (WRC[id] = realLoader().then(l => new Promise((ok, bad) => l.load('cars/wh/' + id + '.glb', ok, undefined, bad))).then(x => {
        const top = x.scene; top.updateMatrixWorld(true); const G = new T.Group(); G.userData.real = 1;
        top.traverse(m => { if (!m.isMesh) return; const b = realBake(m, top), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.BufferAttribute(b.q, 3)); if (b.u) g.setAttribute('uv', new T.BufferAttribute(b.u, 2)); if (b.ix) g.setIndex(new T.BufferAttribute(b.ix, 1)); realSRGB(m.material); m.material.envMapIntensity = 1.2; const q = new T.Mesh(g, m.material); q.castShadow = true; G.add(q) });
        wheelInfo(G); G.traverse(m => { if (m.userData.tyre && m.material.color && !m.material.map) { m.material.color.set(0x121214); m.material.metalness = 0; m.material.roughness = .85 } }); return WRD[id] = G;
    }).catch(e => { delete WRC[id]; throw e }));
}
/* перефарбувати диск, шину й гальма не чіпати */
const rimTint = (G, c) => { const M = new Map(); G.traverse(m => { if (!m.isMesh || m.userData.tyre || m.userData.brk) return; let t = M.get(m.material); if (!t) { t = m.material.clone(); t.map = null; t.color.set(c); t.metalness = .55; t.roughness = .28; M.set(m.material, t) } m.material = t }) };
function realRims(g, o, D, hi) {
    const id = (WRIM[o.wr | 0] || [''])[0], tint = o.wrc | 0, tk = g.userData.rt = {};
    if (!id) { if (tint && hi) g.w.forEach((w, i) => { const F = D.parts['wheel' + REAL_W[i]]; if (F) { wheelInfo(F); const k = w.sp.children[0]; if (k) { let a = []; F.traverse(m => a.push(m.userData)); let n = 0; k.traverse(m => { Object.assign(m.userData, { tyre: a[n].tyre, brk: a[n].brk }); n++ }); rimTint(k, RIMC[tint - 1]) } } }); return }
    rimGet(id).then(R => {
        if (g.userData.rt !== tk) return; const q = R.userData.wm;
        g.w.forEach((w, i) => {
            const nm = 'wheel' + REAL_W[i]; let f, left = w.piv.position.x < 0;
            if (hi) { if (!D.parts[nm]) return; f = wheelInfo(D.parts[nm]) } else { const s = D.sets[nm]; if (!s) return; f = s.wm || (s.wm = (() => { let r = 0, a = 0, b = 0; for (let k = 0; k < s.p.length; k += 3) { const d = Math.hypot(s.p[k + 1], s.p[k + 2]); if (d > r) r = d } for (let k = 0; k < s.p.length; k += 3) if (Math.hypot(s.p[k + 1], s.p[k + 2]) > r * .6) { a = Math.max(a, s.p[k]); b = Math.min(b, s.p[k]) } return { r, xo: a, xi: b } })()) }
            const s = f.r / q.r, k = R.clone(true); k.userData = { real: 1 }; k.scale.setScalar(s); k.rotation.y = left ? Math.PI : 0; k.position.x = (left ? -1 : 1) * ((left ? -f.xi : f.xo) - q.xo * s + (o.kit == 2 ? .02 : 0));
            if (tint) rimTint(k, RIMC[tint - 1]);
            for (const ch of [...w.sp.children]) { w.sp.remove(ch); if (!ch.userData.real) trash0(ch) }
            w.sp.add(k);
        });
    }).catch(() => toast('Диски не завантажились. Перевірте інтернет'));
}

/* ===== поверхня кузова: верх, перед, зад і бік на сітці 4 см ===== */
const SFC = .04;
function realSurf(D, hi, dk = .5) {
    if (D.sf) return D.sf;
    const nx = 56, nz = 140, ny = 52, X = i => (i + .5 - nx / 2) * SFC, Z = k => (k + .5 - nz / 2) * SFC, top = new Float32Array(nx * nz).fill(-1), fr = new Float32Array(nx * ny).fill(-9), re = new Float32Array(nx * ny).fill(9), sd = new Float32Array(nz * ny).fill(-1), sp = new Uint8Array(nz * ny); let pf = 0;
    const put = (x, y, z) => { const i = Math.floor(x / SFC + nx / 2), k = Math.floor(z / SFC + nz / 2), j = Math.floor(y / SFC); if (i < 0 || k < 0 || j < 0 || i >= nx || k >= nz || j >= ny) return; let a = k * nx + i; if (y > top[a]) top[a] = y; a = j * nx + i; if (z > fr[a]) fr[a] = z; if (z < re[a]) re[a] = z; a = j * nz + k; x = Math.abs(x); if (x > sd[a]) { sd[a] = x; sp[a] = pf } };
    const tri = (P, ix, O, t_) => {
        const n = ix ? ix.length : P.length / 3;
        for (let t = 0; t < n; t += 3) {
            const a = (ix ? ix[t] : t) * 3, b = (ix ? ix[t + 1] : t + 1) * 3, c = (ix ? ix[t + 2] : t + 2) * 3; let m = 0; if (t_) pf = t_[a / 3] ? 1 : 0; for (let q = 0; q < 3; q++) m = Math.max(m, Math.abs(P[a + q] - P[b + q]), Math.abs(P[a + q] - P[c + q]), Math.abs(P[b + q] - P[c + q]));
            const N = Math.min(40, Math.ceil(m / SFC * 1.3)) || 1;
            for (let u = 0; u <= N; u++)for (let v = 0; v <= N - u; v++) { const s = u / N, w = v / N, r = 1 - s - w; put(P[a] * r + P[b] * s + P[c] * w + O.x, P[a + 1] * r + P[b + 1] * s + P[c + 1] * w + O.y, P[a + 2] * r + P[b + 2] * s + P[c + 2] * w + O.z) }
        }
    };
    if (hi) for (const k of ['body', 'doorL', 'doorR']) { const G = D.parts[k]; if (G) G.traverse(m => m.isMesh && (pf = m.userData.paint ? 1 : 0, 1) && tri(m.geometry.attributes.position.array, m.geometry.index && m.geometry.index.array, G.userData.at)) }
    else tri(D.sets.body.p, null, D.sets.body.at, D.sets.body.t);
    const med = l => { l.sort((a, b) => a - b); return l[l.length >> 1] }, near = (A, w, h, i, j, bad, R) => { const l = []; for (let a = -R; a <= R; a++)for (let b = -R; b <= R; b++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < w && q < h && !bad(A[q * w + p])) l.push(A[q * w + p]) } return l.length ? med(l) : null };
    const cell = (v, n) => clamp(Math.floor(v / SFC + n / 2), 0, n - 1), cy = y => clamp(Math.floor(y / SFC), 0, ny - 1);
    const S_ = {
        top: (x, z) => near(top, nx, nz, cell(x, nx), cell(z, nz), v => v < 0, 1) ?? near(top, nx, nz, cell(x, nx), cell(z, nz), v => v < 0, 3) ?? -1,
        front: (x, y) => near(fr, nx, ny, cell(x, nx), cy(y), v => v < -8, 1), rear: (x, y) => near(re, nx, ny, cell(x, nx), cy(y), v => v > 8, 1), side: (z, y) => near(sd, nz, ny, cell(z, nz), cy(y), v => v < 0, 1), paint: (z, y) => sp[cy(y) * nz + cell(z, nz)]
    };
    // край багажника (або даху, якщо задок стрімкий)
    let zr = 0; for (let k = 0; k < nz; k++) if (top[k * nx + nx / 2] > 0) { zr = Z(k); break } let H = 0; for (let k = 0; k < nz; k++) H = Math.max(H, S_.top(0, Z(k)));
    let ze = zr; while (S_.top(0, ze) < dk * H && ze < 0) ze += SFC; ze += .03; let n = 0; while (n++ < 40 && ze < 0 && (S_.top(0, ze + .24) - S_.top(0, ze) > .17 || S_.top(0, ze + .12) - S_.top(0, ze) > .07)) ze += SFC;
    S_.H = H; S_.zr = zr; S_.ze = ze; S_.ye = S_.top(0, ze); S_.hw = 0; for (let x = .1; x < 1.1; x += SFC) if (S_.top(x, ze + .12) > S_.ye - .16) S_.hw = x;
    let fy = 9, ry = 9, sy = 9; for (let j = 2; j < ny; j++) { const y = (j + .5) * SFC; if (fy > 8 && S_.front(0, y) > .4 * nz * SFC * .78) fy = y; if (ry > 8 && S_.rear(.35, y) != null && S_.rear(.35, y) < zr + .35) ry = y; const s = S_.side(0, y); if (sy > 8 && s > .6) sy = y } S_.fy = fy > 8 ? .2 : fy; S_.ry = ry > 8 ? .25 : ry; S_.sy = sy > 8 ? .22 : sy; let zf = 0; for (let y = .2; y < .7; y += .04) zf = Math.max(zf, S_.front(0, y) || 0); S_.zf = zf;
    return D.sf = S_;
}

/* ===== деталі обвісу ===== */
function realKit(g, o, D, hi) {
    const q = CARS[o.br | 0], M_ = q.real, spl = M_.fx ? 0 : o.spl | 0, kit = M_.nk ? 0 : o.kit | 0, hood = o.hood | 0, roof = M_.open ? 0 : o.roof | 0, exh = o.exh | 0;
    if (!(spl > 1 || kit || hood || roof || exh)) return;
    const S_ = realSurf(D, hi, M_.dk), K = new T.Group(), KP = new T.Group(); K.add(KP); g.canopy.add(K);
    const mt = (c, r, m, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0, side: T.DoubleSide, envMapIntensity: 1.2, emissive: e || 0 }), CB = mt(0x16171b, .32, .35), BK = mt(0x08080a, .8), CH = mt(0xc9ced6, .16, .95), pm = mt(q.sk[0], .32, .2);
    if (hi) { let n = 0, b = null; D.parts.body.traverse(m => { if (m.isMesh && m.userData.paint && m.geometry.index.count > n) { n = m.geometry.index.count; b = m.material } }); if (b) { if (!b.map) pm.color.copy(b.color); pm.metalness = b.metalness; pm.roughness = b.roughness } }
    const add = (G, m, x = 0, y = 0, z = 0, p) => { const k = new T.Mesh(G, m); k.position.set(x, y, z); k.castShadow = hi; (p || K).add(k); return k };
    /* смуга з профілів: L[i][j] = [x,y,z]; кожен відтинок профілю окремо, щоб ребра були чіткі */
    const loft = (L, paint, smooth) => {
        const v = [], ix = []; const n = L.length, m = L[0].length;
        if (smooth) { for (const r of L) for (const p of r) v.push(...p); for (let i = 0; i < n - 1; i++)for (let j = 0; j < m - 1; j++) { const a = i * m + j; ix.push(a, a + m, a + 1, a + 1, a + m, a + m + 1) } }
        else for (let j = 0; j < m - 1; j++) { const b = v.length / 3; for (let i = 0; i < n; i++) v.push(...L[i][j], ...L[i][j + 1]); for (let i = 0; i < n - 1; i++) { const a = b + i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); G.setIndex(ix); G.computeVertexNormals(); return body(G, paint);
    };
    const body = (G, paint) => { if (paint === true) { G.setAttribute('pnt', new T.BufferAttribute(new Float32Array(G.attributes.position.count).fill(1), 1)); const k = add(G, pm, 0, 0, 0, KP); k.userData.paint = true; return k } return add(G, paint || CB) };
    const bx = (w, h, d, m, x, y, z, rx) => { const k = add(new T.BoxGeometry(w, h, d), m, x, y, z); if (rx) k.rotation.x = rx; return k };
    const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), ze = S_.ze, hw = clamp(S_.hw, .42, .86), W = M_.W / 2;
    /* спойлер */
    if (spl == 2) {
        /* край кришки багажника для кожного x; зупиняємось там, де кузов уже закінчується */
        const ed = x => { const y0 = S_.ye - .05 - .14 * Math.pow(Math.abs(x) / .8, 2); for (let z = ze - .14; z < ze + .26; z += .02) { const y = S_.top(x, z); if (y >= y0) return [z, y] } return null };
        let w = .1, pr = ed(0) || [ze, S_.ye]; for (let x = .05; x < .92; x += .03) { const e = ed(x); if (!e || Math.abs(e[0] - pr[0]) > .1 || Math.abs(e[1] - pr[1]) > .07) break; w = x; pr = e } w = Math.max(.35, w - .02);
        const xs = lin(-w, w, 28), E = xs.map(x => ed(x) || [ze, S_.ye]), av = (i, k, R = 2) => { let s = 0, n = 0; for (let j = -R; j <= R; j++) if (E[i + j]) { s += E[i + j][k]; n++ } return s / n };
        loft(xs.map((x, i) => { const t = 1 - .8 * Math.pow(Math.abs(x) / w, 6), z = av(i, 0, 6), y = av(i, 1, 6) - .004, yf = clamp(S_.top(x, z + .18), y - .01, y + .07), h = .08 * t; return [[x, yf - .008, z + .18], [x, y + h * .35 + .006, z + .07], [x, y + h, z - .045], [x, y + h - .012, z - .055], [x, y + .01, z - .012], [x, y - .015, z + .03]] }), true);
    }
    if (spl == 3 || spl == 4) {
        const big = spl == 4, w = clamp(hw * 1.08, .62, .9), zc = ze + (big ? .02 : .06), sx = w * .5, yd = S_.top(sx, ze + .12), yb = Math.max(yd, S_.ye) + (big ? .36 : .24), foil = (y, z, c, a, ww, m) => { const P = [[.5, 0], [.3, .035], [0, .05], [-.3, .035], [-.5, .008], [-.3, -.002], [0, -.008], [.3, -.006], [.5, 0]], ca = Math.cos(a), sa = Math.sin(a); return loft(lin(-ww, ww, 16).map(x => P.map(([u, h]) => { const Z_ = u * c, Y_ = h * c * 1.5; return [x, y + Y_ * ca - Z_ * sa, z + Z_ * ca + Y_ * sa] })), m, false) };
        foil(yb, zc, .27, .1, w, big ? true : CB); if (big) foil(yb + .11, zc - .15, .14, .42, w, CB);
        for (const s of [-1, 1]) {
            const e = new T.Shape([[.18, -.09], [.17, .07], [-.14, big ? .22 : .09], [-.24, big ? .2 : .07], [-.22, -.09]].map(p => new T.Vector2(...p))), ep = new T.ExtrudeGeometry(e, { depth: .012, bevelEnabled: false }); ep.rotateY(-Math.PI / 2); const k = add(ep, CB, s * (w + .006) + .006, yb, zc);
            const y1 = S_.top(s * sx, ze + .16) - .03, y2 = S_.top(s * sx, ze + .04) - .03, st = new T.Shape([[.2, y1 - yb], [.05, y2 - yb], [-.02, .0], [.07, .012]].map(p => new T.Vector2(...p))), sg = new T.ExtrudeGeometry(st, { depth: .016, bevelEnabled: false }); sg.rotateY(-Math.PI / 2); add(sg, big ? CB : BK, s * sx + .008, yb, zc);
        }
    }
    /* обвіс */
    if (kit) {
        const ffl = [0, 1].map(i => g.w[i].piv.position), wr = 1.0, zF = Math.max(...g.w.map(w => w.piv.position.z)), zR = Math.min(...g.w.map(w => w.piv.position.z)), rw = g.w[0].piv.position.y;
        /* передня губа */
        const yb = clamp(S_.fy, .1, .5), fx = lin(-W * .9, W * .9, 30), fz = fx.map(x => { let z = null; for (const dy of [0, .04, .08, .12]) { const v = S_.front(x, yb + dy); if (v != null && v > zF && (z == null || v > z)) z = v } return z }); for (let i = 0; i < fz.length; i++) if (fz[i] == null) fz[i] = fz[fz.length - 1 - i] ?? zF + rw * 1.15; const fs = fz.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (fz[i + k] != null) { s += fz[i + k]; n++ } return s / n });
        const y0 = Math.max(.075, yb - .045), ext = kit == 2 ? .085 : .06; loft(fx.map((x, i) => { const z = fs[i], e = ext * (1 - .5 * Math.pow(Math.abs(x) / (W * .9), 4)); return [[x, y0 + .016, z - .2], [x, y0 + .016, z + e], [x, y0, z + e + .004], [x, y0, z - .2]] }), CB);
        loft(fx.map((x, i) => { const z = fs[i]; return [[x, yb + .035, z - .012], [x, y0 + .05, z + .022], [x, y0 + .014, z + .03]] }), true);
        if (kit == 2) for (const s of [-1, 1]) { bx(.006, .05, .16, CB, s * W * .9, y0 + .035, fs[s < 0 ? 1 : 29] - .03) }
        /* пороги в колір кузова */
        const zs = lin(zF - rw * 1.22, zR + rw * 1.22, 18), sy = clamp(S_.sy, .1, .5);
        /* нижній край борту в цієї машини пофарбований чи чорний: поріг робимо таким самим */
        let np = 0; for (const z of zs.slice(2, -2)) for (const d of [.03, .07, .1]) np += S_.paint(z, sy + d) ? 1 : -1;
        for (const s of [-1, 1]) loft(zs.map((z, i) => { const t = Math.sin(Math.PI * clamp(i / 18, .04, .96)) ** .35, x = (S_.side(z, sy + .1) ?? W * .92) - .01, e = (kit == 2 ? .075 : .045) * (.5 + .5 * i / 18); return [[s * (x - .005), sy + .1, z], [s * (x + e * .55 * t), sy + .05, z], [s * (x + e * t), sy + .005, z], [s * (x + e * t), sy - .022, z], [s * (x - .12), sy - .022, z]] }), np > 0 ? true : CB);
        /* дифузор */
        const ry = clamp(S_.ry, .14, .5), dw = W * .6, rz = (S_.rear(0, ry + .06) ?? S_.zr) + .02, df = lin(-dw, dw, 10).map(x => { const z = (S_.rear(x, ry + .06) ?? rz) + .02; return [[x, ry - .075, z + .34], [x, ry - .03, z + .1], [x, ry + .035, z - .045], [x, ry + .05, z - .04], [x, ry + .05, z + .1]] }); loft(df, CB);
        for (const x of lin(-dw * .85, dw * .85, 5)) { const z = (S_.rear(x, ry + .06) ?? rz) + .02, f = new T.Shape([[.3, -.07], [-.07, -.045], [-.06, .03], [.1, -.02]].map(p => new T.Vector2(...p))), fg = new T.ExtrudeGeometry(f, { depth: .01, bevelEnabled: false }); fg.rotateY(-Math.PI / 2); add(fg, CB, x + .005, ry, z) }
        /* розширення арок */
        if (kit == 2) for (const w of g.w) {
            const p = w.piv.position, s = Math.sign(p.x), r = p.y, A = lin(-.1, Math.PI + .1, 30), side = (a, k) => S_.side(p.z + Math.cos(a) * r * k, p.y + Math.sin(a) * r * k); let X0 = 0; for (const a of A) { const v = side(a, 1.36); if (v) X0 = Math.max(X0, Math.min(v, W)) } X0 += .035;
            loft(A.map(a => { const t = Math.min(1, Math.sin(clamp(a, .02, Math.PI - .02)) * 1.6 + .35), b = side(a, 1.46) ?? X0 - .06, c = (k, x) => [s * x, Math.max(.11, p.y + Math.sin(a) * r * k), p.z + Math.cos(a) * r * k], x1 = b + (X0 - b) * t; return [c(1.12, x1 - .1), c(1.1, x1 - .004), c(1.13, x1 + .008), c(1.24, x1), c(1.36, b + (x1 - b) * .55), c(1.46, b - .006)] }), true, true);
        }
    }
    /* капот */
    if (hood) {
        let zw = S_.zf; const zf = Math.max(...g.w.map(w => w.piv.position.z)), zc = zf - .1, sf = (x, z) => S_.top(x, z);
        if (hood == 1) { const w = .24, zs = lin(zc + .2, zc - .42, 12), h = (u, v) => .075 * Math.pow(1 - v, .7) * (1 - Math.pow(Math.abs(u), 5)); loft(zs.map((z, i) => lin(-1, 1, 12).map(u => [u * w, sf(u * w, z) + h(u, i / 12) - .004, z])), true, true); loft(lin(-1, 1, 12).map(u => [[u * w * .93, sf(u * w, zc + .2) + .006, zc + .192], [u * w * .93, sf(u * w, zc + .2) + h(u, 0) * .8 + .002, zc + .192]]), BK); loft(lin(-1, 1, 12).map(u => [[u * w, sf(u * w, zc + .2) + h(u, 0) - .004, zc + .2], [u * w * .94, sf(u * w, zc + .2) + h(u, 0) * .8, zc + .19]]), true) }
        if (hood == 2) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = zc + .12 - i * .085, x0 = s * (.2 + i * .012), x1 = s * (.42 - i * .012); loft(lin(x0, x1, 6).map(x => [[x, sf(x, z + .03) + .004, z + .03], [x, sf(x, z - .03) + .022, z - .03]]), CB); loft(lin(x0, x1, 6).map(x => [[x, sf(x, z - .03) + .02, z - .031], [x, sf(x, z - .035) + .002, z - .036]]), BK) }
        if (hood == 3) { const y = sf(0, zc - .1), sc = new T.Shape([[.26, -.05], [.24, .1], [.1, .135], [-.2, .09], [-.3, -.03]].map(p => new T.Vector2(...p))), G = new T.ExtrudeGeometry(sc, { depth: .3, bevelSize: .02, bevelThickness: .02, bevelSegments: 3 }); G.rotateY(-Math.PI / 2); add(G, CB, .15, y, zc - .1); bx(.27, .075, .01, BK, 0, y + .05, zc + .165, -.13); for (const s of [-1, 1]) bx(.05, .035, .24, CH, s * .175, y + .035, zc - .12) }
    }
    /* дах */
    if (roof) {
        let zt = 0, yt = 0; for (let z = -1.4; z < .9; z += .04) { const y = S_.top(0, z); if (y > yt + .002) { yt = y; zt = z } } const rt = (x, z) => S_.top(x, z), rx = .48;
        if (roof == 1) { let z = zt; while (rt(0, z + .04) > yt - .05 && z < zt + .7) z += .04; z -= .06; const y = rt(0, z); bx(1.02, .03, .05, BK, 0, y + .05, z); for (const s of [-1, 1]) bx(.03, .09, .05, BK, s * .47, y + .015, z); const lm = mt(0xfff6d8, .2, 0, 0xffe9a8); for (let i = 0; i < 5; i++) { const x = (i - 2) * .2, c = new T.CylinderGeometry(.082, .06, .07, 20); c.rotateX(Math.PI / 2); add(c, BK, x, y + .125, z); const l = new T.CircleGeometry(.07, 20); add(l, lm, x, y + .125, z + .037) } }
        if (roof == 2) { const a = zt + .28, b = zt - .62; for (const s of [-1, 1]) { loft(lin(a, b, 10).map(z => [[s * .5 - .012, rt(s * .48, z) + .035, z], [s * .5 + .012, rt(s * .48, z) + .035, z], [s * .5 + .012, rt(s * .48, z) + .06, z], [s * .5 - .012, rt(s * .48, z) + .06, z], [s * .5 - .012, rt(s * .48, z) + .035, z]]), CH); for (const z of [a, b]) bx(.03, .06, .06, BK, s * .5, rt(s * .48, z) + .02, z) } const yy = Math.max(rt(0, a - .1), rt(0, b + .1), yt) + .075; for (const z of [a - .15, b + .15]) bx(1.1, .025, .05, CH, 0, yy, z); const bxg = new T.BoxGeometry(.72, .24, .92, 6, 3, 6), P = bxg.attributes.position; for (let i = 0; i < P.count; i++) { const k = P.getY(i) > 0 ? 1 - .25 * Math.pow(Math.abs(P.getZ(i)) / .46, 4) - .1 : 1; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k) } bxg.computeVertexNormals(); add(bxg, mt(0x1b1d22, .35, .1), 0, yy + .135, (a + b) / 2) }
        if (roof == 3) { const w = .2, z0 = zt + .22, zs = lin(z0, z0 - .46, 10), h = (u, v) => .11 * Math.pow(1 - v, .8) * (1 - Math.pow(Math.abs(u), 6)); loft(zs.map((z, i) => lin(-1, 1, 10).map(u => [u * w, rt(u * w, z) + h(u, i / 10) - .004, z])), true, true); loft(lin(-1, 1, 10).map(u => [[u * w * .9, rt(u * w, z0) + .008, z0 - .01], [u * w * .9, rt(u * w, z0) + h(u, 0) * .82, z0 - .01]]), BK) }
        if (roof == 4) { const gr = mt(0x1f6b33, .85), t = new T.Group(); t.position.set(0, yt + .02, zt - .1); t.rotation.x = -Math.PI / 2 + .06; t.scale.setScalar(.62); K.add(t); for (let i = 0; i < 4; i++) add(new T.ConeGeometry(.42 - i * .08, .55, 12), gr, 0, -.55 + i * .36, .3, t); add(new T.CylinderGeometry(.05, .06, .3, 8), mt(0x6b4423, .9), 0, -.95, .3, t); const C4 = [0xe10600, 0xffc400, 0x1e88e5, 0xffffff]; for (let i = 0; i < 22; i++) { const a = i * 2.4, v = i / 22, r = .4 * (1 - v) + .04; add(new T.SphereGeometry(.035, 8, 6), mt(C4[i % 4], .3, .2), Math.cos(a) * r, -.7 + v * 1.35, .3 + Math.sin(a) * r, t) } for (const y of [-.5, .1]) bx(1.15, .02, .03, mt(0xe10600, .6), 0, yt + .03, zt - .1 - y * .6) }
        if (roof == 5) { const C5 = [[0xe10600, 0xffe08a], [0x1565c0, 0xffffff], [0x2e7d32, 0xe10600], [0xffb300, 0xe10600]], B5 = [[-.24, 0, .1, .34, .24, .34], [.2, 0, .14, .38, .3, .3], [-.18, 0, -.3, .4, .28, .32], [.24, 0, -.28, .3, .2, .36]]; B5.forEach(([x, , z, a, h, b], i) => { const y = rt(x, zt + z) + h / 2, [c, r] = C5[i]; bx(a, h, b, mt(c, .55), x, y, zt + z); bx(a + .008, h + .008, .05, mt(r, .5), x, y, zt + z); bx(.05, h + .008, b + .008, mt(r, .5), x, y, zt + z); for (const s of [-1, 1]) { const t = new T.TorusGeometry(.045, .014, 6, 12); const k = add(t, mt(r, .5), x + s * .04, y + h / 2 + .03, zt + z); k.rotation.z = s * .5 } }) }
    }
    /* вихлоп */
    if (exh) {
        const ry = clamp(S_.ry, .16, .5) + .02, tip = (x, y, z, r, sd) => { const G = new T.LatheGeometry([[r * .9, 0], [r, .01], [r * 1.06, .2], [r * 1.1, .215], [r * .98, .212], [r * .88, .12]].map(p => new T.Vector2(...p)), 22); G.rotateX(-Math.PI / 2); const k = add(G, CH, x, y, z); const d = new T.CircleGeometry(r * .9, 20); d.rotateY(Math.PI); const e = add(d, BK, x, y, z - .11); if (sd) { k.rotation.y = sd * Math.PI / 2; e.rotation.y = sd * Math.PI / 2; e.position.set(x + (sd < 0 ? 1 : -1) * -.0, y, z) } }, back = (x) => (S_.rear(x, ry + .05) ?? S_.zr) + .15;
        if (exh == 1) for (const s of [-1, 1]) tip(s * W * .55, ry, back(W * .55), .055);
        if (exh == 2) for (const s of [-1, 1]) for (const d of [-.065, .065]) tip(s * W * .55 + d, ry, back(W * .55), .05);
        if (exh == 4) for (const d of [-.07, .07]) tip(d, ry + .01, back(0), .058);
        if (exh == 3) { const zR = Math.min(...g.w.map(w => w.piv.position.z)) + g.w[2].piv.position.y * 1.35; for (const s of [-1, 1]) for (const d of [0, .13]) { const x = (S_.side(zR + d, S_.sy + .06) ?? W * .9) - .06, G = new T.CylinderGeometry(.045, .042, .2, 20, 1, true); G.rotateZ(Math.PI / 2); add(G, CH, s * x, S_.sy + .005, zR + d); const e = new T.CircleGeometry(.041, 18); e.rotateY(s * Math.PI / 2); add(e, BK, s * (x + .07), S_.sy + .005, zR + d) } }
    }
    if (KP.children.length) { KP.userData.real = 0; (g.userData.rp || (g.userData.rp = [])).push(KP) }
    return KP;
}
const realLow = o => [0, -.04, .07][o.low | 0] || 0;

/* ===== гараж: вкладки «Колеса» й «Деталі» для справжніх машин ===== */
const realGar1 = garage;
garage = function () {
    realGar1(); const q = CARS[cur('br')], M_ = q.real; if (!M_) return; const G = $('gar');
    const P_ = t => `<p>${t}</p>`, opts = (key, L) => `<div class="sw">${L.map(([i, n, im]) => `<button data-set="${key}:${i}" class="${(cur(key) | 0) == i ? 'on' : ''}">${im || ''}${n}</button>`).join('')}</div>`;
    if (gtab == 2) G.innerHTML = `<div class="bal">💰 ${sv.money}</div>` + P_('Диски від справжніх машин') + `<div class="sw rims">${WRIM.map(([id, n], i) => `<button data-set="wr:${i}" class="${(cfg.wr | 0) == i ? 'on' : ''}">${id ? `<img src="cars/wh/${id}.webp" width="54" height="54" alt="" loading="lazy">` : '<i>🏭</i>'}${n}</button>`).join('')}</div>` + P_('Колір дисків') + `<div class="sw"><button data-set="wrc:0" class="${cfg.wrc | 0 ? '' : 'on'}">Рідний</button>${RIMC.map((c, i) => `<b data-set="wrc:${i + 1}" style="background:${hex(c)}" class="${cfg.wrc == i + 1 ? 'on' : ''}"></b>`).join('')}</div>` + P_('Шини під погоду') + opts('ty', [[0, 'Сухі'], [1, 'Дощ'], [2, 'Злива']]);
    if (gtab == 3) {
        const a = G.querySelectorAll('[data-set^="spl:"]'); if (M_.fx) { const d = a[0] && a[0].parentElement; if (d) d.innerHTML = '<button class="on" disabled>Заводське крило</button>' } else if (!M_.wg && a[1]) a[1].remove();
        if (M_.nk) G.querySelectorAll('[data-set^="kit:"]').forEach((b, i) => i && b.remove());
        if (M_.open) G.querySelectorAll('[data-set^="roof:"]').forEach((b, i) => i && b.remove());
        for (const k of ['fw', 'rw']) { const b = G.querySelector(`[data-set^="${k}:"]`); if (b) { const d = b.parentElement, t = d.previousElementSibling; d.remove(); if (t && t.tagName == 'P') t.remove() } }
    }
};
if (CARS[cfg.br].real) { showBuild(); labels() }
