// Зіткнення машин без браузера (20.12.2026): машина гравця не зупиняється поруч із трамваєм чи автобусом
// у сусідній смузі, але наїзд ззаду чи впритул збоку — зупиняє. Справжній код moveCar/carHit (08) і pnOBB (07c).
// Запуск: node tools/test/car-collision.cjs   (код виходу 0 — усе гаразд). З --hero старий_08-ui-hero.js перевіряє стару
// формулу (круг (L1+L2)/2·0,6): там тест знаходить зупинки поруч із трамваєм і автобусом — так видно, що причина саме в ній.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..', 'src', 'js');
const ai = process.argv.indexOf('--hero'), hero = fs.readFileSync(ai > 0 ? process.argv[ai + 1] : path.join(R, '08-ui-hero.js'), 'utf8'), npc = fs.readFileSync(path.join(R, '07c-npc.js'), 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('не знайдено ' + a); return s.slice(i, j); };
let code = cut(npc, 'function pnOBB(', 'window.__obb') + cut(hero, 'function carHit(', '// ================= КАРТА');

const mk = (kind, L, W, x, z, h) => ({ kind, L, W, sp: 0, ai: kind !== 'me', g: { visible: true, position: { x, y: 0, z }, rotation: { y: h } } });
function world(cars, me) {
  const env = { CARS: cars, PEDS: [], inCar: me, blocked: () => false, obsNormal: () => [0, 0], sub: () => {}, pnCarKick: () => {}, pnDodgeCar: () => {}, pedHit: () => {} };
  const f = new Function(...Object.keys(env), code + ';return {moveCar,pnOBB}');
  return f(...Object.values(env));
}
let ok = 0, bad = 0; const chk = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const fwd = h => [Math.sin(h), Math.cos(h)], right = h => [Math.cos(h), -Math.sin(h)];
/* їдемо 12 м/с поруч з o: side — від осі o до осі машини (м), start — уздовж від центру o; рахуємо кадри, де рух не вдався */
function pass(o, side, start, frames = 180, h = o.g.rotation.y) {
  const me = mk('me', 4.2, 1.7, 0, 0, h), [fx, fz] = fwd(o.g.rotation.y), [rx, rz] = right(o.g.rotation.y);
  me.g.position.x = o.g.position.x + rx * side + fx * start; me.g.position.z = o.g.position.z + rz * side + fz * start;
  const W = world([me, o], me); let stops = 0; const x0 = me.g.position.x, z0 = me.g.position.z;
  for (let i = 0; i < frames; i++) { me.sp = 12; me.vy = 0; if (!W.moveCar(me, 1 / 60)) stops++; }
  return { stops, moved: Math.hypot(me.g.position.x - x0, me.g.position.z - z0), me };
}
for (const [kind, L, W] of [['tram', 15, 2.5], ['bus', 7.5, 2.3]]) {
  for (const h of [0, .5, Math.PI / 2, 2.3]) {
    const o = mk(kind, L, W, 100, -50, h), gap = (W + 1.7) / 2;
    // 1) сусідня смуга: між бортами 0,8 м і 0,3 м — проїжджаємо всю довжину без жодної зупинки
    for (const g of [.8, .3]) for (const s of [1, -1]) {
      const r = pass(o, s * (gap + g), -(L / 2 + 4));
      chk(r.stops === 0 && Math.abs(r.moved - 36) < .01, `${kind} h=${h} поруч ${g} м (${s > 0 ? 'праворуч' : 'ліворуч'}): зупинок ${r.stops}, проїхала ${r.moved.toFixed(1)} м`);
    }
    // 2) наїзд ззаду — зупиняє до того, як кузови зайдуть один в одного
    { const r = pass(o, 0, -(L / 2 + 2.1 + 1), 60); const back = -(L / 2 + 2.1);
      const [fx, fz] = fwd(h), al = (r.me.g.position.x - o.g.position.x) * fx + (r.me.g.position.z - o.g.position.z) * fz;
      chk(r.stops > 0 && al < back + .4, `${kind} h=${h} ззаду: зупинок ${r.stops}, ніс на ${(al - back).toFixed(2)} м за задом`); }
    // 3) у тій самій смузі, але зсув 1 м — теж удар (кузови перекриваються)
    { const r = pass(o, 1, -(L / 2 + 3), 60); chk(r.stops > 0, `${kind} h=${h} ззаду зі зсувом 1 м: має бути удар`); }
    // 4) з сусідньої смуги під кутом ~45° у борт — удар
    { const me = mk('me', 4.2, 1.7, 0, 0, h + .8), [rx, rz] = right(h), [fx, fz] = fwd(h); me.g.position.x = o.g.position.x - rx * (gap + 2) - fx * L / 4; me.g.position.z = o.g.position.z - rz * (gap + 2) - fz * L / 4;
      const Wd = world([me, o], me); let st = 0; for (let i = 0; i < 90; i++) { me.sp = 10; me.vy = 0; if (!Wd.moveCar(me, 1 / 60)) st++; }
      const ov = Wd.pnOBB(me.g.position.x, me.g.position.z, me.g.rotation.y, me.L, me.W, o); chk(st > 0 && (!ov || ov.d < .3), `${kind} h=${h} збоку під кутом: зупинок ${st}, перекриття ${ov ? ov.d.toFixed(2) : 0}`); }
    // 5) застряг упритул (перекриття 0,1 м) — від'їжджаючи вбік, не тримає
    { const me = mk('me', 4.2, 1.7, 0, 0, h + Math.PI / 2), [rx, rz] = right(h); const d = W * .46 + 4.2 * .48 - .1; me.g.position.x = o.g.position.x + rx * d; me.g.position.z = o.g.position.z + rz * d;
      const Wd = world([me, o], me); let st = 0; for (let i = 0; i < 30; i++) { me.sp = 6; me.vy = 0; if (!Wd.moveCar(me, 1 / 60)) st++; }
      chk(st === 0, `${kind} h=${h} від'їзд від кузова: зупинок ${st}`); }
  }
}
// 6) дві легкові поруч у сусідніх смугах (3 м між осями) — без зупинок; бампер у бампер — удар
{ const o = mk('car', 4.2, 1.7, 0, 0, 0); chk(pass(o, 3, -8).stops === 0, 'легкова поруч: без зупинок'); chk(pass(o, 0, -6, 60).stops > 0, 'легкова ззаду: удар'); }
console.log(`зіткнення машин: ok ${ok}, fail ${bad}`); if (bad) process.exitCode = 1;
