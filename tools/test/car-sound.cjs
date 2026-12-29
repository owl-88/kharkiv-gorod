// Звук звичайних машин без браузера (29.12.2026, owl «Давай звук машин пересмотрим»). Справжні функції з src/js/07i-motor.js (між /*AVZPURE*/ і /*/AVZPURE*/).
// Перевіряє: мотор — серія спалахів циліндрів (період = спалах, повний цикл повторюється), не чистий тон, без шва на петлі, дизель «клацає» більше за бензин;
// оберти в потоці: холості 700–900, рівний хід 50 км/год 1500–2500, розгін з перемиканнями і не вище 3500; навантаження на розгоні більше, ніж при скиданні газу;
// на 50 км/год шини голосніші за мотор, на холостих шин нема; згасання −6 дБ на подвоєння відстані, верхи гаснуть з відстанню; Доплер; вибір голосів з утриманням;
// сума потоку обмежена (каша); сигнали — лише по ділу (стоїть перед героєм, підрізав, довгий затор; світлофор — ні). Запуск: node tools/test/car-sound.cjs (код 0 — усе гаразд).
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', '07i-motor.js'), 'utf8');
const i = src.indexOf('/*AVZPURE*/'), j = src.indexOf('/*/AVZPURE*/');
if (i < 0 || j < 0) { console.log('FAIL тест зламаний: не знайдено /*AVZPURE*/'); process.exit(1); }
const W = new Function(src.slice(i, j) + ';return {avzEngBuf,avzCobBuf,avzStartBuf,avzDoorBuf,avzAiRpm,avzLoad,avzAtt,avzAir,avzDop,avzLevels,avzMix,avzPick,avzHornF,avzHonkWant,AVZ_R0}')();
const SR = 44100; let ok = 0, bad = 0; const chk = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const rms = x => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const ac = (x, lag) => { let s = 0, a = 0; for (let k = 0; k < x.length; k++) { const y = x[(k + lag) % x.length]; s += x[k] * y; a += x[k] * x[k]; } return s / a; };
const hf = (x, fc) => { /* частка енергії вище fc (різниця з однополюсним НЧ) */ const a = 1 - Math.exp(-2 * Math.PI * fc / SR); let y = 0, e = 0, t = 0; for (const v of x) { y += a * (v - y); e += (v - y) ** 2; t += v * v; } return e / t; };
// 1. Буфери мотора
for (const [nm, o] of [['бензин', { cyl: 4, seed: 7 }], ['дизель', { cyl: 4, diesel: 1, seed: 13 }], ['автобус', { cyl: 6, diesel: 1, seed: 17, cycles: 6 }]]) {
  const x = W.avzEngBuf(SR, o), Lc = Math.round(SR * 120 / W.AVZ_R0), cyc = o.cycles || 8;
  chk(x.length === Lc * cyc, `${nm}: довжина ${x.length} ≠ ${Lc * cyc}`);
  chk(Math.abs(rms(x) - .25) < .01, `${nm}: гучність буфера ${rms(x).toFixed(3)} ≠ 0,25`);
  const fire = ac(x, Math.round(Lc / o.cyl)), cycle = ac(x, Lc);
  chk(fire > .3, `${nm}: спалахи не повторюються з періодом циліндра (кореляція ${fire.toFixed(2)})`);
  chk(cycle > fire - .05, `${nm}: повний цикл не повторюється (кореляція ${cycle.toFixed(2)})`);
  chk(cycle < .97, `${nm}: цикл повторюється ідеально (${cycle.toFixed(3)}) — звучатиме як чистий тон, без живої нерівності`);
  const h = hf(x, 200); chk(h > .15, `${nm}: майже нема гармонік вище 200 Гц (${(h * 100).toFixed(0)} %) — «гудіння», а не мотор`);
  const seam = Math.abs(x[0] - x[x.length - 1]), step = x.slice(1).reduce((m, v, k) => Math.max(m, Math.abs(v - x[k])), 0);
  chk(seam <= step * 1.05, `${nm}: шов на петлі ${seam.toFixed(3)} більший за найбільший крок усередині ${step.toFixed(3)}`);
  if (nm === 'бензин') W._p = h; if (nm === 'дизель') chk(hf(x, 2000) > hf(W.avzEngBuf(SR, { cyl: 4, seed: 7 }), 2000) * 1.3, 'дизель не «клацає»: верхів вище 2 кГц не більше, ніж у бензину');
}
for (const [nm, x, len] of [['бруківка', W.avzCobBuf(SR, 11), SR], ['стартер', W.avzStartBuf(SR, 5), Math.floor(SR * .75)], ['двері', W.avzDoorBuf(SR, 1, 4), Math.floor(SR * .32)]]) {
  chk(x.length === len, `${nm}: довжина ${x.length}`); chk(x.every(Number.isFinite), `${nm}: NaN у буфері`); chk(rms(x) > .01, `${nm}: тиша`);
}
// 2. Оберти в потоці
{ const st = { g: 1 }; const r0 = W.avzAiRpm(st, 0, 0, false, false); chk(r0 >= 700 && r0 <= 900, `холості бензину ${r0}`);
  const rd = W.avzAiRpm({ g: 1 }, 0, 0, true, false); chk(rd >= 650 && rd < r0, `холості дизеля ${rd} (мають бути нижчі за бензин)`);
  const st2 = { g: 1 }; let r = 0; for (let k = 0; k < 60; k++) r = W.avzAiRpm(st2, 13.9, 0, false, false); chk(r >= 1500 && r <= 2500, `50 км/год рівно: ${r.toFixed(0)} об/хв`);
  const st3 = { g: 1 }; let mx = 0, shifts = 0, g0 = 1, prev = 0, drops = 0; for (let v = 0; v <= 16.7; v += .1) { const q = W.avzAiRpm(st3, v, 1.8, false, false); mx = Math.max(mx, q); if (st3.g !== g0) { shifts++; g0 = st3.g; } if (q < prev - 300) drops++; prev = q; }
  chk(shifts >= 2, `розгін до 60 км/год: перемикань ${shifts} (< 2)`); chk(mx <= 3500, `розгін до 60 км/год: ${mx.toFixed(0)} об/хв > 3500`); chk(drops === shifts, `падіння обертів (${drops}) не збігаються з перемиканнями (${shifts})`);
  const stb = { g: 1 }; let rb = 0; for (let k = 0; k < 60; k++) rb = W.avzAiRpm(stb, 11, 0, true, true); chk(rb < 1800, `автобус 40 км/год: ${rb.toFixed(0)} об/хв`);
  chk(W.avzLoad(1.5) > W.avzLoad(0) && W.avzLoad(0) > W.avzLoad(-1.5), 'навантаження: розгін > рівно > скидання газу'); }
// 3. Мотор і шини
{ const idle = W.avzLevels('petrol', 0, 820, W.avzLoad(0)), c50 = W.avzLevels('petrol', 13.9, 2000, W.avzLoad(0)), acc = W.avzLevels('petrol', 5, 2800, W.avzLoad(1.8));
  chk(idle.tire === 0 && idle.eng > 0, 'на холостих: мотор чути, шин нема'); chk(c50.tire > c50.eng, `50 км/год: шини (${c50.tire.toFixed(3)}) не голосніші за мотор (${c50.eng.toFixed(3)})`);
  chk(acc.eng > idle.eng * 1.5, 'на розгоні мотор не голосніший за холості');
  const ev = W.avzLevels('ev', 13.9, 2000, .3); chk(ev.eng === 0 && ev.tire > 0, 'електромобіль: без бензинового мотора, шини є');
  const bus = W.avzLevels('bus', 0, 650, .2); chk(bus.eng > idle.eng, 'автобус на холостих не гучніший за легкову'); }
// 4. Відстань, Доплер
{ chk(Math.abs(W.avzAtt(7) - .5) < .01, `згасання на 7 м ${W.avzAtt(7)}`); const r = W.avzAtt(20) / W.avzAtt(40); chk(r > 1.7 && r < 2.1, `20→40 м: ${r.toFixed(2)} (≈ −6 дБ)`);
  chk(W.avzAtt(60) < .1, 'на 60 м надто гучно'); chk(W.avzAir(80) < W.avzAir(10) && W.avzAir(500) >= 650, 'верхи не гаснуть з відстанню');
  chk(W.avzDop(-14) > 1.03 && W.avzDop(14) < .97, 'Доплер: назустріч вище, віддаляється нижче'); chk(W.avzDop(-200) <= 1.1 && W.avzDop(200) >= .9, 'Доплер без обмеження'); }
// 5. Вибір голосів і каша
{ const C = Array.from({ length: 40 }, (_, k) => ({ id: 'c' + k, s: 1 / (1 + k) }));
  const p = W.avzPick(C, 4, []); chk(p.length === 4 && p[0] === 'c0', 'вибір 4 найгучніших');
  const p2 = W.avzPick(C, 4, ['c5']); chk(p2.includes('c5'), 'той, що звучить і в першій N+2, тримається'); const p3 = W.avzPick(C, 4, ['c20']); chk(!p3.includes('c20'), 'далекий голос не тримається');
  chk(W.avzPick(C, 2, []).length === 2, 'телефон: 2 голоси');
  const lv = Array.from({ length: 4 }, () => .08); const m = W.avzMix(lv, .11); chk(lv.reduce((a, b) => a + b, 0) * m <= .1101, 'сума потоку понад межу'); chk(W.avzMix([.03], .11) === 1, 'одна машина приглушується'); }
// 6. Сигнали
{ const [a, b] = W.avzHornF('petrol'); chk(b / a > 1.12 && b / a < 1.3, 'сигнал: два тони з інтервалом ~терції'); chk(W.avzHornF('bus')[0] < a, 'сигнал автобуса не нижчий');
  const H = o => W.avzHonkWant(Object.assign({ cd: 0, blockHero: 0, cut: false, jam: 0 }, o));
  chk(H({ blockHero: 3 }) === 1 && H({ blockHero: 9 }) === 2, 'стоїть перед машиною героя — сигналить, довше — довгим');
  chk(H({ blockHero: 1 }) === 0, 'сигналить одразу, ледь зупинившись'); chk(H({ cut: true }) === 1, 'не сигналить, коли підрізали');
  chk(H({ jam: 30 }) === 0, 'сигналить на червоному (30 с за машиною)'); chk(H({ jam: 60 }) === 3, 'не сигналить у довгому заторі');
  chk(H({ cd: 2, blockHero: 9 }) === 0, 'сигналить без паузи'); chk(H({}) === 0, 'сигналить без причини'); }
console.log(`car-sound: ${ok} ok, ${bad} FAIL`); process.exit(bad ? 1 : 0);
