// Розгін Тесли без браузера (21.12.2026): електромобіль без передач — ровний сильний розгін з місця, без «перемикань»,
// а бензинові машини лишаються з коробкою. Справжній carPhys (08). Запуск: node tools/test/car-ev.cjs (код 0 — усе гаразд).
const fs = require('fs'), path = require('path');
const hero = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', '08-ui-hero.js'), 'utf8');
const i = hero.indexOf('const GRIP'), j = hero.indexOf('\nfunction ', hero.indexOf('function carPhys'));
if (i < 0 || j < 0) throw new Error('не знайдено carPhys');
const code = hero.slice(i, j);
let ok = 0, bad = 0; const chk = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
function run(kind, winter, secs, thr = 1) {
  const env = { WINTER: winter, K: {}, TH: () => 0, roadDist: () => -1, inCar: null, $: () => null };
  const f = new Function(...Object.keys(env), code + ';return {carPhys,CPAR}');
  const W = f(...Object.values(env));
  const c = { kind, sp: 0, g: { position: { x: 0, z: 0 }, rotation: { y: 0 } } };
  const T = []; let t100 = null, gears = new Set(), prev = 0, drops = 0;
  for (let k = 0; k < secs * 60; k++) { W.carPhys(c, thr, 0, 1 / 60); const v = c.vx * 3.6; if (t100 == null && v >= 100) t100 = (k + 1) / 60; gears.add(c.gear);
    if (k > 6 && v < 100 && v - prev < -0.01) drops++; prev = v; if (k % 60 === 59) T.push(+v.toFixed(1)) }
  return { t100, gears: [...gears], drops, T, c, CPAR: W.CPAR };
}
for (const w of [false, true]) {
  const e = run('tesla', w, 20), g = run('sedan', w, 20);
  const s = w ? 'зима' : 'літо';
  chk(e.gears.length === 1, `${s}: у Тесли не має бути перемикань, передачі ${e.gears}`);
  chk(g.gears.length > 2, `${s}: седан має перемикати передачі, ${g.gears}`);
  chk(e.drops === 0, `${s}: розгін Тесли без провалів, провалів ${e.drops}`);
  chk(e.t100 != null && e.t100 < (w ? 11 : 7.5), `${s}: Тесла 0–100 за ${e.t100} с`);
  chk(g.t100 == null || e.t100 < g.t100, `${s}: Тесла швидша за седан (${e.t100} проти ${g.t100})`);
  // з місця: за першу секунду Тесла набирає більше, ніж седан
  chk(e.T[0] > g.T[0], `${s}: перша секунда Тесла ${e.T[0]} км/год, седан ${g.T[0]}`);
  console.log(`${s}: Тесла 0–100 ${e.t100 && e.t100.toFixed(1)} с, по секундах ${e.T.slice(0, 8).join(' ')}; седан 0–100 ${g.t100 && g.t100.toFixed(1)} с, передачі ${g.gears.join(',')}`);
}
// рекуперація: без газу Тесла сповільнюється помітно, але не як гальмом
{ const e = run('tesla', false, 6); const c = e.c, v0 = c.vx; const env = { WINTER: false, K: {}, TH: () => 0, roadDist: () => -1, inCar: null, $: () => null };
  const W = new Function(...Object.keys(env), code + ';return {carPhys}')(...Object.values(env)); for (let k = 0; k < 60; k++) W.carPhys(c, 0, 0, 1 / 60);
  const dec = v0 - c.vx; chk(dec > .6 && dec < 3, `рекуперація за 1 с: −${dec.toFixed(2)} м/с`); }
console.log(`розгін електромобіля: ok ${ok}, fail ${bad}`); process.exit(bad ? 1 : 0);
