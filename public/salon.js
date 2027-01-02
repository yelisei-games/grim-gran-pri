/* ===== автосалон: зал із дзеркальною підлогою, машину можна крутити, відчиняти двері, вмикати фари й двигун, фарбувати дотиком ===== */
const SAL = { pit: .1, zoom: 1, door: 0, dk: 0, light: 0, eng: 0, rpm: 0, gas: 0, spec: 0 };
{
    for (const o of [...SS.children]) if (o !== showCar) SS.remove(o);
    const Y = .18, room = new T.Group(); room.position.y = Y; SS.add(room); SAL.room = room;
    const basic_ = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o)), std_ = (c, r = .6, m = 0, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, fog: false }, o));
    const put = (g, m, x = 0, y = 0, z = 0, p = room) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q };
    const H = 6.9, WX_ = 30, ZB = -13, ZF = 46, warm = 0xffdcae;
    const rg = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) };
    const lg = (g, x, y, w, h, st, v) => { const q = v ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); st.forEach(([k, c]) => q.addColorStop(k, c)); g.fillStyle = q; g.fillRect(x, y, w, h) };
    let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    /* нічне місто за склом */
    const city = (g, x, y, w, h) => {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        lg(g, x, y, w, h, [[0, '#070b16'], [.55, '#121d33'], [.8, '#25324a'], [1, '#0c1018']], 1);
        for (let i = 0; i < w / 26; i++) { const bw = 24 + rn() * 54, bh = h * (.18 + rn() * .5), bx = x + rn() * w, by = y + h * .86 - bh; g.fillStyle = `rgb(${8 + rn() * 12 | 0},${12 + rn() * 12 | 0},${22 + rn() * 16 | 0})`; g.fillRect(bx, by, bw, bh); for (let a = bx + 4; a < bx + bw - 4; a += 7) for (let b = by + 5; b < by + bh - 5; b += 9) if (rn() < .34) { g.fillStyle = rn() < .7 ? `rgba(255,${190 + rn() * 50 | 0},${120 + rn() * 60 | 0},${.35 + rn() * .6})` : `rgba(170,205,255,${.3 + rn() * .5})`; g.fillRect(a, b, 3, 4) } }
        for (let i = 0; i < w / 15; i++) { const c = ['255,196,120', '255,90,60', '255,240,220', '120,170,255', '90,220,160'][rn() * 5 | 0]; rg(g, x + rn() * w, y + h * (.72 + rn() * .22), 4 + rn() * 12, c, .75) }
        lg(g, x, y + h * .9, w, h * .1, [[0, '#0c101800'], [1, '#05070a']], 1);
        g.globalAlpha = .1; lg(g, x, y, w, h, [[0, '#fff'], [.3, '#fff0'], [.6, '#ffffff60'], [1, '#fff0']]); g.globalAlpha = 1;
        g.restore();
    };
    const mull = (g, x, y, w, h, n) => { g.fillStyle = '#060606'; for (let i = 0; i <= n; i++) g.fillRect(x + w * i / n - 5, y, 10, h); g.fillRect(x, y + h * .3 - 4, w, 8); g.fillRect(x, y - 5, w, 10); g.fillRect(x, y + h - 6, w, 12) };
    const wood = (g, x, y, w, h, c0, c1, st) => { lg(g, x, y, w, h, [[0, c0], [1, c1]], 1); for (let i = 0; i < w / 5; i++) { g.fillStyle = `rgba(${rn() < .5 ? '0,0,0' : '255,210,160'},${rn() * .05})`; g.fillRect(x + rn() * w, y, 1 + rn() * 3, h) } for (let a = x; a < x + w; a += st) { g.fillStyle = '#0008'; g.fillRect(a, y, 3, h); g.fillStyle = '#ffffff10'; g.fillRect(a + 3, y, 1, h) } };
    const PX = LITE ? 34 : 64;
    /* задня стіна */
    const back = tex(60 * PX, 7 * PX, g => {
        g.scale(PX / 64, PX / 64); const W = 3840, h = 448;
        wood(g, 0, 0, W, h, '#33271d', '#120e0b', 120);
        lg(g, 0, 0, W, 90, [[0, 'rgba(255,205,140,.62)'], [.4, 'rgba(255,190,120,.16)'], [1, 'rgba(255,190,120,0)']], 1);
        /* ніша з полицями */
        const nx = 560, nw = 560; g.fillStyle = '#050403'; g.fillRect(nx - 10, 92, nw + 20, 250); lg(g, nx, 102, nw, 230, [[0, '#ffc679'], [.35, '#b8783a'], [1, '#5a3517']], 1);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,30,10,${rn() * .2})`; g.fillRect(nx + rn() * nw, 102, 2 + rn() * 5, 230) }
        for (const y of [176, 254]) { g.fillStyle = '#0d0906'; g.fillRect(nx, y, nw, 8); lg(g, nx, y + 8, nw, 34, [[0, 'rgba(255,220,160,.75)'], [1, 'rgba(255,220,160,0)']], 1) }
        for (const [x, y] of [[40, 176], [150, 176], [330, 176], [470, 176], [70, 254], [240, 254], [420, 254], [120, 332], [380, 332]]) { g.fillStyle = ['#15100c', '#2a1d14', '#3c0f0c', '#0e1620'][rn() * 4 | 0]; const a = 24 + rn() * 46, b = 16 + rn() * 34; g.fillRect(nx + x, y - b, a, b) }
        /* камінь по центру з логотипом */
        const cx = 1420, cw = 1000; g.fillStyle = '#060504'; g.fillRect(cx - 16, 52, cw + 32, 330); lg(g, cx, 66, cw, 304, [[0, '#8f8375'], [1, '#3e3831']], 1);
        for (let i = 0; i < 260; i++) rg(g, cx + rn() * cw, 66 + rn() * 304, 20 + rn() * 70, rn() < .5 ? '40,34,28' : '190,176,158', .07);
        for (const x of [.16, .5, .84]) { const X = cx + cw * x, q = g.createRadialGradient(X, 60, 4, X, 150, 210); q.addColorStop(0, 'rgba(255,232,196,.95)'); q.addColorStop(.5, 'rgba(255,214,160,.28)'); q.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(X - 18, 66); g.lineTo(X - 170, 370); g.lineTo(X + 170, 370); g.lineTo(X + 18, 66); g.fill() }
        g.fillStyle = '#060504'; g.fillRect(cx, 370, cw, 12); g.fillRect(cx + cw, 54, 12, 328);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "italic 128px 'Russo One','Sofia Sans Extra Condensed',sans-serif"; g.shadowColor = '#ffd08a'; g.shadowBlur = 46; g.fillStyle = '#fff3dc'; g.fillText('ПЕРУН GP', cx + cw / 2, 214); g.shadowBlur = 16; g.fillText('ПЕРУН GP', cx + cw / 2, 214); g.shadowBlur = 0;
        /* вікна */
        city(g, 2560, 46, 1060, 372); mull(g, 2560, 46, 1060, 372, 5); city(g, 60, 46, 400, 372); mull(g, 60, 46, 400, 372, 2);
        /* вертикальні стрічки світла */
        for (const x of [1190, 1342, 2498]) { rg(g, x, 224, 150, '255,200,130', .3); g.fillStyle = '#fff0d6'; g.fillRect(x - 3, 30, 6, 400) }
        lg(g, 0, 410, W, 38, [[0, '#0000'], [1, '#000c']], 1);
    });
    back.anisotropy = 8; put(new T.PlaneGeometry(60, H), basic_(0xffffff, { map: back }), 0, H / 2, ZB);
    /* бічні стіни */
    const D_ = ZF - ZB, sideT = tex(LITE ? 1024 : 2048, LITE ? 128 : 256, g => { g.scale(g.canvas.width / 4096, g.canvas.height / 512); wood(g, 0, 0, 4096, 512, '#2c221a', '#0f0c0a', 150); for (let i = 0; i < 5; i++) { city(g, 120 + i * 800, 40, 560, 420); mull(g, 120 + i * 800, 40, 560, 420, 3); rg(g, 740 + i * 800, 256, 190, '255,200,130', .4); g.fillStyle = '#ffeccc'; g.fillRect(736 + i * 800, 20, 9, 470) } lg(g, 0, 0, 4096, 70, [[0, 'rgba(255,205,140,.6)'], [1, 'rgba(255,205,140,0)']], 1) });
    for (const s of [-1, 1]) { const m = put(new T.PlaneGeometry(D_, H), basic_(0xffffff, { map: sideT }), s * WX_, H / 2, (ZB + ZF) / 2); m.rotation.y = -s * Math.PI / 2 }
    /* стеля */
    const ceil = tex(LITE ? 512 : 1024, LITE ? 512 : 1024, g => {
        const S_ = g.canvas.width, k = S_ / 1024; g.scale(k, k); g.fillStyle = '#4a3c30'; g.fillRect(0, 0, 1024, 1024); rg(g, 512, 512, 520, '255,214,160', .5);
        g.lineWidth = 46; for (const a of [.1, .16, .3]) { g.strokeStyle = `rgba(255,222,176,${a})`; g.lineWidth = 120 * (.34 / a) * .5; g.beginPath(); g.arc(512, 512, 300, 0, 7); g.stroke() }
        g.fillStyle = '#0c0a08'; for (const x of [90, 300, 724, 934]) g.fillRect(x - 3, 0, 6, 1024); for (let x = 50; x < 1024; x += 84) for (let y = 40; y < 1024; y += 84) { if (Math.hypot(x - 512, y - 512) < 330) continue; rg(g, x, y, 24, '255,230,190', .55); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill() }
    });
    ceil.wrapS = ceil.wrapT = T.RepeatWrapping; const cw_ = 20, cg = new T.PlaneGeometry(WX_ * 2, D_).rotateX(Math.PI / 2), cu = cg.attributes.uv, cp_ = cg.attributes.position; for (let i = 0; i < cu.count; i++) cu.setXY(i, cp_.getX(i) / cw_ + .5, (cp_.getY(i) + cp_.getZ(i) + (ZB + ZF) / 2) / cw_ + .5);
    const cm = put(cg, basic_(0xffffff, { map: ceil }), 0, H, (ZB + ZF) / 2); SAL.ceil = cm;
    const glowM = basic_(0xfff0d2), ringG = (r, w) => new T.TorusGeometry(r, w, 8, LITE ? 64 : 128).rotateX(Math.PI / 2);
    put(ringG(5.9, .075), glowM, 0, H - .07, 0); SAL.hot = glowM;
    for (const [r, y] of [[2.3, H - .55], [1.7, H - .95], [1, H - 1.3]]) { put(ringG(r, .045), glowM, 0, y, 0); put(new T.CylinderGeometry(r + .06, r + .06, .1, 64, 1, true), basic_(0x5b4327, { side: T.DoubleSide }), 0, y + .09, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5; put(new T.CylinderGeometry(.01, .01, H - y, 4), basic_(0x16110c), Math.cos(a) * r, (H + y) / 2, Math.sin(a) * r) } }
    /* підлога: крізь неї видно дзеркальний зал */
    const fT = tex(512, 512, g => { g.fillStyle = '#6a6056'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) rg(g, rn() * 512, rn() * 512, 10 + rn() * 60, rn() < .5 ? '52,45,39' : '136,124,110', .1); g.strokeStyle = '#2a2420'; g.lineWidth = 2.5; for (const q of [0, 256]) { g.strokeRect(q, 0, 256, 256); g.strokeRect(q, 256, 256, 256) } });
    fT.wrapS = fT.wrapT = T.RepeatWrapping; fT.repeat.set(WX_ * 2 / 5, D_ / 5); fT.anisotropy = 8;
    const fl = put(new T.PlaneGeometry(WX_ * 2, D_).rotateX(-Math.PI / 2), std_(0xffffff, .42, .1, { map: fT, transparent: true, opacity: .8, envMapIntensity: .2 }), 0, 0, (ZB + ZF) / 2); fl.receiveShadow = true; fl.renderOrder = -2;
    const disc = put(new T.CircleGeometry(4.75, 96).rotateX(-Math.PI / 2), std_(0x121315, .3, .3, { transparent: true, opacity: .66, envMapIntensity: .25, polygonOffset: true, polygonOffsetFactor: -2 }), 0, .012, 0); disc.receiveShadow = true; disc.renderOrder = -1;
    SAL.floor = [fl, disc]; put(ringG(4.8, .035), glowM, 0, .03, 0); put(ringG(4.98, .05), std_(0x0b0b0c, .3, .6), 0, .02, 0);
    { const g = new T.SphereGeometry(.034, 8, 6), n = 20, im = new T.InstancedMesh(g, glowM, n), m4 = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * 6.283; im.setMatrixAt(i, m4.makeTranslation(Math.cos(a) * 5.25, .04, Math.sin(a) * 5.25)) } room.add(im) }
    /* меблі */
    const seat = (x, z, ry, c = 0x4a3b30) => { const q = new T.Group(), m = std_(c, .85), k = std_(0x0e0c0b, .4, .5), b = (w, h, d, X, Yy, Z, r = .12) => { const e = new T.Mesh(rbox(w, h, d, r), m); e.position.set(X, Yy, Z); e.castShadow = true; q.add(e) }; b(1.5, .42, 1.4, 0, .62, 0); b(1.5, 1.05, .34, 0, 1.05, -.62); b(.3, .7, 1.35, -.74, .8, 0); b(.3, .7, 1.35, .74, .8, 0); for (const [a, e] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new T.Mesh(new T.CylinderGeometry(.03, .02, .44, 6), k); l.position.set(a * .6, .2, e * .55); q.add(l) } q.position.set(x, 0, z); q.rotation.y = ry; room.add(q) };
    seat(-15.4, -9.6, .55); seat(-11.6, -9.9, -.5); { const m = std_(0x15110e, .25, .4); put(new T.CylinderGeometry(.62, .62, .06, 32), m, -13.5, .78, -9.3); put(new T.CylinderGeometry(.03, .03, .76, 8), m, -13.5, .4, -9.3); put(new T.CylinderGeometry(.36, .36, .03, 24), m, -13.5, .03, -9.3); put(rbox(.34, .05, .46, .02), std_(0x7a1712, .5), -13.35, .83, -9.3) }
    const leafG = (() => { const g = new T.PlaneGeometry(.26, 2.3, 2, 7).translate(0, 1.15, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 2.3, w = Math.sin(Math.min(1, t * 1.08 + .05) * Math.PI) ** .7; p.setXYZ(i, p.getX(i) * w, t * 2.1 - t * t * .75, t * t * 1.25 + Math.abs(p.getX(i)) * .35) } g.computeVertexNormals(); return g })();
    const plants = [[-8.6, -11.9, 1.1], [8.7, -11.9, 1.2], [18.6, -11.6, 1], [-18.6, -11.5, 1.15], [22, -6, 1.1]], lm = new T.InstancedMesh(leafG, std_(0x2f5d31, .7, 0, { side: T.DoubleSide }), plants.length * 26), e4 = new T.Matrix4(), eu = new T.Euler(), qq = new T.Quaternion(); let li = 0;
    for (const [x, z, s] of plants) { put(new T.CylinderGeometry(.46, .34, .9, 24), std_(0x161412, .5, .1), x, .45, z); for (let i = 0; i < 26; i++) { eu.set((rn() - .3) * .35, i * 2.4, 0, 'YXZ'); const k = s * (.65 + rn() * .5); e4.compose(new T.Vector3(x + (rn() - .5) * .24, .8, z + (rn() - .5) * .24), qq.setFromEuler(eu), new T.Vector3(k, k, k)); lm.setMatrixAt(li++, e4) } } room.add(lm);
    /* світло */
    const kl = new T.DirectionalLight(0xffe6c6, 1.5); kl.position.set(5, 12, 7); kl.castShadow = true; kl.shadow.mapSize.set(LITE ? 512 : 2048, LITE ? 512 : 2048); Object.assign(kl.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 40 }); kl.shadow.bias = -.0004; kl.shadow.normalBias = .03; kl.shadow.radius = 4;
    const bl = new T.DirectionalLight(0xa9c4ff, 1.1); bl.position.set(-9, 5, -8); SS.add(kl, bl, new T.HemisphereLight(0xffe7c8, 0x2b231d, .38));
    /* відблиски: кільце, стрічки, вікна */
    const SE = new T.Scene(), pan = (w, h, x, y, z, c, k = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); SE.add(m) };
    SE.add(new T.Mesh(new T.SphereGeometry(60, 24, 12), new T.MeshBasicMaterial({ color: 0x1f1a16, side: T.BackSide })));
    const er = (r, w, y, k) => { const m = new T.Mesh(new T.TorusGeometry(r, w, 8, 64).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(0xffe8c6).multiplyScalar(k) })); m.position.y = y; SE.add(m) }; er(11, .5, 11, 3.2); er(4.4, .35, 10, 2.6);
    pan(1.3, 30, -12, 15, 0, 0xffffff, 3); pan(1.3, 30, 12, 15, 0, 0xffffff, 3); pan(30, 1.2, 0, 10, -22, 0xffe9c8, 2.4); pan(26, 1, 0, 6.5, 26, 0xfff1da, 2); pan(16, 7, 27, 5, -4, 0x6f93d8, 1.1); pan(16, 7, -27, 5, 4, 0xffb765, 1); pan(60, 60, 0, -9, 0, 0x191512, 1);
    for (let i = 0; i < 26; i++) { const a = rn() * 6.28, r = 13 + rn() * 9; pan(.5, .5, Math.cos(a) * r, 14, Math.sin(a) * r, 0xffffff, 6) }
    stEnv = () => { SS.environment = pm.fromScene(SE).texture }; stEnv();
    if (NY.on()) { const tm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, color: 0x777777 }), tp = [], tc = []; const add = (g, x, z, sc) => { const m = new T.Mesh(g, tm); m.position.set(x, 0, z); m.scale.setScalar(sc); room.add(m) }; add(NY.treeGeo(), 13.5, -10.6, .8); NY.treeLights(tp, tc, 13.5, -10.6, .8, 60); add(NY.giftGeo(0xd7191c, 0xffd23f), 12.2, -9.3, .7); add(NY.giftGeo(0x1565c0, 0xf4f8ff), 14.6, -9.1, .6); room.add(NY.lights(tp, tc, .26)) }
    nySnow = null;
    /* машини в глибині залу */
    if (!LITE) setTimeout(() => { for (const [id, x, z, ry, c] of [['ferrari', 20.5, -7.4, -.75, 0xc31313], ['porsche-911-gt2', 15.6, -8.2, -.6, 0xd8dade], ['lamborghini-aventador', -20.5, -6.2, .8, 0x15181c]]) realGet(id, false).then(D => { const q = new T.Group(); for (const k in D.sets) { const s = D.sets[k], cc = s.c.slice(), kc = new T.Color(c); for (let i = 0; i < s.t.length; i++) if (s.t[i]) { cc[i * 3] = kc.r; cc[i * 3 + 1] = kc.g; cc[i * 3 + 2] = kc.b } const m = realLoMesh(s, cc, SAL.pk || (SAL.pk = new T.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .22, envMapIntensity: 1.1 }))); m.castShadow = false; m.position.copy(s.at); q.add(m) } q.scale.setScalar(1.25); q.position.set(x, 0, z); q.rotation.y = ry; room.add(q) }).catch(() => { }) }, 2500);
    /* фари */
    const hs = new T.Group(); SAL.hs = hs; const beamT = tex(64, 256, g => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#ffffffc0'); q.addColorStop(.35, '#ffffff38'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 256) });
    for (const s of [-1, 1]) { const a = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xf4f8ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); a.scale.setScalar(.62); a.userData.s = s; hs.add(a); const c = new T.Mesh(new T.ConeGeometry(.95, 5.5, 24, 1, true).translate(0, -2.75, 0).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: beamT, color: 0xdfe9ff, transparent: true, opacity: .045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); c.userData.s = s; c.userData.cone = 1; hs.add(c) }
    SAL.sl = new T.SpotLight(0xeaf1ff, 0, 26, .5, .7, 1.2); SS.add(SAL.sl, SAL.sl.target); SAL.tl = new T.PointLight(0xff2010, 0, 6, 1.6); SS.add(SAL.tl);
}

/* ---------- кадр салону ---------- */
renderShow = function (dt, W, H, gar) {
    if (!sdr && !SAL.door) sang += dt * .16;
    let x = 0, y = 0, w, h; const wide = gar && W > H;
    if (wide) { w = $('garg').offsetLeft; h = H } else { const el = $(gar ? 'gsp' : 'space'); x = el.offsetLeft; y = el.offsetTop - $(gar ? 'garg' : 'menu').scrollTop; w = el.offsetWidth; h = el.offsetHeight }
    const pn = !SAL.pal.hidden ? SAL.pal : !SAL.specEl.hidden ? SAL.specEl : null; if (pn && !wide) { if (document.body.classList.contains('land')) w = Math.min(w, W - pn.offsetWidth - x); else h = Math.min(h, H - pn.offsetHeight - y) }
    poseStep(dt); w = Math.max(160, w); h = Math.max(130, h);
    const en = showCar.userData.eng, tn = Math.tan(Math.PI / 12), mn = !gar, dd = clamp(Math.max((en ? 5.4 : mn ? 5.5 : 7.4) * H / (w * 2 * tn), (en ? 4.2 : mn ? 2.5 : 3.5) * H / (h * 2 * tn)), en ? 8 : mn ? 8.8 : 10.5, 44) * SAL.zoom;
    SAL.dk += (SAL.door - SAL.dk) * Math.min(1, dt * 4.5); const u = showCar.userData, rq = u.br != null && CARS[u.br].real;
    if (u.doors && rq) { const k = SAL.dk, L = u.doors.doorL, R_ = u.doors.doorR; if (rq.sc) { if (L) L.rotation.x = k * 1.05; if (R_) R_.rotation.x = k * 1.05 } else { if (L) L.rotation.y = -k * 1.08; if (R_) R_.rotation.y = k * 1.08 } }
    const shk = SAL.eng ? (.0016 + SAL.rpm * .004) * Math.sin(performance.now() * .09) : 0;
    showCar.rotation.y = sang; showCar.rotation.z = shk; const ty = en ? 1.2 : .95;
    C2.position.set(0, Math.max(.45, ty + Math.sin(SAL.pit) * dd), Math.cos(SAL.pit) * dd); C2.lookAt(0, ty, 0); C2.aspect = W / H; C2.setViewOffset(W, H, W / 2 - (x + w / 2), H / 2 - (y + h / 2), W, H);
    SAL.ceil.visible = C2.position.y < 6.6; salLights(en, rq); salSound(dt); salPlace(gar, wide, x, y, w, h);
    const mir = QL >= 1, [fl, disc] = SAL.floor; const lv = QL >= 3 ? 2 : mir ? 1 : 0; fl.material.opacity = [1, .9, .62][lv]; disc.material.opacity = [1, .86, .45][lv];
    const shot = tg => {
        const tm = R.toneMapping; if (tg) R.toneMapping = T.NoToneMapping; R.setRenderTarget(tg);
        if (mir) {
            const sc = showCar.scale.y, sy = showCar.position.y, bv = showCar.blob && showCar.blob.visible, sh = R.shadowMap.autoUpdate;
            fl.visible = disc.visible = false; SAL.room.scale.y = -1; showCar.scale.y = -sc; showCar.position.y = .36 - sy; if (showCar.blob) showCar.blob.visible = false; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false;
            R.render(SS, C2);
            fl.visible = disc.visible = true; SAL.room.scale.y = 1; showCar.scale.y = sc; showCar.position.y = sy; if (showCar.blob) showCar.blob.visible = bv; R.shadowMap.autoUpdate = QL != 1; if (QL == 1) R.shadowMap.needsUpdate = true;
            R.autoClear = false; R.clearDepth(); R.render(SS, C2); R.autoClear = true;
        } else R.render(SS, C2);
        R.setRenderTarget(null); if (tg) { R.toneMapping = tm; glow(tg.texture, tg.width, tg.height) }
    };
    if (QL >= 2) { const bw = R.domElement.width, bh = R.domElement.height; if (MB.width !== bw || MB.height !== bh) MB.setSize(bw, bh); R.toneMappingExposure = 1; shot(MB); mbU.t.value = MB.texture; mbU.dp.value = null; mbU.px.value.set(1 / bw, 1 / bh); mbU.fx.value.set(QL >= 3 ? 1.35 : .55, QL >= 3 ? 1.5 : .6, 0, 0); mbU.sun.value.set(0, 0, 0); mbU.k.value = 0; mbU.rain.value = 0; mbU.rs.value.set(0, 0); R.render(mbS, mbC) }
    else { R.toneMappingExposure = 1; shot(null) }
};
function salLights(en, rq) {
    const on = SAL.light && !en && !(showCar.userData.wait), hs = SAL.hs; if (on && hs.parent !== showCar) showCar.add(hs); hs.visible = !!on;
    SAL.sl.intensity = on ? 3.2 : 0; SAL.tl.intensity = on ? .35 : 0; for (const m of showCar.tail || []) { m.emissive.setHex(0xff1206); m.emissiveIntensity = on ? 2.2 : .25 }
    if (!on) return; const p = rq ? rq.hl : [.62, .66, 2.25];
    for (const o of hs.children) o.position.set(o.userData.s * p[0], p[1], p[2] + (o.userData.cone ? .02 : .1));
    const f = new T.Vector3(0, p[1], p[2]), t = new T.Vector3(0, .1, p[2] + 7); showCar.localToWorld(f); showCar.localToWorld(t); SAL.sl.position.copy(f); SAL.sl.target.position.copy(t); const b = new T.Vector3(0, .7, -p[2] - .5); showCar.localToWorld(b); SAL.tl.position.copy(b);
}
/* ---------- двигун ---------- */
function salSound(dt) {
    if (run && SAL.eng) salEng(0);
    if (!SAL.eng) { SAL.rpm = 0; return } SAL.rpm += ((SAL.gas ? 1 : 0) - SAL.rpm) * Math.min(1, dt * (SAL.gas ? 2.6 : 1.7));
    const s = SAL.snd; if (!s || !au) return; const n = au.x.currentTime, E = ENG[cur('eng')], f = (38 + SAL.rpm * 165) * E[8] * (1 + Math.sin(n * 31) * .012); s.o[0].frequency.setTargetAtTime(f, n, .03); s.o[1].frequency.setTargetAtTime(f * E[9], n, .03); s.f.frequency.setTargetAtTime((320 + SAL.rpm * 1700) * E[12], n, .04); s.g.gain.setTargetAtTime(cfg.snd && !document.hidden ? (.05 + SAL.rpm * .08) * (E[10] == 'sine' ? 1.8 : 1) : 0, n, .05);
}
function salEng(v) {
    SAL.eng = v; SAL.gas = 0; if (SAL.snd) { const s = SAL.snd; SAL.snd = null; try { s.g.gain.setTargetAtTime(0, au.x.currentTime, .12); s.o.forEach(o => o.stop(au.x.currentTime + .7)) } catch (e) { } }
    if (v) { audio(); if (au) { const x = au.x, g = x.createGain(), f = x.createBiquadFilter(), E = ENG[cur('eng')]; g.gain.value = 0; f.type = 'lowpass'; f.connect(g); g.connect(x.destination); SAL.snd = { g, f, o: [E[10], E[11]].map(t => { const o = x.createOscillator(); o.type = t; o.connect(f); o.start(); return o }) }; SAL.rpm = .75; if (!cfg.snd) toast('Звук вимкнено в налаштуваннях') } }
    salUI();
}
/* ---------- кнопки на салоні ---------- */
{
    const st = document.createElement('style'); st.textContent = `
#cx{position:absolute;left:8px;right:8px;bottom:66px;display:flex;gap:6px;justify-content:center;z-index:3;pointer-events:none}body>#cx{position:fixed;z-index:14;bottom:12px}#gsp{position:relative}#gsp>#cx{bottom:8px}
#cx button,#space #cx button{position:static!important;transform:none;margin:0;pointer-events:auto;flex:0 1 86px;min-width:0;width:auto;height:52px;min-height:0;padding:5px 2px 4px;border:1px solid #ffffff26;background:#101316d9;color:#e9ecef;font:600 11px/1.1 var(--tx,sans-serif);border-radius:4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;touch-action:manipulation;white-space:nowrap;overflow:hidden}
#cx svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#cx button.on{background:#ff8a1f!important;color:#111!important;border-color:#ff8a1f!important}#cx button[hidden]{display:none!important}
#cpal,#cspec{position:fixed;z-index:15;background:#101316f2;border:1px solid #ffffff26;border-left:3px solid #ff8a1f;color:#f2f3f4;font:14px/1.4 var(--tx,sans-serif);padding:12px;box-sizing:border-box}#cpal[hidden],#cspec[hidden]{display:none}
/* палітра й дані: завжди одне місце й один розмір. Боком: панель праворуч, прямо: шторка знизу */
body #cpal,body #cspec{left:auto!important;top:auto!important;right:0!important;bottom:0!important;width:100%!important;max-width:none;max-height:58%;overflow:auto;overscroll-behavior:contain;border:0;border-top:2px solid #ff8a1f;border-radius:18px 18px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -14px 40px #000a}
body #garg,body #garg>#gsp{background:none!important;box-shadow:none;border:0}body #cx button.on{background:none!important;color:#fff!important}body #gtabs{background:#120c08f5}body.pnl #mback,body.pnl:not(.land) #menu #carinfo{visibility:hidden}body.land.pnl.look #cx{right:330px!important}body.land.pnl #menu #next{right:328px!important}body.land #cpal,body.land #cspec{top:0!important;width:320px!important;max-height:none;border-top:0;border-left:2px solid #ff8a1f;border-radius:18px 0 0 18px;padding:12px 14px;box-shadow:-14px 0 40px #000a}
#cpal .hd{display:flex;align-items:center;min-height:38px;padding-right:46px;font-size:17px}#cpal h5{margin:10px 0 6px;font-size:13px;font-weight:600;color:#ffb978}#cpal .x,#cspec .x{position:absolute!important;right:10px;top:10px;width:42px!important;height:38px;padding:0!important;font-size:20px!important;border-radius:12px!important}#cpal .g{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin:8px 0}#cpal .g button{width:100%;aspect-ratio:1;border-radius:50%;padding:0;min-height:0;border:2px solid #ffffff30!important;margin:0}#cpal .g button.on{outline:2px solid #ff8a1f;outline-offset:2px}#cpal .f{display:flex;flex-wrap:wrap;gap:5px}#cpal .f button,#cspec button{width:auto;min-height:0;margin:0;padding:8px 10px;font-size:12px;border-radius:3px;background:#22262b;border:1px solid #ffffff22;color:#eee}#cpal .f button.on{background:#ff8a1f;color:#111}#cpal label{display:flex;align-items:center;gap:8px;font-size:13px;margin-top:8px}#cpal input{width:54px;height:32px;padding:0;border:0;background:none}#cpal .x,#cspec .x{position:absolute;right:6px;top:6px;padding:4px 9px;background:none;border:0;color:#fff;font-size:18px;width:auto;min-height:0;margin:0}
#cspec h3{margin:0 30px 8px 0;font-size:22px;line-height:1.1}#cspec .r{display:grid;grid-template-columns:92px 1fr 40px;gap:8px;align-items:center;margin:7px 0;font-size:13px}#cspec .r i{height:6px;background:#ffffff1f;display:block}#cspec .r i b{display:block;height:100%;background:#ff8a1f}#cspec .r span:last-child{text-align:right}#cspec dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:10px 0;font-size:13px}#cspec dd{margin:0;text-align:right}#cspec small{opacity:.7;display:block;margin-top:8px}.rnote{border-left:3px solid #ff8a1f;padding:8px 10px;background:#ffffff10;text-align:left;font-size:13px}`;
    document.head.append(st);
    const ic = { door: '<path d="M4 20V9l6-5h9v16zM4 11h15M14 14h2"/>', light: '<path d="M10 5c5 0 8 3 8 7s-3 7-8 7c-1.500 0-2-3-2-7s.5-7 2-7zM5 8H2M5 12H2M5 16H2"/>', eng: '<path d="M12 3v9M7 6.500a8 8 0 1 0 10 0"/>', gas: '<path d="M4 18a8.500 8.500 0 1 1 16 0M12 15l4-6"/>', spec: '<path d="M5 20V11M12 20V4M19 20v-6"/>', col: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>' };
    const cx = document.createElement('div'); cx.id = 'cx'; cx.innerHTML = [['door', 'Двері'], ['light', 'Фари'], ['eng', 'Двигун'], ['gas', 'Газ'], ['spec', 'Дані'], ['col', 'Фарба']].map(([k, n]) => `<button data-cx="${k}" aria-label="${n}"><svg viewBox="0 0 24 24">${ic[k]}</svg><span>${n}</span></button>`).join('');
    const pal = document.createElement('div'); pal.id = 'cpal'; pal.hidden = true; const spec = document.createElement('div'); spec.id = 'cspec'; spec.hidden = true; document.body.append(pal, spec); $('space').append(cx); SAL.cx = cx; SAL.pal = pal; SAL.specEl = spec;
    for (const e of [cx, pal, spec]) for (const t of ['pointerdown', 'pointerup', 'click']) e.addEventListener(t, v => v.stopPropagation());
    cx.addEventListener('click', e => { const b = e.target.closest('[data-cx]'); if (!b) return; const k = b.dataset.cx; if (k == 'door') { SAL.door = SAL.door ? 0 : 1; if (SAL.door) { sang = Math.atan2(Math.sin(sang), Math.cos(sang)); sang = sang >= 0 ? .75 : -.75 } } else if (k == 'light') SAL.light = SAL.light ? 0 : 1; else if (k == 'eng') return salEng(SAL.eng ? 0 : 1); else if (k == 'spec') salSpec(spec.hidden); else if (k == 'col') salPal(pal.hidden); salUI() });
    const gb = cx.querySelector('[data-cx=gas]'); gb.onpointerdown = e => { SAL.gas = 1; gb.setPointerCapture(e.pointerId); salUI() }; gb.onpointerup = gb.onpointercancel = () => { SAL.gas = 0; salUI() };
    /* крутити в усі боки, наближати, торкнутися машини, щоб пофарбувати */
    for (const id of ['space', 'gsp']) { const el = $(id), d0 = el.onpointerdown, m0 = el.onpointermove, u0 = el.onpointerup; let st_ = null, pts = new Map(), pd = 0;
        el.onpointerdown = e => { d0(e); if (e.target !== el) return; if (e.isPrimary) pts.clear(); pts.set(e.pointerId, [e.clientX, e.clientY]); st_ = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; pd = 0 };
        el.onpointermove = e => { if (!pts.has(e.pointerId)) return; const q = pts.get(e.pointerId), [dx, dy] = loc(e.clientX - q[0], e.clientY - q[1]); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) SAL.zoom = clamp(SAL.zoom * pd / d, .62, 1.35); pd = d; if (st_) st_.m = 99; return } if (st_) st_.m += Math.abs(dx) + Math.abs(dy); SAL.pit = clamp(SAL.pit + dy * .005, .015, .62); m0(e) };
        el.onpointerup = el.onpointercancel = e => { pts.delete(e.pointerId); pd = 0; u0(e); if (st_ && e.type == 'pointerup' && st_.m < 16 && performance.now() - st_.t < 700) salTap(e); st_ = null } }
    addEventListener('wheel', e => { if (run) return; const t = e.target; if (t && t.closest && t.closest('#gar,#gx,#set,.ov:not(#garg),#cspec,#cpal')) return; if (!t.closest || !t.closest('#space,#gsp,#c,#menu')) return; SAL.zoom = clamp(SAL.zoom * (1 + Math.sign(e.deltaY) * .07), .62, 1.35) }, { passive: true });
    /* у гаражі на широкому екрані машина ліворуч, поза панеллю */
    const cv = $('c'); let cs = null; cv.addEventListener('pointerdown', e => { if ($('garg').style.display != 'flex') return; cs = { x: e.clientX, y: e.clientY, m: 0 }; sdr = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (!cs) return; const [dx, dy] = loc(e.clientX - cs.x, e.clientY - cs.y); cs.x = e.clientX; cs.y = e.clientY; cs.m += Math.abs(dx) + Math.abs(dy); sang += dx * .012; SAL.pit = clamp(SAL.pit + dy * .005, .015, .62) }); cv.addEventListener('pointerup', e => { if (!cs) return; const t = cs.m < 16; cs = null; sdr = null; if (t) salTap(e) });
}
/* дотик до машини: рахуємо точку і тоді, коли телефон повернуто, а меню лежить боком */
function salTap(e) {
    if (showCar.userData.eng) return; const r = $('c').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, nx = rot ? fy : fx, ny = rot ? 1 - fx : fy, m = CARS[cur('br')].real || { W: 2, L: 5, H: 1.3 };
    const rc = new T.Raycaster(); C2.updateMatrixWorld(); showCar.updateMatrixWorld(); rc.setFromCamera({ x: nx * 2 - 1, y: 1 - ny * 2 }, C2); rc.ray.applyMatrix4(new T.Matrix4().copy(showCar.matrixWorld).invert());
    if (rc.ray.intersectsBox(new T.Box3(new T.Vector3(-m.W / 2 - .2, -.15, -m.L / 2 - .25), new T.Vector3(m.W / 2 + .2, m.H + .25, m.L / 2 + .25)))) salPal(true); else { salPal(false); salSpec(false) }
}
const SALC = [0xffffff, 0xd9dce0, 0x8b9096, 0x3b3f45, 0x111214, 0x0a1a3a, 0x12357a, 0x1c6dd0, 0x35a7e0, 0x0f6b5c, 0x1f7a33, 0x8bc34a, 0xf4c20d, 0xff8a00, 0xe2400f, 0xd7191c, 0x8c0f14, 0x5a1030, 0xe91e63, 0x8e24aa, 0x4a2a86, 0xc9a227, 0x8a5a2b, 0xe8dcc4];
function salPal(on) {
    const p = SAL.pal; if (!on) { p.hidden = true; return salUI() } SAL.specEl.hidden = true; const P = paintOf(cur('br')), hx = v => '#' + v.toString(16).padStart(6, '0');
    const sy_ = p.scrollTop; p.innerHTML = `<div class="hd"><b>Колір машини</b></div><button class="x" data-x="1" aria-label="Закрити">×</button><div class="g">${SALC.map(c => `<button data-c="${c}" class="${c == P.c1 ? 'on' : ''}" style="background:${hx(c)}!important" aria-label="${hx(c)}"></button>`).join('')}</div><h5>Покриття</h5><div class="f">${CARS[cur('br')].sk ? `<button data-f="s" class="${!cfg.skin ? 'on' : ''}">Заводський</button>` : ''}${FINN.map((n, i) => `<button data-f="${i}" class="${cfg.skin && P.fin == i ? 'on' : ''}">${n}</button>`).join('')}</div><label>Свій колір <input type="color" value="${hx(P.c1)}"></label>`;
    p.hidden = false; p.scrollTop = sy_; salUI();
}
function salRepaint() { keep(); const lk = showLook(); if (showCar.userData.rp) realPaint(showCar, lk.c1, lk); else showBuild(); labels(); sendLook(); if ($('garg').style.display == 'flex' && gtab == 1) garage() }
SAL.pal.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) return salPal(false); ownPaint(); if (b.dataset.c) { cfg.c1 = +b.dataset.c; cfg.liv = 0 } else if (b.dataset.f == 's') cfg.skin = 0; else cfg.fin = +b.dataset.f; salRepaint(); salPal(true) });
SAL.pal.addEventListener('input', e => { if (e.target.type != 'color') return; ownPaint(); cfg.c1 = parseInt(e.target.value.slice(1), 16); cfg.liv = 0; salRepaint() });
function salSpec(on) {
    const s = SAL.specEl; if (!on) { s.hidden = true; return salUI() } SAL.pal.hidden = true; const br = cur('br'), q = CARS[br], v = statsOf(br, cur('eng'), sv.parts[cur('eng')] | 0), m = q.real, esc = t => String(t).replace(/[<&]/g, c => c == '<' ? '&lt;' : '&amp;');
    s.innerHTML = `<h3>${esc(q.n)}</h3><button class="x" data-x="1" aria-label="Закрити">×</button>${v.map((a, i) => `<div class="r"><span>${STN[i]}</span><i><b style="width:${Math.round(clamp((a - .75) / .5, .08, 1) * 100)}%"></b></i><span>${Math.round(a * 100)}</span></div>`).join('')}<dl><dt>Двигун</dt><dd>${esc(ENG[cur('eng')][0])}</dd>${m ? `<dt>Довжина</dt><dd>${m.L.toFixed(2)} м</dd><dt>Ширина</dt><dd>${m.W.toFixed(2)} м</dd><dt>Висота</dt><dd>${m.H.toFixed(2)} м</dd>` : ''}</dl>${m ? `<small>3D-модель: ${esc(m.by)}, ${m.lic}</small><button data-cr="1">Усі автори моделей</button>` : ''}`;
    s.hidden = false; s.scrollTop = 0; salUI();
}
SAL.specEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.cr) { SAL.specEl.innerHTML = '<h3>Автори 3D-моделей</h3><button class="x" data-x="1" aria-label="Закрити">×</button>' + CARS.filter(c => c.real).map(c => `<div style="margin:6px 0"><b>${c.n}</b><br><a href="${c.real.src}" target="_blank" rel="noopener" style="color:#ff8a1f">${String(c.real.by).replace(/</g, '&lt;')}</a>, ${c.real.lic}</div>`).join('') } else salSpec(false) });
function salUI() {
    const B = k => SAL.cx.querySelector(`[data-cx=${k}]`), en = showCar.userData.eng, m = CARS[cur('br')].real; B('door').hidden = !(m && m.doors) || en; B('gas').hidden = !SAL.eng; B('col').hidden = B('light').hidden = !!en;
    document.body.classList.toggle('pnl', !SAL.pal.hidden || !SAL.specEl.hidden); B('door').classList.toggle('on', !!SAL.door); B('light').classList.toggle('on', !!SAL.light); B('eng').classList.toggle('on', !!SAL.eng); B('gas').classList.toggle('on', !!SAL.gas); B('spec').classList.toggle('on', !SAL.specEl.hidden); B('col').classList.toggle('on', !SAL.pal.hidden); B('eng').lastChild.textContent = SAL.eng ? 'Заглушити' : 'Двигун';
}
let salKey = '';
function salPlace(gar, wide, x, y, w, h) {
    const par = wide ? document.body : $(gar ? 'gsp' : 'space'); if (SAL.cx.parentNode !== par) { par.append(SAL.cx); salKey = '' }
    const k = [wide, w].join(); if (k !== salKey) { salKey = k; Object.assign(SAL.cx.style, wide ? { left: '8px', right: 'auto', width: w - 16 + 'px' } : { left: '', right: '', width: '' }) }
}
/* нова машина: двері зачинено, кнопки оновлено */
const salBuild0 = showBuild; showBuild = function () { salBuild0(); SAL.dk = 0; SAL.door = 0; SAL.hs.visible = false; salUI(); if (!SAL.specEl.hidden) salSpec(true) };
const salLobby = () => { const off = run && $('garg').style.display != 'flex'; if (off) { if (SAL.eng) salEng(0); SAL.pal.hidden = SAL.specEl.hidden = true; if (SAL.cx.parentNode === document.body) $('space').append(SAL.cx) } }; setInterval(salLobby, 400);
salUI();
