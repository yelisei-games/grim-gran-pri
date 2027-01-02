/* ===== справжні 3D-моделі машин: cars/hi (для гравця) і cars/lo (для суперників). Автори й ліцензії: cars/CREDITS.md ===== */
const REAL_BY = CARS.map((c, i) => c.real ? i : -1).filter(i => i >= 0), REAL_RC = {}, REAL_RD = {};
let REAL_LD = null;
const realScript = src => new Promise((ok, bad) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => bad(new Error(src)); document.head.append(e) });
const realLoader = () => REAL_LD || (REAL_LD = Promise.all([realScript('lib/GLTFLoader.js'), realScript('lib/meshopt_decoder.js')]).then(async () => { await MeshoptDecoder.ready; const l = new THREE.GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); return l }).catch(e => { REAL_LD = null; throw e }));

/* стиснені координати -> звичайні, у системі вузла top */
function realBake(m, top) {
    const g = m.geometry, ix = g.index ? g.index.array : null, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count;
    const dn = a => { if (!a || !a.normalized) return 1; const A = a.array || a.data.array; return A instanceof Int16Array ? 1 / 32767 : A instanceof Uint16Array ? 1 / 65535 : A instanceof Int8Array ? 1 / 127 : 1 / 255 };
    const M4 = new T.Matrix4().copy(top.matrixWorld).invert().multiply(m.matrixWorld), N3 = new T.Matrix3().getNormalMatrix(M4), v = new T.Vector3(), p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = U ? new Float32Array(n * 2) : null, kP = dn(P), kN = dn(N), kU = dn(U);
    for (let i = 0; i < n; i++) {
        v.set(P.getX(i), P.getY(i), P.getZ(i)).multiplyScalar(kP).applyMatrix4(M4); p.set([v.x, v.y, v.z], i * 3);
        v.set(N.getX(i), N.getY(i), N.getZ(i)).multiplyScalar(kN).applyMatrix3(N3).normalize(); q.set([v.x, v.y, v.z], i * 3);
        if (u) { u[i * 2] = U.getX(i) * kU; u[i * 2 + 1] = U.getY(i) * kU }
    }
    return { p, q, u, n, ix };
}
const realSRGB = m => { if (m.userData.rs) return; m.userData.rs = 1; if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB(); for (const k of ['map', 'emissiveMap']) if (m[k]) { m[k].encoding = T.LinearEncoding; m[k].needsUpdate = true } };
/* спрощені моделі мають "побиті" нормалі: кузов виглядає пом'ятим. Рахуємо їх наново з самої геометрії й пригладжуємо, гострі ребра лишаються */
function realSmooth(L, iters = 6, deg = 42) {
    let n = 0, nf = 0; for (const a of L) { n += a.p.length / 3; nf += (a.ix ? a.ix.length : a.p.length / 3) / 3 }
    if (!n) return;
    const P = new Float32Array(n * 3), N0 = new Float32Array(n * 3), I = new Uint32Array(nf * 3), W = new Int32Array(n), M = new Map(); let v = 0, c = 0, w = 0;
    for (const a of L) {
        const m = a.p.length / 3, o = a.at;
        for (let i = 0; i < m; i++) {
            for (let k = 0; k < 3; k++) { P[(v + i) * 3 + k] = a.p[i * 3 + k] + (o ? o.getComponent(k) : 0); N0[(v + i) * 3 + k] = a.q[i * 3 + k] }
            const key = (Math.round(P[(v + i) * 3] * 2000) + 32768) * 4294967296 + (Math.round(P[(v + i) * 3 + 1] * 2000) + 32768) * 65536 + Math.round(P[(v + i) * 3 + 2] * 2000) + 32768;
            let j = M.get(key); if (j === undefined) M.set(key, j = w++); W[v + i] = j;
        }
        if (a.ix) for (let i = 0; i < a.ix.length; i++) I[c++] = v + a.ix[i]; else for (let i = 0; i < m; i++) I[c++] = v + i;
        v += m;
    }
    /* для кожної точки: які кути трикутників у ній сходяться */
    const head = new Int32Array(w).fill(-1), next = new Int32Array(nf * 3), FN = new Float32Array(nf * 3), AW = new Float32Array(nf * 3);
    for (let f = 0; f < nf; f++) {
        const a = I[f * 3] * 3, b = I[f * 3 + 1] * 3, d = I[f * 3 + 2] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[d] - P[a], y2 = P[d + 1] - P[a + 1], z2 = P[d + 2] - P[a + 2];
        const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = Math.hypot(x, y, z); if (!l) continue;
        FN[f * 3] = x / l; FN[f * 3 + 1] = y / l; FN[f * 3 + 2] = z / l;
        for (let k = 0; k < 3; k++) {
            const o = I[f * 3 + k] * 3, q = I[f * 3 + (k + 1) % 3] * 3, r = I[f * 3 + (k + 2) % 3] * 3, ux = P[q] - P[o], uy = P[q + 1] - P[o + 1], uz = P[q + 2] - P[o + 2], vx = P[r] - P[o], vy = P[r + 1] - P[o + 1], vz = P[r + 2] - P[o + 2];
            const cs = (ux * vx + uy * vy + uz * vz) / (Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz) || 1), h = W[I[f * 3 + k]];
            AW[f * 3 + k] = Math.acos(clamp(cs, -1, 1)) * Math.sqrt(l); next[f * 3 + k] = head[h]; head[h] = f * 3 + k;
        }
    }
    const cc = Math.cos(deg * Math.PI / 180); let cur = N0.slice(), nxt = N0.slice();
    for (let i = 0; i < n; i++) {
        const a = N0[i * 3], b = N0[i * 3 + 1], d = N0[i * 3 + 2]; let x = 0, y = 0, z = 0, X = 0, Y = 0, Z = 0;
        for (let k = head[W[i]]; k >= 0; k = next[k]) {
            const f = (k / 3 | 0) * 3, u = FN[f], q = FN[f + 1], r = FN[f + 2], dt = u * a + q * b + r * d, s = AW[k];
            if (dt > cc) { x += u * s; y += q * s; z += r * s } else if (dt < -cc) { X -= u * s; Y -= q * s; Z -= r * s }
        }
        if (!x && !y && !z) { x = X; y = Y; z = Z }
        const l = Math.hypot(x, y, z); if (l > 1e-9) { cur[i * 3] = x / l; cur[i * 3 + 1] = y / l; cur[i * 3 + 2] = z / l }
    }
    for (let it = 0; it < iters; it++) {
        for (let i = 0; i < n; i++) {
            const a = cur[i * 3], b = cur[i * 3 + 1], d = cur[i * 3 + 2]; let x = a, y = b, z = d;
            for (let k = head[W[i]]; k >= 0; k = next[k]) {
                const f = (k / 3 | 0) * 3, h = k - f;
                for (let e = 1; e < 3; e++) { const j = I[f + (h + e) % 3] * 3, u = cur[j], q = cur[j + 1], r = cur[j + 2]; if (u * a + q * b + r * d > cc) { x += u * .5; y += q * .5; z += r * .5 } }
            }
            const l = Math.hypot(x, y, z) || 1; nxt[i * 3] = x / l; nxt[i * 3 + 1] = y / l; nxt[i * 3 + 2] = z / l;
        }
        const t = cur; cur = nxt; nxt = t;
    }
    v = 0; for (const a of L) { a.q.set(cur.subarray(v * 3, v * 3 + a.q.length)); v += a.p.length / 3 }
}
/* ===== гума: матова, з канавками протектора, кільцями й літерами на боковині ===== */
let RUBT = null;
function rubberTex() {
    if (RUBT) return RUBT;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 64); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
    x.font = 'bold 44px "Russo One", Arial'; x.fillText('ПЕРУН SPORT', 270, 34); x.font = 'bold 32px Arial'; x.fillText('275/35 ZR19   TUBELESS', 760, 34);
    RUBT = new T.CanvasTexture(c); RUBT.wrapS = T.RepeatWrapping; RUBT.minFilter = T.LinearFilter; RUBT.generateMipmaps = false; return RUBT;
}
/* R: радіус колеса, r0: звідки починається гума, cx і hw: середина й пів ширини (вісь колеса = x) */
function realRubber(mt, R, r0, cx, hw) {
    if (LITE) return mt;
    mt.extensions = { derivatives: true };
    mt.onBeforeCompile = sh => {
        sh.uniforms.rbG = { value: new T.Vector4(R, r0, cx, Math.max(hw, .05)) }; sh.uniforms.rbT = { value: rubberTex() };
        sh.vertexShader = 'varying vec3 vRb;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRb=position;');
        sh.fragmentShader = 'varying vec3 vRb;uniform vec4 rbG;uniform sampler2D rbT;\n' + sh.fragmentShader
            .replace('#include <color_fragment>', `#include <color_fragment>
float rbH=0.,rbM=0.;{float R=rbG.x,r=length(vRb.yz),xn=(vRb.x-rbG.z)/rbG.w,a=atan(vRb.y,vRb.z);rbM=step(rbG.y-.002,r);
float tr=smoothstep(.945*R,.962*R,r),t=a*46./6.2831853;
float g=max(max(1.-smoothstep(.04,.07,abs(xn+.42)),1.-smoothstep(.04,.07,abs(xn))),1.-smoothstep(.04,.07,abs(xn-.42)));
g=max(g,step(.54,abs(xn))*(1.-smoothstep(.08,.15,abs(fract(t+abs(xn)*.9)-.5))));
g=max(g,step(abs(xn),.36)*.75*(1.-smoothstep(.04,.09,abs(fract(t+xn*1.7)-.5))));g*=tr;
float s=clamp((r-rbG.y)/max(R-rbG.y,.001),0.,1.);
float ring=((1.-smoothstep(.015,.045,abs(s-.78)))+(1.-smoothstep(.015,.045,abs(s-.18)))+.6*(1.-smoothstep(.02,.05,abs(s-.9))))*(1.-tr);
float b=(s-.33)/.38,tx=0.;if(b>0.&&b<1.)tx=texture2D(rbT,vec2(a*sign(vRb.x-rbG.z)*3./6.2831853,b)).r*(1.-tr);
vec3 rub=vec3(.082,.082,.088)*(1.-.62*g)+tx*.085+ring*.018;
diffuseColor.rgb=mix(diffuseColor.rgb,rub,rbM);
rbH=(ring*.5+tx*.8-g*1.8)*rbM*(1.-smoothstep(8.,20.,length(vViewPosition)));}`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.84,rbM);')
            .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,0.,rbM);')
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(rbH),hy=dFdy(rbH);vec3 p1=cross(dy,normal),p2=cross(normal,dx);float det=dot(dx,p1);if(abs(det)>0.)normal=normalize(abs(det)*normal-sign(det)*(hx*p1+hy*p2)*.005);}`);
    };
    return mt;
}
/* шини на справжніх колесах: хоч як вони названі в моделі */
function realTyres(G) {
    const W = wheelInfo(G);
    G.traverse(m => {
        if (!m.isMesh || !m.userData.tyre || m.userData.brk) return;
        const P = m.geometry.attributes.position, n = m.material.name || ''; let a = 1e9, x0 = 1e9, x1 = -1e9;
        for (let i = 0; i < P.count; i++) { const d = Math.hypot(P.getY(i), P.getZ(i)); if (d < a) a = d; if (d > W.r * .9) { x0 = Math.min(x0, P.getX(i)); x1 = Math.max(x1, P.getX(i)) } }
        const whole = /ti?re|tyre|rubber|tread|pneu|sidewall/i.test(n) && !/rim/i.test(n) || a > W.r * .66;
        const mt = realRubber(m.material.clone(), W.r, whole ? a : W.r * .8, (x0 + x1) / 2, (x1 - x0) / 2);
        if (whole) mt.envMapIntensity = .6;
        m.material = mt; m.userData.paint = false;
    });
}
const REAL_PARTS = /^(body|wheel\d|door[LR]|wing)$/;

function realPrepHi(root) {
    root.updateMatrixWorld(true);
    const out = { parts: {}, tail: [] }, seen = new Map();
    /* якщо є фарба без текстури, то "paint" з текстурою це насправді вікна, решітка й фари: їх не перефарбовуємо */
    let plain = false; root.traverse(m => { if (m.isMesh && m.material.name === 'paint' && !m.material.map) plain = true });
    for (const top of root.children.filter(o => REAL_PARTS.test(o.name)).concat(root.children.flatMap(o => o.children).filter(o => REAL_PARTS.test(o.name)))) {
        const G = new T.Group(); G.userData.real = 1; G.userData.at = new T.Vector3().setFromMatrixPosition(top.matrixWorld);
        top.traverse(m => {
            if (!m.isMesh) return;
            const src = m.material, detail = plain && src.name === 'paint' && !!src.map, paint = src.name === 'paint' && !detail, b = realBake(m, top), g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.BufferAttribute(b.q, 3)); if (b.u) g.setAttribute('uv', new T.BufferAttribute(b.u, 2)); if (b.ix) g.setIndex(new T.BufferAttribute(b.ix, 1));
            if (paint) g.setAttribute('pnt', new T.BufferAttribute(new Float32Array(b.n).fill(1), 1));
            let mt = seen.get(src);
            if (!mt) {
                realSRGB(src); mt = src; seen.set(src, mt); mt.envMapIntensity = 1.2; if (detail) { mt.metalness = .35; mt.roughness = .14 }
                if (mt.transparent) { mt.depthWrite = false; mt.roughness = Math.min(mt.roughness, .05); mt.envMapIntensity = 1.15 }
                if (/tail|brake_?l|stop|rearl|back_?l|red_?gl|redglass|light_?red|lampred/i.test(src.name) && !paint && !/disc|disk|cali/i.test(src.name)) out.tail.push(mt);
            }
            const x = new T.Mesh(g, mt); x.userData.paint = paint; x.castShadow = !mt.transparent; x.receiveShadow = false; G.add(x);
        });
        out.parts[top.name] = G;
    }
    /* кузов і двері разом (окремо для кожного матеріалу), щоб на стиках не було латок */
    const by = new Map();
    for (const k in out.parts) { if (k.startsWith('wheel')) continue; const G = out.parts[k]; for (const x of G.children) { const a = x.geometry.attributes, L = by.get(x.material) || by.set(x.material, []).get(x.material); L.push({ p: a.position.array, q: a.normal.array, ix: x.geometry.index && x.geometry.index.array, at: G.userData.at }) } }
    by.forEach(L => realSmooth(L));
    for (const k in out.parts) if (k.startsWith('wheel') && typeof wheelInfo == 'function') realTyres(out.parts[k]);
    return out;
}
function realPrepLo(root) {
    root.updateMatrixWorld(true);
    const sets = {}, tops = root.children.filter(o => REAL_PARTS.test(o.name)).concat(root.children.flatMap(o => o.children).filter(o => REAL_PARTS.test(o.name))), ref = new T.Object3D();
    for (const top of tops) {
        const w = top.name.startsWith('wheel'), key = top.name, S_ = sets[key] || (sets[key] = { p: [], q: [], c: [], t: [], at: w || key[0] === 'd' ? new T.Vector3().setFromMatrixPosition(top.matrixWorld) : new T.Vector3() });
        top.traverse(m => {
            if (!m.isMesh) return; realSRGB(m.material);
            const b = realBake(m, w ? top : ref), k = m.material.color, pt = m.material.name === 'paint' ? 1 : 0, gl = m.material.name === 'glass' || m.material.transparent;
            const N_ = b.ix ? b.ix.length : b.n, P3 = new Float32Array(N_ * 3), Q3 = new Float32Array(N_ * 3); for (let i = 0; i < N_; i++) { const j = b.ix ? b.ix[i] : i; for (let a = 0; a < 3; a++) { P3[i * 3 + a] = b.p[j * 3 + a]; Q3[i * 3 + a] = b.q[j * 3 + a] } }
            S_.p.push(P3); S_.q.push(Q3);
            for (let i = 0; i < N_; i++) { gl ? S_.c.push(.05, .06, .075) : S_.c.push(k.r, k.g, k.b); S_.t.push(pt) }
        });
    }
    const NW = Object.keys(sets).filter(k => !k.startsWith('wheel'));
    realSmooth(NW.flatMap(k => sets[k].p.map((p, i) => ({ p, q: sets[k].q[i] }))), 3);
    const join = L => { const o = new Float32Array(L.reduce((s, a) => s + a.length, 0)); let k = 0; for (const a of L) { o.set(a, k); k += a.length } return o };
    for (const k in sets) { const s = sets[k]; sets[k] = { p: join(s.p), q: join(s.q), c: new Float32Array(s.c), t: new Float32Array(s.t), at: s.at } }
    /* shell: кузов без дверей, для машини гравця; body: усе разом одним шматком, для суперників */
    const B_ = ['body', 'doorL', 'doorR'].map(k => sets[k]).filter(Boolean); sets.shell = sets.body; if (B_.length > 1) sets.body = { p: join(B_.map(s => s.p)), q: join(B_.map(s => s.q)), c: join(B_.map(s => s.c)), t: join(B_.map(s => s.t)), at: sets.body.at };
    for (const k of ['doorL', 'doorR']) if (sets[k]) { const s = sets[k], p = s.p.slice(); for (let i = 0; i < p.length; i += 3) { p[i] -= s.at.x; p[i + 1] -= s.at.y; p[i + 2] -= s.at.z } s.p = p }
    return { sets };
}
function realGet(id, hi) {
    const k = (hi ? 'hi/' : 'lo/') + id;
    return REAL_RC[k] || (REAL_RC[k] = realLoader().then(l => new Promise((ok, bad) => l.load('cars/' + k + '.glb', ok, undefined, bad))).then(x => REAL_RD[k] = hi ? realPrepHi(x.scene) : realPrepLo(x.scene)).catch(e => { delete REAL_RC[k]; throw e }));
}

/* металева крихта під лаком: дрібні іскри в основному шарі, сам лак лишається дзеркально гладким */
function realFlake(mt) {
    mt.onBeforeCompile = sh => {
        sh.vertexShader = 'varying vec3 vFl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl=position;');
        sh.fragmentShader = 'varying vec3 vFl;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 q=floor(vFl*140.);vec3 h=fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5453)-.5;normal=normalize(normal+h*.09*(1.-smoothstep(3.,11.,length(vViewPosition))));}');
    };
}
/* фарба: заводський колір лишає вигляд моделі, інакше колір, покриття й лівреї гравця */
function realPaint(g, c, o) {
    const q = CARS[g.userData.br], sk = q.sk, fac = c === sk[0] && !(o.liv | 0) && (o.fin | 0) === sk[2], made = [];
    (g.userData.pm || []).forEach(m => m.dispose());
    const F = FIN[o.fin | 0];
    for (const G of g.userData.rp) G.traverse(m => {
        if (!m.isMesh || !m.userData.paint) return;
        const src = m.userData.src || (m.userData.src = m.material); let mt;
        if (o.liv | 0) {
            mt = makePaint({ fin: o.fin | 0, liv: o.liv, acc: o.acc }, true);
            const base = m.userData.geo || (m.userData.geo = m.geometry), g2 = new T.BufferGeometry(), k = new T.Color(c), col = new Float32Array(base.attributes.position.count * 3);
            for (let i = 0; i < col.length; i += 3) { col[i] = k.r; col[i + 1] = k.g; col[i + 2] = k.b }
            g2.setIndex(base.index); for (const a of ['position', 'normal', 'pnt']) g2.setAttribute(a, base.attributes[a]); g2.setAttribute('color', new T.BufferAttribute(col, 3)); m.geometry = g2;
        } else {
            if (m.userData.geo) m.geometry = m.userData.geo;
            mt = LITE ? new T.MeshStandardMaterial() : new T.MeshPhysicalMaterial({ clearcoat: fac ? 1 : F[2], clearcoatRoughness: .03 });
            mt.envMapIntensity = 1.25; mt.side = src.side;
            if (fac) { mt.color.copy(src.color).multiplyScalar(.95); mt.map = src.map; mt.metalness = clamp(src.metalness, .58, .74); mt.roughness = clamp(src.roughness, .27, .38) }
            else { mt.color.set(c); mt.metalness = F[0]; mt.roughness = F[1] }
            if (!LITE && (o.fin | 0) != 1 && (o.fin | 0) != 3) realFlake(mt);
        }
        m.material = mt; made.push(mt);
    });
    g.userData.pm = made;
}
const realClear = (...L) => { for (const k of L) for (const ch of [...k.children]) { k.remove(ch); trash0(ch) } };
const trash0 = trash;
trash = function (g) { const L = []; g.traverse(o => { if (o.userData.real) L.push(o) }); L.forEach(o => o.parent && o.parent.remove(o)); (g.userData.pm || []).forEach(m => m.dispose()); g.userData.pm = null; trash0(g) };
const REAL_W = [1, 0, 3, 2];

function realApply(g, c, o, hi, D) {
    const q = CARS[o.br | 0], M_ = q.real;
    const paintMesh = g.body.children.find(m => m.isMesh && m.geometry.attributes.pnt), botMat = !hi && paintMesh && paintMesh.material;
    if (botMat) g.body.remove(paintMesh), paintMesh.geometry.dispose();
    realClear(g.body, g.fw, g.rw, g.canopy, g.halo, g.strut); g.tail = [];
    if (!M_.open) realClear(g.head); else { g.head.position.set(.36, 1.02, -.2); g.head.scale.setScalar(.9) }
    const body = g.canopy; g.userData.rp = []; g.userData.br = o.br | 0;
    g.w.forEach((w, i) => {
        const id = 'wheel' + REAL_W[i], at = (hi ? (D.parts[id] && D.parts[id].userData.at) : (D.sets[id] && D.sets[id].at)); if (!at) return;
        w.piv.position.copy(at); for (const ch of [...w.piv.children]) if (ch !== w.sp) { w.piv.remove(ch); trash0(ch) }
        if (hi) { realClear(w.sp); w.sp.add(D.parts[id].clone(true)) }
        else { const s = D.sets[id], mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .3 }); if (!s.rb) { let R = 0, x0 = 1e9, x1 = -1e9; for (let k = 0; k < s.p.length; k += 3) R = Math.max(R, Math.hypot(s.p[k + 1], s.p[k + 2])); for (let k = 0; k < s.p.length; k += 3) if (Math.hypot(s.p[k + 1], s.p[k + 2]) > R * .9) { x0 = Math.min(x0, s.p[k]); x1 = Math.max(x1, s.p[k]) } s.rb = [R, R * .76, (x0 + x1) / 2, (x1 - x0) / 2] } const x = realLoMesh(s, s.c, realRubber(mt, ...s.rb)); realClear(w.sp); w.sp.add(x) }
    });
    if (hi) {
        const B_ = D.parts.body.clone(true); B_.position.copy(D.parts.body.userData.at); body.add(B_); g.userData.rp.push(B_); g.userData.doors = {};
        for (const d of ['doorL', 'doorR']) if (D.parts[d]) { const x = D.parts[d].clone(true); x.position.copy(D.parts[d].userData.at); body.add(x); g.userData.rp.push(x); g.userData.doors[d] = x }
        if (D.parts.wing && !(o.spl | 0)) { const x = D.parts.wing.clone(true); x.position.copy(D.parts.wing.userData.at); body.add(x); g.userData.rp.push(x) }
        realKit(g, o, D, true); g.tail = D.tail; realPaint(g, c, o);
    } else {
        const k = new T.Color(c), bm = botMat || new T.MeshStandardMaterial({ vertexColors: true, metalness: .5, roughness: .3 });
        const own = o.hero !== false; if (own) g.userData.doors = {};
        for (const n of own ? ['shell', 'doorL', 'doorR', 'wing'] : ['body', 'wing']) {
            const s = D.sets[n]; if (!s || n == 'wing' && o.spl | 0) continue; const cc = s.c.slice();
            if (c !== q.sk[0]) for (let i = 0; i < s.t.length; i++) if (s.t[i]) { cc[i * 3] = k.r; cc[i * 3 + 1] = k.g; cc[i * 3 + 2] = k.b }
            const x = realLoMesh(s, cc, bm); body.add(x); if (n[0] == 'd') { x.position.copy(s.at); g.userData.doors[n] = x }
        }
        const kp = realKit(g, o, D, false); if (kp) kp.traverse(m => { if (m.isMesh) m.material.color.set(c) });
    }
    g.canopy.position.y = realLow(o); if (M_.open) g.head.position.y = 1.02 + realLow(o); realRims(g, o, D, hi);
    for (const k of [g.body, g.canopy, ...g.w.map(w => w.piv)]) k.visible = true;
    g.userData.ready = true;
    if (g.userData.onReal) g.userData.onReal(g);
}
function realLoMesh(s, c, mt) {
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(s.p, 3)); q.setAttribute('normal', new T.BufferAttribute(s.q, 3)); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.setAttribute('pnt', new T.BufferAttribute(s.t, 1));
    const m = new T.Mesh(q, mt); m.castShadow = !(MOBILE || LITE); return m;
}
const realCar0 = car;
car = function (c, o = {}) {
    const g = realCar0(c, o), q = CARS[o.br | 0]; if (!q.real) return g;
    const hi = o.hero !== false && !LITE, k = (hi ? 'hi/' : 'lo/') + q.real.id, D = REAL_RD[k];
    if (D) { realApply(g, c, o, hi, D); return g }
    if (hi) for (const x of [g.body, g.canopy, ...g.w.map(w => w.piv)]) x.visible = false;
    g.userData.wait = 1;
    realGet(q.real.id, hi).then(D => { g.userData.wait = 0; if (g.parent || g.userData.keep) realApply(g, c, o, hi, D) }).catch(() => { g.userData.wait = 0; for (const x of [g.body, g.canopy, ...g.w.map(w => w.piv)]) x.visible = true; if (hi) toast('Модель ' + q.n + ' не завантажилась. Перевірте інтернет') });
    return g;
};
/* у гонці на справжній машині й суперники їдуть на справжніх */
