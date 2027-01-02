// Начало истории и дом героя (owl 29.12, баги после выкладки сюжета):
//   камера после звонка висела над майданом, герой «возле Бекетова» (свободная камера админки «Бог» оставалась включённой в новой игре);
//   перечень мест в «Где начать»; адрес хозяйки по умолчанию и настоящий подъезд; хозяйка и Тарас пропадали (чистка «вольных» прохожих через 45 с);
//   «Opti маркет: 5156 м» в подъезде; после 4 поручений 15 минут без цели; жетон «Альбома города» внутри фонтана.
//   node tools/test/start.mjs [--repo .] [--mob]      Код выхода: 0 — всё в порядке; 1 — находки; 2 — браузер не запустился.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), mob = argv.includes('--mob');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-start-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const found = []; let ok = 0; const bad = why => { found.push(why); console.log('  ✗ ' + why); }; const good = why => { ok++; console.log('  ✓ ' + why); };
const chk = (c, why, info) => c ? good(why) : bad(why + (info ? ' — ' + info : ''));
const shots = arg('--shots', null);
let code = 0, g;
try {
  g = await openGame(url, { query: '?nofree&noao', viewport: mob ? { width: 390, height: 844 } : { width: 1000, height: 700 }, userAgent: mob ? IPH : null, isMobile: mob });
} catch (e) { console.log('браузер не запустился: ' + e.message); process.exit(2); }
const pg = g.page; const W = ms => pg.waitForTimeout(ms);
const until = (f, ms = 60000) => pg.waitForFunction(f, null, { timeout: ms, polling: 300 }).then(() => true, () => false);
const btns = () => pg.evaluate(() => [...document.querySelectorAll('#box button')].map(b => b.textContent.trim()));
try {
  console.log('start.mjs (' + (mob ? 'телефон' : 'ПК') + ')');
  // 1. «Где начать?»: без перечня мест, дом по умолчанию
  const m = await pg.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); __game.S.home = null; __start.step(); const h = __game.S.home; return { title: document.querySelector('#box h2').textContent, b: [...document.querySelectorAll('#box button')].map(b => b.childNodes[0].textContent.trim()), ad: h && h.ad, def: __start.HOME_DEF, dr: (__hl().find(q => q.ad === (h && h.ad)) || {}).dr } });
  if (shots) await pg.screenshot({ path: path.join(shots, 'menu' + (mob ? '-mob' : '') + '.png') });
  chk(/ГДЕ НАЧАТЬ/.test(m.title), 'после персонажа сразу «Где начать?» (без ввода адреса)', m.title);
  chk(m.b.length === 4 && /История/.test(m.b[0]) && /Свободная игра/.test(m.b[1]), 'в «Где начать?» только история, свободная игра, сменить адрес, назад', m.b.join(' | '));
  chk(!m.b.some(t => /Госпром|ХНАТОБ|Никольский|Бурсацкий|Каскад/.test(t)), 'перечня мест старта нет', m.b.join(' | '));
  chk(m.ad === m.def, 'дом по умолчанию — ' + m.def, m.ad);
  chk(m.dr === true, 'у дома по умолчанию двери там, где они нарисованы на фасаде');
  // 2. новая игра с включённой свободной камерой админки
  await pg.evaluate(() => { __pm.hero().name = 'Бог'; begin(null, 'derzh'); __adm.free = true; __adm.pp = [780, 540]; Object.assign(__adm.fp, { x: 150, y: 200, z: -300 }); });
  await W(1500);
  /* story_home (owl 30.12 «адрес же вроде другой должен быть, а не на Рымарской»): у старому збереженні дім з Римарської — історія все одно в хазяйки, проспект Незалежності, 7 */
  const sh0 = await pg.evaluate(() => { const r = __hl().find(q => /Римарська/.test(q.ad) && q.dr); if (r) setHome(r); __start.step(); return { old: __game.S.home && __game.S.home.ad, menu: [...document.querySelectorAll('#box button')].map(b => b.textContent).join(' | ') }; });
  chk(/Римарська/.test(sh0.old || ''), 'тест: збереження з домом на Римарській', sh0.old);
  chk(sh0.menu.includes('у хозяйки на ' + m.def), 'в «Где начать?» история — комната у хозяйки на ' + m.def, sh0.menu);
  await pg.evaluate(() => { begin(null, 'story'); });
  await W(800);
  const s0 = await pg.evaluate(() => { const P = __game.P, m = __game.Z.find(q => q.metro && /Держпром/.test(q.metro)); return { free: __adm.free, d: Math.hypot(P.position.x - m.x, P.position.z - m.z), cut: __sj.CUT.on } });
  chk(!s0.free, 'новая игра выключает свободную камеру админки');
  chk(s0.d < 12, 'история начинается у выхода метро «Держпром»', s0.d.toFixed(1) + ' м');
  chk(s0.cut, 'кат-сцена «Прибытие» идёт');
  { const ad = await pg.evaluate(() => __game.S.home && __game.S.home.ad); chk(ad === m.def, 'в истории дом героя — комната у хозяйки, ' + m.def + ' (а не дом из старого сохранения)', ad); }
  /* cut_time (01.01, owl 30.12 «Баг с зависшей камерой после первой катсцены остался»): сцена йде за годинником, а не за кадрами гри — у тестовому Chrome кадр триває ~1,5 с,
     як на телефоні під час догрузки кварталів; раніше 16-секундна сцена тут тяглась кілька хвилин, і камера висіла над майданом. Час не підганяємо */
  const ct0 = Date.now(); const cutLen = await pg.evaluate(() => __sj.CUT.sh.reduce((a, q) => a + q.d, 0));
  /* чекаємо кінця сцени за часом, що їй належить: довжина + кадри понад 2,5 с (їх сцена не доганяє) + запас. 02.01.2027: раніше чекали рівно 45 с — у повній перевірці під навантаженням
     33 с з 45 пішли на кадри понад 2,5 с, сцена встигла лише 12 с зі своїх 16, і тест падав, хоча гра працювала як треба. Межа 180 с — щоб сцена, що тягнеться за кадрами, все одно впала */
  /* час і паузи — з годинника сторінки (CUT.t0, CUT.last): гра буває зависає на 15–20 с одним кадром (будує квартали), і поки кадр не закінчився, його ще немає в CUT.lost — додаємо поточний */
  for (let i = 0; i < 360; i++) { const q = await pg.evaluate(() => { const C = __sj.CUT, now = performance.now(); return { done: !C.on && [...document.querySelectorAll('#box button')].some(b => /Иду/.test(b.textContent)), run: C.on ? (now - C.t0) / 1000 - (C.lost || 0) - (C.held || 0) - Math.max(0, (now - C.last) / 1000 - 2.5) : 0 }; });
    if (q.done || q.run > cutLen + 8) break; await W(500); }
  /* кадри довші за 2,5 с (у тестовому Chrome бувають 4–7 с) сцена навмисно не доганяє — їх віднімаємо */
  /* 02.01.2027: і час, поки поверх сцени було меню (сцена чекає навмисно) — у шостій повній перевірці 70 с = 44 с довгих кадрів + 26 с, з них ~10 с не пояснені; тепер гра рахує CUT.held і назву меню */
  const cutR = await pg.evaluate(() => ({ real: __sj.CUT.real || 0, lost: __sj.CUT.lost || 0, held: __sj.CUT.held || 0, heldT: __sj.CUT.heldT || '' })); const cutReal = cutR.real - cutR.lost - cutR.held;
  chk(cutR.real > 0 && cutReal < cutLen + 4, 'кат-сцена «Прибытие» идёт по часам, а не по кадрам игры', 'сцена ' + cutLen + ' с, шла ' + cutR.real.toFixed(1) + ' с, з них кадри понад 2,5 с — ' + cutR.lost.toFixed(1) + ' с, меню поверх — ' + cutR.held.toFixed(1) + ' с' + (cutR.heldT ? ' («' + cutR.heldT + '»)' : ''));
  /* cut_cam: під меню звонка (крок гри стоїть) камера вже за героєм, а не на кадрі сцени в повітрі */
  { const cc = await pg.evaluate(() => { const P = __game.P.position, c = __game.cam.position; return { d: Math.hypot(c.x - P.x, c.z - P.z), dy: c.y - P.y, menu: document.getElementById('menu').classList.contains('on') }; });
    chk(cc.menu && cc.d < 12 && cc.dy > 0 && cc.dy < 9, 'во время звонка после сцены камера за героем, а не над майданом', 'до героя ' + cc.d.toFixed(1) + ' м, выше на ' + cc.dy.toFixed(1) + ' м'); }
  const call = await pg.evaluate(() => { const b = [...document.querySelectorAll('#box button')].find(b => /Иду/.test(b.textContent)); if (b) b.click(); return !!b });
  chk(call, 'после сцены звонит хозяйка, кнопка «Иду!»');
  await until(() => !__sj.CUT.on && !document.getElementById('menu').classList.contains('on'), 20000);
  /* після сцени гра довантажує квартали біля «Держпрома»; у тестовому Chrome телефона кадр буває довшим за 2,5 с, і камера ще стояла на останньому плані сцени (30 м угорі, 30.12).
     Чекаємо, доки камера повернеться до героя (до 15 с); якщо не повернулась — це той самий баг «камера висить над майданом» */
  const f0 = await pg.evaluate(() => __game.R.info.render.frame);
  await until(() => { const P = __game.P.position, c = __game.cam.position; return Math.hypot(c.x - P.x, c.z - P.z) < 12 && c.y - P.y > 0 && c.y - P.y < 9; }, 15000);
  await W(1000);
  const c1 = await pg.evaluate(F0 => { const P = __game.P, c = __game.cam.position; return { d: Math.hypot(c.x - P.position.x, c.z - P.position.z), dy: c.y - P.position.y, pd: Math.hypot(P.position.x - 155, P.position.z + 280), dbg: JSON.stringify({ frames: __game.R.info.render.frame - F0, cut: __sj.CUT.on, i: __sj.CUT.i, fc: window.__fc, menu: document.getElementById('menu').className, h2: (document.querySelector('#box h2') || {}).textContent, c: [c.x, c.y, c.z].map(Math.round), p: [P.position.x, P.position.y, P.position.z].map(Math.round), free: __adm.free, st: __game.S.sj && __game.S.sj.st }) } }, f0);
  chk(c1.d < 12 && c1.dy > 0 && c1.dy < 9, 'после звонка камера за героем, на обычной высоте', 'до героя ' + c1.d.toFixed(1) + ' м, выше на ' + c1.dy.toFixed(1) + ' м ' + c1.dbg);
  chk(c1.pd < 15, 'герой после звонка там же, у «Держпрома»', c1.pd.toFixed(1) + ' м');
  if (shots) await pg.screenshot({ path: path.join(shots, 'posle-zvonka' + (mob ? '-mob' : '') + '.png') });
  // 3. подъезд дома: двери на фасаде, зона «Ваш дом» доступна, вход работает, метка в подъезде меряется от улицы
  const d3 = await pg.evaluate(() => { const S = __game.S, h = S.home, G = __start.door(); const z = __game.Z.find(q => q.home); const DL = (window.__DOORL || []).filter(Boolean).map(d => Math.hypot(d.x - h.dx, d.z - h.dz)).sort((a, b) => a - b)[0];
    let parts = 0, box = new THREE.Box3(); if (G) { G.traverse(o => { if (o.isMesh) parts++ }); box.setFromObject(G) }
    return { G: !!(G && G.parent), parts, hgt: box.max.y - box.min.y, dDraw: DL, zd: z ? Math.hypot(z.x - h.dx, z.z - h.dz) : 99, zbl: z ? !!blocked(z.x, z.z, .3) : true, other: __game.Z.filter(q => q.door && Math.hypot(q.x - h.dx, q.z - h.dz) < 3).length } });
  chk(d3.G && d3.parts >= 10 && d3.hgt > 2.3, 'у дома настоящий вход: дверь в раме, ручка, домофон, козырёк, лампа', JSON.stringify(d3));
  chk(d3.dDraw < 1, 'вход дома совпадает с дверью на фасаде здания', d3.dDraw && d3.dDraw.toFixed(2) + ' м');
  chk(d3.zd < 1.5 && !d3.zbl, 'к зоне «Ваш дом» можно подойти (не в стене)', JSON.stringify(d3));
  chk(d3.other === 0, 'у своего входа нет второй зоны «Подъезд»');
  if (shots) { await pg.evaluate(() => { if (__sj.CUT.on) __sj.end(); closeMenu(); const h = __game.S.home; __game.view(h.dx + h.nx * 5, h.dz + h.nz * 5, Math.atan2(h.nx, h.nz), .15) }); await W(2500); await pg.screenshot({ path: path.join(shots, 'podezd' + (mob ? '-mob' : '') + '.png') }); }
  const d4 = await pg.evaluate(() => { const S = __game.S, h = S.home; __game.view(h.x, h.z); S.wp = { n: 'Тест', x: h.dx + 100, z: h.dz }; podEnter('in'); const inside = __start.met().on; return { inside, txt: document.getElementById('where').textContent } }).catch(e => ({ err: String(e) }));
  await W(1200);
  const d5 = await pg.evaluate(() => ({ on: __start.met().on, txt: document.getElementById('where').textContent, d: Math.round(__wpDist(__game.S.wp)) }));
  chk(d5.on, 'E у подъезда — герой в подъезде', JSON.stringify(d4));
  /* pod_facing (owl 30.12 «Заходишь в подъезд, лицом в сторону квартиры, а не в сторону выхода»): з вулиці — обличчям до дверей квартири, з квартири — до виходу (камера в приміщенні дивиться на −sin, −cos) */
  const fc = await pg.evaluate(() => { const Z = __game.Z, P = __game.P.position; const ap = Z.find(q => q.met && /^Квартира/.test(q.name)), ex = Z.find(q => q.met && /Выход на улицу/.test(q.name)); const dot = q => { const dx = q.x - P.x, dz = q.z - P.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(__start.yaw()) * dx - Math.cos(__start.yaw()) * dz) / l; };
    const a = { toApt: ap ? dot(ap) : null, toExit: ex ? dot(ex) : null }; podEnter('top'); const ap2 = Z.find(q => q.met && /^Квартира/.test(q.name)), ex2 = Z.find(q => q.met && /Выход на улицу/.test(q.name)); const P2 = __game.P.position;
    const d2 = q => { const dx = q.x - P2.x, dz = q.z - P2.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(__start.yaw()) * dx - Math.cos(__start.yaw()) * dz) / l; }; a.topApt = ap2 ? d2(ap2) : null; a.topExit = ex2 ? d2(ex2) : null; return a; });
  chk(fc.toApt > .7, 'с улицы в подъезд — герой лицом к лестнице и квартире, не к выходу', JSON.stringify(fc));
  chk(fc.topApt < -.3, 'из квартиры в подъезд — герой спиной к двери квартиры, лицом к лестнице вниз', JSON.stringify(fc));
  chk(d5.d > 90 && d5.d < 110, 'в подъезде расстояние до метки — от входа на улице', d5.d + ' м; ' + d5.txt);
  await pg.evaluate(() => { const M = __start.met(); if (M.on) metExit(M.ret); __game.S.wp = null });
  // 3б. магазин поручения: вывеска, двери, улица в цели (owl 29.12 «Оптимаркет? А как догадаться?»)
  const e3 = await pg.evaluate(() => { const S = __game.S; S.sj.st = 3; sjWp(); const q = __sj.shop(), G = window.__shopDoor && __shopDoor(); let parts = 0; if (G) G.traverse(o => { if (o.isMesh) parts++ });
    const all = __game.Z.filter(z => z.name && /^shop:(convenience|supermarket|bakery)$/.test(z.a || '')); const pick = all.filter(z => z.sg && !blocked(z.x, z.z, .3));
    return { q: q && { n: q.name, sg: q.sg, bl: !!blocked(q.x, q.z, .3), ad: q.ad }, goal: sjGoal(), wp: S.wp && S.wp.n, door: !!(G && G.parent), parts, dd: G && q ? Math.hypot(G.position.x - q.wx, G.position.z - q.wz) : 99, all: all.length, pick: pick.length } });
  chk(e3.q && e3.q.sg && !e3.q.bl, 'магазин поручения — с вывеской на стене и к нему можно подойти', JSON.stringify(e3.q));
  chk(e3.door && e3.parts >= 8 && e3.dd < .2, 'у магазина поручения двери под вывеской', JSON.stringify({ door: e3.door, parts: e3.parts, dd: e3.dd }));
  chk(e3.q && e3.goal.includes(e3.q.n) && (!e3.q.ad || e3.goal.includes(e3.q.ad)), 'в цели — название магазина и улица', e3.goal);
  chk(e3.pick >= 3, 'по карте хватает продуктовых с вывеской и входом (' + e3.pick + ' из ' + e3.all + ')');
  if (shots && e3.q) { await pg.evaluate(() => { if (__sj.CUT.on) __sj.end(); closeMenu(); const q = __sj.shop(); __game.view(q.wx + q.nx * 7, q.wz + q.nz * 7, Math.atan2(q.nx, q.nz), .1) }); await W(2500); await pg.screenshot({ path: path.join(shots, 'magazin' + (mob ? '-mob' : '') + '.png') }); }
  // 4. хозяйка и Тарас не пропадают
  await pg.evaluate(() => { const S = __game.S; S.sj.st = 4; });
  /* 02.01.2027: у повній перевірці тестовий Chrome замирав, і 60 с не вистачало, щоб хазяйка з'явилась (за 1,5 с потому вже була) — чекаємо до 180 с */
  const npcUp = await until(() => { if (__sj.CUT.on) __sj.end(); if (document.getElementById('menu').classList.contains('on')) closeMenu(); return !!__sj.SJ.npc }, 180000);
  chk(npcUp, 'хозяйка у подъезда появляется на 4-м шаге истории');
  const n1 = await pg.evaluate(() => { const SJ = __sj.SJ, P = __game.P; if (!SJ.npc) return { npc: false }; __game.view(SJ.npc.position.x + 80, SJ.npc.position.z); const pd = __game.PEDS.find(p => p.g === SJ.npc); if (pd) pd.ft = 999; return { npc: true } });
  await W(1500);
  const n2 = await pg.evaluate(() => { const SJ = __sj.SJ; return { npc: !!SJ.npc, inScene: !!(SJ.npc && SJ.npc.parent), inPeds: !!(SJ.npc && __game.PEDS.some(p => p.g === SJ.npc)), zone: __game.Z.some(q => q.sjn && /Ганна/.test(q.name)) } });
  chk(n1.npc && n2.inScene && n2.inPeds, 'хозяйка у подъезда не пропадает, когда герой ушёл', JSON.stringify(n2));
  chk(n2.zone, 'зона «Ганна Петрівна» есть, пока она стоит у подъезда');
  // 5. после 4 поручений — сразу следующая цель; Тарас на месте
  await pg.evaluate(() => { const S = __game.S, h = S.home; S.sj.st = 6; __game.view(h.x, h.z); __sj.talk(); });
  await W(400);
  const t0 = await pg.evaluate(() => { const b = [...document.querySelectorAll('#box button')].find(b => /Спасибо/.test(b.textContent)); if (b) b.click(); const S = __game.S; return { b: !!b, goal: sjGoal(), wp: S.wp && S.wp.n, wait: S.sj.trT - S.t } });
  chk(t0.b && t0.goal && t0.wp, 'после 4 поручений есть цель и метка', JSON.stringify(t0));
  chk(t0.wait <= 15, 'Тарас напишет через несколько минут, а не через 90 игровых', t0.wait.toFixed(1) + ' игровых мин');
  await until(() => { if (__sj.CUT.on) __sj.end(); if (document.getElementById('menu').classList.contains('on')) closeMenu(); return !!__sj.SJ.tar });
  const t1 = await pg.evaluate(() => { const SJ = __sj.SJ; if (!SJ.tar) return { tar: false }; __game.view(SJ.tar.position.x + 80, SJ.tar.position.z); const pd = __game.PEDS.find(p => p.g === SJ.tar); if (pd) pd.ft = 999; return { tar: true } });
  await W(1500);
  const t2 = await pg.evaluate(() => { const SJ = __sj.SJ; return { inScene: !!(SJ.tar && SJ.tar.parent), zone: __game.Z.some(q => q.sjn && q.name === 'Тарас') } });
  chk(t1.tar && t2.inScene && t2.zone, 'Тарас у фонтана не пропадает', JSON.stringify(t1) + JSON.stringify(t2) + JSON.stringify(await pg.evaluate(() => ({ sj: __game.S.sj, menu: document.getElementById('menu').className, apt: typeof APT !== 'undefined' && APT.on, met: __start.met().on, cut: __sj.CUT.on }))));
  // 6. жетоны «Альбома города» — не внутри фонтанов и постаментов
  await pg.evaluate(() => { const S = __game.S; S.eggs = {}; });
  const eg = await pg.evaluate(async () => { const out = []; for (const e of (window.__eggs ? __eggs() : [])) { __game.view(e[1], e[2]); await new Promise(r => setTimeout(r, 1200)); }
    /* спрайт (дим аварії, підпис) над жетоном: без камери в Raycaster eggFix падав на спуску в метро (29.12) */
    const sps = (window.__eggs ? __eggs() : []).map(e => { const s = new THREE.Sprite(new THREE.SpriteMaterial()); s.position.set(e[1], __game.groundH(e[1], e[2]) + 2, e[2]); __game.scene.add(s); return s; });
    try { return __eggFix(); } finally { for (const s of sps) __game.scene.remove(s); } });
  const badE = eg.filter(e => !e[1]);
  chk(eg.length >= 8 && !badE.length, 'жетоны «Альбома города» на свободном месте (' + eg.length + ')', badE.map(e => e[0]).join(', '));
  const dz = eg.find(e => e[0] === 'dzerk');
  if (dz) { const c = await pg.evaluate(() => { const o = (__game.D.lm || []).find(b => /Дзеркальний/.test(b.n)); return o && [o.x, o.z] }); chk(c && Math.hypot(dz[2] - c[0], dz[3] - c[1]) > 4, 'жетон у «Дзеркального струменя» не в ротонде', c && Math.hypot(dz[2] - c[0], dz[3] - c[1]).toFixed(1) + ' м от центра'); }
  if (g.errors.length) bad('ошибки страницы: ' + g.errors.slice(0, 3).join(' | '));
} catch (e) { bad('тест упал: ' + (e && e.message || e)); }
console.log(`start.mjs: ok ${ok}, находок ${found.length}`);
await g.browser.close(); srv.close();
process.exit(found.length ? 1 : 0);
