// Розворот машин без браузера (22.12.2026, відео власника 21.12: Тесла розвертається посеред перехрестя й їде боком через смуги).
// Справжній код carTurn/carOpts/planNext/nextSeg (07) і pnLane/pnCarFollow (07c).
// 1) на перехресті, де є дорога прямо чи вбік, машина не обирає розворот (кут > 135°) — ні на зустрічну половину проспекту, ні на дублікат дороги;
// 2) у глухому куті розворот лишається (інакше машина стала б);
// 3) розворот дугою: кузов не ковзає боком (бічна швидкість ≤ 0,35 м/с), не телепортується і зрештою стає вздовж смуги.
// Запуск: node tools/test/car-uturn.cjs   (код виходу 0 — усе гаразд).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..', 'src', 'js');
const pv = fs.readFileSync(path.join(R, '07-people-vehicles.js'), 'utf8'), npc = fs.readFileSync(path.join(R, '07c-npc.js'), 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('не знайдено ' + a); return s.slice(i, j); };
const code = cut(pv, '/* куди можна з вузла', '// автобуси на перонах') + cut(npc, 'function pnLane(', '/* удар по машині міста');
function graph(list) { const node = new Map(); list.forEach((w, wi) => { w.r.forEach((id, i) => { if (!node.has(id)) node.set(id, []); node.get(id).push([wi, i]); }); }); return { list, node }; }
function world(list) { const env = { ROADG: graph(list), GRIP: .9, G9: 9.81 }; return new Function(...Object.keys(env), code + ';return {carTurn,carOpts,planNext,nextSeg,pnLane,pnCarFollow}')(...Object.values(env)); }
let ok = 0, bad = 0; const chk = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const W = (id, p, r, o, t = 'primary') => ({ id, p, r, o, w: 14, t });

// А. Проспект з двома половинами (oneway) і поперечна вулиця. Машина їде північною половиною на схід до вузла 2.
//    Звідти: прямо (схід), праворуч (вулиця на південь), ліворуч (вулиця на північ) і розворот на південну половину (захід) через той самий вузол.
{ const list = [
    W('N', [[-100, 4], [0, 4], [100, 4]], [1, 2, 3], 1),        // північна половина, на схід
    W('S', [[100, -4], [0, 4], [-100, -4]], [4, 2, 5], 1),      // південна половина, на захід (сходиться у вузол 2)
    W('X', [[0, 100], [0, 4], [0, -100]], [6, 2, 7], 0, 'secondary'), // поперечна вулиця, двобічна
    W('N2', [[-100, 4], [0, 4]], [1, 2], 0, 'residential'),     // дублікат шматка тієї ж дороги, двобічний (розворот через нього)
  ];
  const F = world(list); const c = { w: 0, i: 0, d: 1, s: 0 };
  const opts = []; for (const [wi, i] of F.planNext.length ? graph(list).node.get(2) : []) { const ww = list[wi]; if (i < ww.p.length - 1) opts.push([wi, i, 1]); if (i > 0 && !ww.o) opts.push([wi, i, -1]); }
  const fw = F.carOpts(c, opts, 1), bad180 = fw.filter(pk => Math.abs(F.carTurn(c, pk)) >= 2.36);
  chk(fw.length >= 2 && !bad180.length, `перехрестя: варіанти ${JSON.stringify(fw)}, з них розворотів ${bad180.length}`);
  let uturns = 0; for (let k = 0; k < 400; k++) { const [pk] = F.planNext(c); if (pk && Math.abs(F.carTurn(c, pk)) >= 2.36) uturns++; }
  chk(uturns === 0, `planNext: розворотів на перехресті ${uturns} із 400`);
  let ut2 = 0; for (let k = 0; k < 400; k++) { const m = { w: 0, i: 0, d: 1, s: 0 }; const before = { ...m }; F.nextSeg(m); const pk = [m.w, m.i, m.d]; if (Math.abs(F.carTurn(before, pk)) >= 2.36) ut2++; }
  chk(ut2 === 0, `nextSeg: розворотів на перехресті ${ut2} із 400`);
}
// Б. Глухий кут двобічної вулиці: розворот лишається.
{ const list = [W('D', [[0, 0], [50, 0]], [1, 2], 0, 'residential')]; const F = world(list);
  const m = { w: 0, i: 0, d: 1, s: 0 }; F.nextSeg(m); chk(m.d === -1 && m.i === 1, `глухий кут: має розвернутись, стало ${JSON.stringify(m)}`); }
// В. Розворот дугою: машина дивиться на схід, смуга веде на захід (точка смуги позаду).
for (const L of [4.7, 6]) {
  const list = [W('B', [[60, 0], [-60, 0]], [1, 2], 0, 'secondary')]; const F = world(list);
  const c = { w: 0, i: 0, d: 1, s: 30, sp: 4, L, lead: null, g: { position: { x: 30 - 3, y: 0, z: -3.3 }, rotation: { y: Math.PI / 2 } } };
  // машина в зустрічній смузі (як після глухого кута: c.d щойно змінився), дивиться на схід, а її смуга — на захід
  const A = F.pnLane(c, c.s); c.g.position.x = A[0]; c.g.position.z = -A[1];
  let maxSide = 0, jumps = 0, t = 0, done = -1;
  for (let k = 0; k < 60 * 30; k++) { const dt = 1 / 60, x0 = c.g.position.x, z0 = c.g.position.z, h0 = c.g.rotation.y;
    c.sp = (c.hErr || 0) > 1.1 ? Math.min(4, .15) : 4; F.pnCarFollow(c, dt); c.s += c.sp * dt;
    const dx = c.g.position.x - x0, dz = c.g.position.z - z0, h1 = c.g.rotation.y, side = Math.abs(dx * Math.cos(h1) - dz * Math.sin(h1)) / dt; if (Math.hypot(dx, dz) > 2) jumps++; maxSide = Math.max(maxSide, side);
    t += dt; if (done < 0 && (c.hErr || 0) < .2 && t > .5) done = t; }
  chk(jumps === 0, `розворот L=${L}: телепортів ${jumps}`);
  chk(maxSide <= .35, `розворот L=${L}: бічне ковзання до ${maxSide.toFixed(2)} м/с (має бути ≤ 0,35)`);
  chk(done > 0 && done < 25, `розворот L=${L}: кузов став уздовж смуги за ${done.toFixed(1)} с`);
}
console.log(`car-uturn: ${ok} ok, ${bad} fail`); process.exit(bad ? 1 : 0);
