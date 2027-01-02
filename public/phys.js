/* Фізика: вага машин, удари з розворотом і відскоком, крен і «клювки» кузова, трава під одним боком. */
(function () {
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const MASS = { 'Карт': .4, 'Формула-25': .65, 'Інді': .65, 'Багі': .75, 'Маскл': 1.2, 'Сток-кар': 1.2 };
const W = window.PHYS = {
  mass(i) { const c = CARS[i | 0]; if (!c) return 1; const q = c.real; return q && q.L ? clamp(q.L * q.W * q.H / 13, .75, 1.6) : MASS[c.n] || 1 },
  /* поштовх кузова на пружинах: lx убік, lz уперед */
  jolt(m, lx, lz, v) { const q = m && m.sp; if (!q) return; v = Math.min(v, 30); q.vp += lz * v * .022; q.vr += lx * v * .026; q.vy += v * .012 },
  /* машина об машину: n штовхає нас від суперника, J сила удару */
  hit(o, nx, nz, rel) {
    const mm = W.mass(cfg.br), mo = W.mass(o.m.userData.br != null ? o.m.userData.br : o.bb), J = -.56 * rel,
      km = 2 * mo / (mm + mo), ko = 2 * mm / (mm + mo), rx = (o.x - me.x) / 2, rz = (o.z - me.z) / 2, tq = J * (nx * rz - nz * rx);
    if (J > 1.2) {
      me.spin = clamp((me.spin || 0) + tq * km * .065, -2.4, 2.4);
      o.yawV = clamp((o.yawV || 0) + tq * ko * .2, -4, 4);
      const f = Math.sin(me.h), c = Math.cos(me.h);
      W.jolt(meCar, nx * c - nz * f, nx * f + nz * c, J * km);
    }
    return { me: J * km, bot: J * ko };
  },
  /* удар об відбійник: n дивиться в стіну, vn швидкість у неї */
  wall(nx, nz, vn) {
    if (vn < 3) return;
    const f = Math.sin(me.h), c = Math.cos(me.h), af = f * nx + c * nz, ar = c * nx - f * nz,
      sf = Math.sign(af) || 1, sr = Math.sign(ar) || 1, rx = f * sf * 2.3 + c * sr, rz = c * sf * 2.3 - f * sr,
      tq = -vn * (nx * rz - nz * rx);
    me.spin = clamp((me.spin || 0) + tq * .045, -2.2, 2.2);
    W.jolt(meCar, -ar, -af, vn);
  },
  /* розворот після удару; контрруль гасить його швидше */
  step(dt) {
    let s = me.spin || 0; if (!s) return;
    if (me.dr) me.beta = clamp(me.beta + s * dt * .8, -1.32, 1.32); else me.h += s * dt;
    s *= Math.exp(-dt * (2.8 + 3.5 * Math.max(0, -Math.sign(s) * me.st)));
    me.spin = Math.abs(s) < .001 ? 0 : s;
  },
  /* поки крутить, шини тримають гірше */
  grip: () => 1 / (1 + Math.abs(me.spin || 0) * 1.6),
  /* два колеса на траві: машину тягне в той бік */
  verge(dt, sd, u, track) {
    const a = Math.abs(sd); if (a < 10.2 || a > 11.8 || u < 8) return;
    me.spin = (me.spin || 0) + Math.sign(sd) * Math.sign(Math.cos(me.h - track) || 1) * Math.min(1, u / 60) * .9 * dt;
  },
  /* суперники: крутяться від удару, кренять у поворотах, клюють носом */
  bot(o, dt, h) {
    o.yawV = (o.yawV || 0) + (-(o.yaw || 0) * 16 - (o.yawV || 0) * 5) * dt; o.yaw = clamp((o.yaw || 0) + o.yawV * dt, -1.1, 1.1);
    const rate = clamp(wrap(h - (o.ph === undefined ? h : o.ph)) / Math.max(dt, .001), -1.5, 1.5), acc = clamp((o.v - (o.pv === undefined ? o.v : o.pv)) / Math.max(dt, .001), -30, 16), k = Math.min(1, dt * 6);
    o.ph = h; o.pv = o.v;
    o.roll = (o.roll || 0) + (clamp(rate * o.v * .0016, -.045, .045) - (o.roll || 0)) * k;
    o.pitch = (o.pitch || 0) + (clamp(-acc * .0011, -.022, .03) - (o.pitch || 0)) * k;
    o.m.rotation.order = 'YXZ'; o.m.rotation.y = h + o.yaw; o.m.rotation.z = o.roll; if (!(o.y > 0)) o.m.rotation.x = o.pitch;
  }
};
})();
