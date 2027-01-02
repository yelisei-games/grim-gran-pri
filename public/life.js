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

/* ===== реалістичний пілот: модель людини MakeHuman (CC0), комбінезон, обличчя, шолом у руці ===== */
{
    let G0 = null, P_ = null;
    const load = () => P_ || (P_ = realLoader().then(l => new Promise((ok, bad) => l.load('human/pilot.glb', ok, undefined, bad))).then(x => { G0 = []; x.scene.traverse(m => { if (m.isMesh) G0.push(m.geometry) }); if (showCar && showCar.userData.pilot && !pAn) showBuild() }).catch(() => { P_ = null }));
    const hat = () => {
        const g = new T.Group(), red = new T.MeshStandardMaterial({ color: 0xc4121c, roughness: .85, side: T.DoubleSide }), fur = new T.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 1 }), L = [], n = 14, m = 24;
        for (let i = 0; i <= n; i++) { const k = i / n, r = .118 * (1 - k) + .008, x = .16 * Math.pow(k, 2.2), y = .17 * Math.sin(k * 2.1), z = -.05 * k * k; for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, f = 1 + Math.sin(a * 5 + k * 9) * .03 * k; L.push(x + Math.cos(a) * r * f, y, z + Math.sin(a) * r * 1.12 * f) } }
        const ix = []; for (let i = 0; i < n; i++)for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, a + 1, b, b + 1) }
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(L, 3)); G.setIndex(ix); G.computeVertexNormals(); g.add(new T.Mesh(G, red));
        const t = new T.Mesh(new T.TorusGeometry(.118, .026, 10, 36).rotateX(Math.PI / 2).scale(1, 1, 1.12), fur); g.add(t);
        const p = new T.Mesh(new T.SphereGeometry(.036, 16, 12), fur); p.position.set(.168, .17 * Math.sin(2.1) - .012, -.05); g.add(p); return g;
    };
    const pilot0 = pilot;
    pilot = function (o, stand, hero) {
        if (!stand || !hero) return pilot0(o, stand, hero);
        if (!G0) { load(); return pilot0(o, stand, hero) }
        const { suit = 0xd7191c, suit2 = 0xffffff, num = 7, name = '' } = o, g = new T.Group();
        const Z = [0xc48a69, suit, suit2, 0x17181d, 0x1c1d23, 0x18191d, 0xb57a68, 0x5c4031, 0x35231a, 0xd8d3cc, 0x4d7190, 0x07070a, 0xb58670].map(c => new T.Color(c));
        const mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: .66, metalness: .02, envMapIntensity: .5, side: T.DoubleSide });
        /* смуги комбінезона малюються в шейдері, тому краї рівні на будь-якій відстані */
        mt.onBeforeCompile = sh => {
            sh.uniforms.uAcc = { value: new T.Color(suit2) };
            sh.vertexShader = 'varying vec2 vF;varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv;vP=position;');
            sh.fragmentShader = 'uniform vec3 uAcc;varying vec2 vF;varying vec3 vP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
            if(vF.x>.6&&vF.x<1.4&&vP.y<1.56){vec3 dk=vec3(.012,.013,.017);
            diffuseColor.rgb=mix(diffuseColor.rgb,uAcc,smoothstep(-.012,.012,vF.y));
            diffuseColor.rgb=mix(diffuseColor.rgb,dk,smoothstep(-.085,-.07,vF.y)*(1.-smoothstep(-.035,-.02,vF.y)));
            float belt=(1.-smoothstep(.02,.024,abs(vP.y-1.085)))*(1.-smoothstep(.2,.22,abs(vP.x)));
            float zip=(1.-smoothstep(.004,.006,abs(vP.x)))*step(.05,vP.z)*step(1.1,vP.y);
            float knee=(1.-smoothstep(.045,.05,abs(vP.y-.545)))*step(.05,vP.z)*(1.-smoothstep(.22,.24,abs(vP.x)));
            diffuseColor.rgb=mix(diffuseColor.rgb,dk,max(belt,max(zip,knee*.85)));}`);
        };
        for (const src of G0) {
            const G = src.clone(), u = G.attributes.uv, p = G.attributes.position, col = new Float32Array(p.count * 3);
            for (let i = 0; i < p.count; i++) { const z = Math.round(u.getX(i)), c = Z[z] || Z[0], k = 1 + (Math.sin(p.getX(i) * 911 + p.getY(i) * 557 + p.getZ(i) * 733) * (z == 8 ? .22 : z == 1 || z == 2 ? .025 : .03)); col.set([c.r * k, c.g * k, c.b * k], i * 3) }
            G.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.Mesh(G, mt); m.castShadow = true; g.add(m);
        }
        const badge = (w, h, x, y, z, ry, fn) => { const m = new T.Mesh(new T.PlaneGeometry(w, h).rotateY(ry), new T.MeshStandardMaterial({ map: tex(256, 192, fn), transparent: true, roughness: .6, depthWrite: false })); m.material.userData.own = true; m.position.set(x, y, z); g.add(m) };
        badge(.17, .128, 0, 1.36, .19, 0, x => { x.textAlign = 'center'; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(20, 12); x.lineTo(236, 12); x.lineTo(214, 100); x.lineTo(42, 100); x.fill(); x.fillStyle = '#14213d'; x.font = "54px 'Russo One',sans-serif"; x.fillText('ПЕРУН', 128, 76, 236); x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 5; x.font = "italic 38px 'Russo One',sans-serif"; for (const [t, px, py] of [['APEX', 66, 150], ['NITRO', 184, 150], ['ZORYA', 128, 186]]) { x.strokeText(t, px, py); x.fillText(t, px, py) } });
        badge(.24, .18, 0, 1.33, -.105, Math.PI, x => { x.textAlign = 'center'; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.lineWidth = 7; x.font = "40px 'Russo One',sans-serif"; const t = name || 'ПЕРУН'; x.strokeText(t, 128, 50, 236); x.fillText(t, 128, 50, 236); x.font = "118px 'Russo One',sans-serif"; x.strokeText(num, 128, 164); x.fillText(num, 128, 164) });
        const col = new T.Mesh(new T.CylinderGeometry(.064, .075, .045, 28, 1, true), new T.MeshStandardMaterial({ color: suit2, roughness: .7, side: T.DoubleSide })); col.position.set(0, 1.545, 0.033); col.rotation.x = .22; g.add(col);
        const h = helmet(o, hero); h.position.set(.275, 1.215, .27); h.rotation.set(.12, .5, -.18); h.scale.setScalar(.9); g.add(h);
        if (NY.on()) { const q = hat(); q.position.set(0, 1.785, .065); q.rotation.set(-.14, 0, -.06); g.add(q) }
        return g;
    };
    load();
}

/* ===== новорічний зал: ялинка біля машини, гірлянди, кулі, сніг; плюс деталі гаража ===== */
{
    let done = false, snow = null, neon = [], sway = [];
    function decorate() {
        const R_ = SAL.room, std = (c, r = .5, m = 0, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, fog: false }, o)), put = (g, m, x, y, z, p = R_) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q };
        /* деталі: стопки шин, візок з інструментами, кубки */
        const tire = std(0x0d0d0f, .85), rimM = std(0xb9c0ca, .25, .9);
        for (const [x, z, n] of [[-9.4, -9.5, 4], [-8.4, -10.2, 3]]) for (let i = 0; i < n; i++) { put(new T.TorusGeometry(.42, .17, 12, 28).rotateX(Math.PI / 2), tire, x, .17 + i * .33, z); put(new T.TorusGeometry(.25, .03, 8, 24).rotateX(Math.PI / 2), rimM, x, .27 + i * .33, z) }
        const red = std(0xb5121b, .32, .45), ch = std(0xd5dae1, .2, .95), bk = std(0x111214, .6, .2);
        put(rbox(2, 1.15, .75, .05), red, 8.6, .74, -10.4); put(rbox(2.08, .08, .8, .03), bk, 8.6, 1.36, -10.4); for (let i = 0; i < 4; i++) put(new T.BoxGeometry(1.8, .035, .03), ch, 8.6, .4 + i * .25, -10.01); for (const s of [-.85, .85]) put(new T.CylinderGeometry(.11, .11, .1, 14).rotateZ(Math.PI / 2), bk, 8.6 + s, .11, -10.4);
        const gold = std(0xf2c14e, .22, .95), cup = [[0, 0], [.17, 0], [.17, .04], [.05, .08], [.035, .24], [.07, .28], [.16, .4], [.19, .56], [.17, .56], [.14, .42], [0, .34]].map(([x, y]) => new T.Vector2(x, y));
        for (const [x, k] of [[8.15, 1], [8.65, 1.35], [9.15, .85]]) { const q = put(new T.LatheGeometry(cup, 22), gold, x, 1.4, -10.4); q.scale.setScalar(k) }
        if (!NY.on()) return;
        /* ялинка з подарунками праворуч за машиною */
        const tm = std(0xffffff, .85, 0, { vertexColors: true, color: 0xaaaaaa }), tp = [], tc = [];
        const add = (g, x, z, sc) => { const q = put(g, tm, x, 0, z); q.scale.setScalar(sc) };
        add(NY.treeGeo(), -6.4, -7.2, .62); NY.treeLights(tp, tc, -6.4, -7.2, .62, LITE ? 60 : 150);
        add(NY.giftGeo(0xd7191c, 0xffd23f), -5.1, -6.2, .55); add(NY.giftGeo(0x1565c0, 0xf4f8ff), -7.6, -6, .45); add(NY.giftGeo(0x1b8a4b, 0xffd23f), -6.2, -5.6, .36);
        /* гірлянди дугами під стелею */
        const C = [0xff3b30, 0xffc61a, 0x2ee66b, 0x39a7ff, 0xff5fd0].map(c => new T.Color(c));
        let k = 0; for (let x0 = -15; x0 < 15; x0 += 5) { const P_ = []; for (let i = 0; i <= 20; i++) { const u = i / 20; P_.push(new T.Vector3(x0 + u * 5, 4.55 - Math.sin(u * Math.PI) * .6, -12.4)) } put(new T.TubeGeometry(new T.CatmullRomCurve3(P_), 30, .018, 5), std(0x0c3a1c, .8), 0, 0, 0); for (let i = 1; i < 20; i += 2) { const c = C[k++ % 5], p = P_[i]; tp.push(p.x, p.y - .06, p.z + .02); tc.push(c.r, c.g, c.b) } }
        R_.add(NY.lights(tp, tc, .3));
        /* кулі на нитках */
        const balls = [0xd1121f, 0x1d5bff, 0xf2c14e, 0x1b8a4b, 0xdfe5ee].map(c => std(c, .1, .75, { envMapIntensity: 1.5 }));
        [[-8.2, 3.9], [-4.6, 4.3], [-2.9, 4.75], [3.2, 4.7], [5.1, 4.15], [7.6, 3.85]].forEach(([x, y], i) => { const q = new T.Group(); q.position.set(x, 6.2, -9); R_.add(q); put(new T.CylinderGeometry(.008, .008, 6.2 - y, 4), ch, 0, -(6.2 - y) / 2, 0, q); put(new T.SphereGeometry(.22, 22, 16), balls[i % 5], 0, y - 6.2 - .2, 0, q); put(new T.CylinderGeometry(.06, .06, .07, 12), gold, 0, y - 6.2 + .02, 0, q); sway.push(q) });
        const m = new T.Mesh(new T.PlaneGeometry(6.6, .82), new T.MeshBasicMaterial({ map: tex(1024, 128, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "64px 'Russo One',Arial,sans-serif"; g.shadowColor = '#ff2a2a'; g.shadowBlur = 24; g.fillStyle = '#fff3e8'; for (let i = 0; i < 2; i++) g.fillText('❄ З Новим ' + NY.year() + ' роком! ❄', 512, 66, 990) }), transparent: true, depthWrite: false, fog: false })); m.position.set(0, 2.85, -12.35); R_.add(m);
        const n = LITE ? 90 : 260, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([Math.random() * 22 - 11, Math.random() * 6, Math.random() * 12 - 11], i * 3);
        const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(a, 3)); snow = new T.Points(G, new T.PointsMaterial({ color: 0xffffff, size: .06, map: dot, transparent: true, opacity: .85, depthWrite: false, fog: false })); snow.frustumCulled = false; R_.add(snow);
    }
    const rs = renderShow;
    renderShow = function (dt, W, H, gar) {
        if (!done && SAL.room) { done = true; decorate() }
        if (snow) { const a = snow.geometry.attributes.position.array, t_ = performance.now() / 900; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * .45; a[i] += Math.sin(t_ + i) * dt * .06; if (a[i + 1] < 0) a[i + 1] += 6 } snow.geometry.attributes.position.needsUpdate = true; sway.forEach((q, i) => q.rotation.z = Math.sin(t_ + i * 2) * .025) }
        return rs.apply(this, arguments);
    };
    /* гірлянда вгорі меню */
    if (NY.on()) { const s = document.createElement('style'), c = (x, k) => `radial-gradient(ellipse 4px 6px at ${x}px 8px,${k} 96%,#0000)`; s.textContent = `#menu::before{content:'';position:fixed;left:0;right:0;top:0;height:16px;pointer-events:none;z-index:5;background:linear-gradient(#0c3a1c,#0c3a1c) 0 2px/100% 2px repeat-x,${[c(10, '#ff3b30'), c(34, '#ffc61a'), c(58, '#2ee66b'), c(82, '#39a7ff'), c(106, '#ff5fd0')].map(x => x + ' 0 0/120px 16px repeat-x').join(',')};animation:nyb 1.4s steps(2) infinite}@keyframes nyb{50%{filter:brightness(1.6)}}`; document.head.append(s) }
}
