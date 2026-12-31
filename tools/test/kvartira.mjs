// Квартира героя (30.12, owl: «саму квартиру оставляем ту же самую, но делаем интерьер более детальным»; образец — 5 фото квартиры owl).
//   Знімки з тих самих точок, що й фото власника (вдень і ввечері), і перевірки:
//   kv_build    — квартира будується без помилок, у ній є кіт на дивані, шафа-купе з дзеркалами, дзеркало у ванній;
//   kv_mirror   — відбиття (шафа-купе, ванна) малюються лише коли герой поруч (≤ 3,2 м і дзеркало в полі зору), далі — вимкнені (не вантажать телефон);
//   kv_window   — за вікнами — знімок справжнього міста з місця будинку на висоті поверху героя: не порожній, не однотонний; квадрати біля дому не вивантажуються, поки герой у квартирі;
//   kv_light    — день і вечір різні: увечері горять люстра й точкові світильники, вдень — світло з вікна;
//   kv_tris     — у квартирі в кадрі (разом із відбиттями) не більше 350 тис. трикутників на ПК і 250 тис. на телефоні;
//   kv_cat      — кіт лежить на сидінні дивана: не висить і не в дивані;
//   kv_plan     — кімнати за техпаспортом (owl 30.12, plan.jpg): кімната 3,08×5,30 (±6 см), кухня, санвузол, прихожа з коморою — площі за зонами, висота 2,65;
//   kv_chairs   — стіл зі стільцями в куті кухні, кожен стілець дивиться на стіл (owl 30.12: «Стулья развернуты почему-то»);
//   kv_walk     — від входу можна дійти в кімнату, на кухню до холодильника, у санвузол до душу, до шафи-купе й на балкон (owl 30.12: «Шкаф купе преграждает дверь»);
//   kv_labels   — напис і дія квартири — лише в тій самій кімнаті й ближче 1,6 м (owl 30.12: «Холодильник» висів у прихожій);
//   kv_cam      — камера (15 см позаду голови) не заходить у меблі, двері й стіни (owl 30.12: біла смуга через екран — профіль шафи-купе впритул до камери);
//   kv_face     — обличчя героя в дзеркалі не чорне ввечері (owl 30.12: «лицо героя вблизи — чёрное пятно»);
//   kv_bath     — також санвузол за фото owl 31.12: кабіна в ніші за пілястрою (виступає не більше 15 см), бойлер праворуч на її лінії, унітаз ближче до дверей; полотно дверей санвузла біля стіни
//   kv_items    — кожен предмет на своїй стіні / в куті, як на фото owl (owl 31.12: «зеркало ушло на другую сторону комнаты», «Образцы же есть, почему не следуешь ему?»);
//   kv_frame    — у кадрах фото owl з тих самих місць видно те саме: санвузол від дверей — тумба, кабіна, бойлер, унітаз; передпокій — шафа-купе, вхідні двері, вимикач, вентрешітка (owl 31.12 через координатора: «в кадре нет унитаза»);
//   kv_door_lit — вхідні двері не чорні, коли ввімкнене дзеркало шафи-купе (Lambert рахував світло по 4 вершинах полотна);
//   kv_lamp     — лампа-куля над кухонним столом і видна в кадрі кухні, як на фото (owl 31.12: «лампа куда-то делась над столом»).
//   node tools/test/kvartira.mjs [--mob] [--shots DIR] [--only-shots]   Код виходу: 0 — усе гаразд; 1 — знахідки; 2 — браузер не запустився.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), mob = argv.includes('--mob'), shots = arg('--shots', null), onlyShots = argv.includes('--only-shots');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-kv-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const found = []; let ok = 0; const chk = (c, why, info) => { if (c) { ok++; console.log('  ✓ ' + why) } else { found.push(why); console.log('  ✗ ' + why + (info ? ' — ' + info : '')) } };
let g; try { g = await openGame(url, { query: '?nofree', viewport: mob ? { width: 390, height: 844 } : shots ? { width: 640, height: 900 } : { width: 1000, height: 700 }, userAgent: mob ? IPH : null, isMobile: mob }); }
catch (e) { console.log('браузер не запустився: ' + e.message); process.exit(2); }
const pg = g.page, W = ms => pg.waitForTimeout(ms);
/* точки зйомки — як фото власника (локальні координати плану техпаспорта, м): [назва, x, z, yaw, pitch] */
const VIEWS = [['komnata-okno-divan', 1.9, 4.5, .25, .1], ['komnata-shkaf-tv', 1.2, .5, Math.PI + .2, .1], ['kuhnya', 3.55, 1.75, -.5, .1], ['prihozhaya', 4.3, 4.15, -2.47, .1], ['sanuzel', 5.15, 3.72, -.04, .42], ['sanuzel-zerkalo', 4.85, 2.75, 2.1, 0]];
try {
  console.log('kvartira.mjs (' + (mob ? 'телефон' : 'ПК') + ')');
  await pg.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); if (!__game.S.home) setHome(__start.def()); begin(null, 'derzh'); closeMenu();
    const h = __game.S.home, P = __game.P; P.position.set(h.dx + h.nx * 1.5, TH(h.dx + h.nx * 1.5, h.dz + h.nz * 1.5), h.dz + h.nz * 1.5) });
  await W(4000);
  await pg.evaluate(() => { enterApt(); });
  /* первые кадры в квартире — сборка шейдеров (в программной графике браузера теста до 20 с) */
  const frames = async n => { for (let i = 0; i < n; i++) await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))) };
  await W(2500); await frames(4);
  const setT = (hh) => pg.evaluate((hh) => { const S = __game.S; S.t = Math.floor(S.t / 1440) * 1440 + hh * 60; if (typeof applyLighting === 'function') applyLighting(); if (window.__kv && __kv.relight) __kv.relight(true) }, hh);
  const look = (v) => pg.evaluate(([n, x, z, y, p]) => { const A = window.__apt, K = A.K || 1, P = __game.P; P.position.set(A.AX + x * K, A.y, A.AZ + z * K); __start.look(y, p) }, v);
  if (shots) { fs.mkdirSync(shots, { recursive: true });
    /* для снимков — без интерфейса: тревога, подсказки и кнопки закрывали кадр */
    await pg.evaluate(() => { try { const A = __game.ALERT; A.next = 1e12; A.on = false } catch (e) {} try { TUT.on = false } catch (e) {} const st = document.createElement('style'); st.textContent = 'body>*:not(canvas){visibility:hidden!important}'; document.head.appendChild(st); const cs = [...document.querySelectorAll('canvas')], big = cs.reduce((a, c) => c.width * c.height > a.width * a.height ? c : a, cs[0]); cs.forEach(c => { if (c !== big) c.style.visibility = 'hidden' }) });
    for (const [hh, tag] of [[13, 'den'], [20, 'vecher']]) { await setT(hh); await W(800); await frames(3);
      for (const v of VIEWS) { await look(v); await W(1800); await pg.screenshot({ timeout: 240000, path: path.join(shots, v[0] + '-' + tag + (mob ? '-mob' : '') + '.png') }); console.log('  снимок ' + v[0] + '-' + tag) } } }
  if (!onlyShots) {
    await setT(13); await W(600);
    const b = await pg.evaluate(() => { const A = window.__apt, K = window.__kv; return { kv: !!K, cat: !!(K && K.cat), mirrors: K && K.mirrors ? K.mirrors.length : 0, win: !!(K && K.win) } });
    chk(b.kv && b.mirrors >= 2 && b.win, 'квартира: шафа-купе й дзеркало ванної з відбиттям, вид з вікна (' + b.mirrors + ' дзеркал)', JSON.stringify(b));
    // kv_mirror: далеко — вимкнено, поруч і дивимось — увімкнено
    const mir = [];
    for (const [n, x, z, y, need] of [['кухня, дзеркала за спиною', 5.0, .9, 0, 0], ['кімната біля вікна', .8, .8, 0, 0], ['передпокій, перед шафою-купе', 4.9, 4.8, -Math.PI / 2, 'hall'], ['ванна, перед дзеркалом', 5.0, 3.0, Math.PI / 2, 'bath'], ['ванна, з дверного прорізу (кадр фото owl)', 5.0, 3.9, .8, 'bath']]) {
      await look([n, x, z, y, 0]); await W(700); await frames(3);
      const r = await pg.evaluate(() => window.__kv.mirrors.map(m => ({ n: m.name, on: m.on, renders: m.renders })));
      await frames(2); const r2 = await pg.evaluate(() => window.__kv.mirrors.map(m => ({ n: m.name, on: m.on, renders: m.renders })));
      const on = r2.filter((q, i) => q.on && q.renders > r[i].renders).map(q => q.n), off = r2.filter((q, i) => !q.on && q.renders === r[i].renders).map(q => q.n);
      mir.push({ n, on, off, need }); }
    const bad = mir.filter(m => m.need ? !m.on.includes(m.need) || m.on.length > 1 : m.on.length);
    chk(!bad.length, 'відбиття лише поруч із дзеркалом (кухня й кімната — 0 дзеркал, передпокій — шафа-купе, ванна — дзеркало)', JSON.stringify(bad));
    // kv_window
    const w = await pg.evaluate(() => { const K = window.__kv, h = __game.S.home; const px = K.winPixels(); let s = 0, s2 = 0, n = 0, dif = new Set(); for (let i = 0; i < px.length; i += 4) { const l = (px[i] + px[i + 1] + px[i + 2]) / 3; s += l; s2 += l * l; n++; dif.add(px[i] >> 4 << 8 | px[i + 1] >> 4 << 4 | px[i + 2] >> 4) }
      const m = s / n, sd = Math.sqrt(Math.max(0, s2 / n - m * m)); return { m: +m.toFixed(1), sd: +sd.toFixed(1), cols: dif.size, from: K.win.from, home: [h.dx, h.dz], fl: h.fl, tiles: K.tilesNear() } });
    chk(w.sd > 12 && w.cols > 60, 'вид из окна — снимок города, не однотонный (σ ' + w.sd + ', цветов ' + w.cols + ')', JSON.stringify(w));
    const dh = w.from ? Math.hypot(w.from[0] - w.home[0], w.from[2] - w.home[1]) : 99;
    chk(w.from && dh < 6 && w.from[1] - w.from[3] > 3 * ((w.fl || 4) - 1) + .5 && w.from[1] - w.from[3] < 3.3 * (w.fl || 4) + 2, 'вид из окна — с места дома на высоте ' + (w.fl || 4) + '-го этажа', JSON.stringify(w.from) + ' дім ' + JSON.stringify(w.home));
    chk(w.tiles && w.tiles.built > 0 && w.tiles.dropped === 0, 'квадраты у дома не выгружаются, пока герой в квартире', JSON.stringify(w.tiles));
    // kv_light
    const L = {}; for (const hh of [13, 21]) { await setT(hh); await W(700); L[hh] = await pg.evaluate(() => window.__kv.lightState()) }
    chk(L[21].lamps > L[13].lamps + .5 && L[13].window > L[21].window + .3, 'свет днём и вечером разный (люстра вечером, окно днём)', JSON.stringify(L));
    // kv_tris
    await setT(13); let tmax = 0;
    for (const v of VIEWS) { await look(v); await W(900); const t = await pg.evaluate(() => { const r = __game.R || window.R; return (r && r.info.render.triangles) || 0 }); tmax = Math.max(tmax, t) }
    const TM = mob ? 250000 : 350000; chk(tmax > 0 && tmax <= TM, 'треугольников в квартире ≤ ' + TM + ' (максимум ' + tmax + ')');
    // kv_cat
    const c = await pg.evaluate(() => window.__kv.catCheck());
    chk(c && c.ok, 'кот на диване: стоит на сиденье, не висит и не в диване', JSON.stringify(c));
    // kv_plan: площади зон по сетке 5 см (без стен и их толщины), высота потолка
    const pl = await pg.evaluate(() => { const A = window.__apt, Kp = window.__kvp, a = {}, st = .05; const inWall = (x, z) => A.SEG.some(s => s[4] >= .1 && segD(x, z, s[0], s[1], s[2], s[3])[0] < s[4] / 2);
      for (let x = st / 2; x < Kp.OW; x += st) for (let z = st / 2; z < Kp.OD; z += st) { const q = kvZone(x, z); if (q === 'out' || x < .06 || z < .06 || x > Kp.OW - .06 || z > Kp.OD - .06 || inWall(x, z)) continue; a[q] = (a[q] || 0) + st * st }
      for (const k in a) a[k] = +a[k].toFixed(2); let rw = 0, rl = 0; for (let x = .06; x < Kp.XL; x += .01) if (!inWall(x, 2)) rw += .01; for (let z = .06; z < Kp.OD; z += .01) if (!inWall(1, z) && z < Kp.OD - .06) rl += .01; return { a, rw: +rw.toFixed(2), rl: +rl.toFixed(2), H: A.H } });
    chk(Math.abs(pl.rl - 5.30) < .07 && Math.abs(pl.rw - 3.08) < .07 && Math.abs(pl.a.room - 16.3) < .8 && Math.abs(pl.a.kit - 6.6) < .9 && Math.abs(pl.a.bath - 3.2) < .5 && Math.abs(pl.a.hall - 5.6) < 1.0 && Math.abs(pl.H - 2.65) < .01,
      'планировка по техпаспорту: комната ' + pl.rw + '×' + pl.rl + ' м, площади ' + JSON.stringify(pl.a) + ', потолок ' + pl.H, JSON.stringify(pl));
    // kv_chairs
    const ch = await pg.evaluate(() => { const K = window.__kv, t = K.table, Kp = window.__kvp; return { corner: [+(t.x - Kp.XL - .07).toFixed(2), +(t.z - .06).toFixed(2)], dots: K.chairs.map(g => { const fx = -Math.sin(g.rotation.y), fz = -Math.cos(g.rotation.y), dx = t.x - g.position.x, dz = t.z - g.position.z, d = Math.hypot(dx, dz); return +((fx * dx + fz * dz) / d).toFixed(2) }) } });
    chk(ch.dots.length >= 2 && ch.dots.every(d => d > .8) && ch.corner[0] < .75 && ch.corner[1] < .75, 'стол со стульями в углу кухни, стулья лицом к столу', JSON.stringify(ch));
    // стулья вплотную к столу, как на фото (owl 31.12: «Стулья тут точно ок?»): центр стула не дальше радиуса стола + 15 см
    const cd = await pg.evaluate(() => { const K = window.__kv, t = K.table; return K.chairs.map(g => +Math.hypot(g.position.x - t.x, g.position.z - t.z).toFixed(2)) });
    chk(cd.length >= 2 && cd.every(d => d >= .4 && d <= .6), 'стулья вплотную к столу (от центра стола .40–.60 м)', JSON.stringify(cd));
    // kv_items: предметы на своих стенах и в своих углах, как на фото owl
    const it = await pg.evaluate(() => { const K = window.__kv, Kp = window.__kvp, I = {}; for (const q of K.items) I[q.n] = q; const bad = [], need = (n, zone, f, why) => { const q = I[n]; if (!q) { bad.push(n + ': нет'); return } if (kvZone(q.x, q.z) !== zone) bad.push(n + ': не в ' + zone); else if (!f(q)) bad.push(n + ': ' + why + ' (' + q.x.toFixed(2) + ', ' + q.z.toFixed(2) + ')') };
      const XL = Kp.XL, OW = Kp.OW, OD = Kp.OD;
      need('диван', 'room', q => q.x < 1.2 && q.z > 2 && q.z < 4.6, 'у левой стены посередине');
      need('ковёр', 'room', q => I['диван'] && Math.abs(q.z - I['диван'].z) < .6 && q.x > 1 && q.x < 2.2, 'перед диваном');
      need('стол письменный', 'room', q => q.x > XL - .7 && q.z < 1.6, 'у правой стены у окна');
      need('зеркало напольное', 'room', q => q.x > XL / 2 && q.z < 1.0 && I['стол письменный'] && q.x < I['стол письменный'].x, 'у окна рядом со столом, правая половина');
      need('комод', 'room', q => q.x > XL - .7 && q.z > 1.6 && q.z < 3.4, 'у правой стены за столом');
      need('телевизор', 'room', q => q.x > XL - .4 && I['комод'] && Math.abs(q.z - I['комод'].z) < .3, 'на правой стене над комодом');
      need('шкаф', 'room', q => q.z > OD - .9 && q.x < XL / 2, 'у задней стены в левом углу');
      need('вешалка', 'room', q => q.z > OD - .6 && I['шкаф'] && q.x > I['шкаф'].x + .8 && q.x < XL - .2, 'у задней стены между шкафом и дверью');
      need('люстра', 'room', q => Math.abs(q.x - XL / 2) < .4 && q.z > 2 && q.z < 3.3, 'по центру потолка');
      need('кондиционер', 'room', q => q.x > XL - .4 && q.z < 1.2, 'на правой стене у окна');
      need('стол кухонный', 'kit', q => q.x < XL + .8 && q.z < 1.0, 'в углу у окна');
      need('плита', 'kit', q => q.x > OW - .8 && I['мойка'] && q.z < I['мойка'].z, 'у правой стены, ближе к окну, чем мойка');
      need('мойка', 'kit', q => q.x > OW - .8, 'у правой стены');
      need('холодильник', 'kit', () => true, '');
      need('шкаф-купе', 'hall', q => q.x > Kp.SX, 'в нише кладовки');
      need('входная дверь', 'hall', q => q.z >= OD - .01 && Kp.SX - Kp.EDX[1] < .4 && Kp.EDX[0] > XL + .8, 'на задней стене рядом со шкафом-купе');
      need('тумба с раковиной', 'bath', q => q.x < Kp.CX + .5, 'у левой стены');
      need('душ', 'bath', q => q.z < Kp.BZ - .6, 'в нише у задней стены');
      { const sh = K.shower; if (!sh) bad.push('душ: нет размеров кабины'); else { if (sh.x0 < Kp.PX - .01 || sh.z0 > Kp.KZ + .1) bad.push('душ: кабина не в нише у задней стены за пилястрой'); if (sh.z1 - (Kp.PZ + .06) > .15) bad.push('душ: кабина выступает из ниши на ' + (sh.z1 - Kp.PZ - .06).toFixed(2) + ' м (на фото посажена глубже)');
        const bo = I['бойлер'], un = I['унитаз']; if (bo && (bo.x < sh.x1 || bo.z > sh.z1 + .15)) bad.push('бойлер: не справа от кабины на её линии'); if (bo && un && un.z < bo.z + .4) bad.push('унитаз: должен стоять ближе к двери, чем бойлер'); } }
      for (const c of K.casings || []) if (c[3] - c[2] > 1 && Math.min(c[1] - c[0], c[5] - c[4]) < .05 && Math.max(c[1] - c[0], c[5] - c[4]) > .12) bad.push('наличник двери шире 12 см (' + c.map(v => v.toFixed(2)).join(', ') + ') — дерево на плитке у двери санузла');
      { const bl = K.bathLeaf; if (!bl || Math.abs(bl[3] - bl[1]) > .2 || bl[2] > bl[0]) bad.push('дверь в санузел: полотно должно лежать у стены, а не стоять посреди прихожей перед шкафом-купе'); }
      need('бойлер', 'bath', q => I['душ'] && q.x > I['душ'].x, 'справа от душа');
      need('унитаз', 'bath', q => q.x > OW - .5, 'у правой стены');
      const lf = K.roomLeaf; if (!lf || lf[0] < XL || lf[2] < XL) bad.push('дверь в комнату: полотно должно открываться в прихожую'); else if (lf[1] < (Kp.RDZ[0] + Kp.RDZ[1]) / 2 || lf[2] - lf[0] < .6 || Math.abs(lf[3] - lf[1]) > .15 || lf[2] > Kp.EDX[0] - .2) bad.push('дверь в комнату: петли со стороны входной двери, полотно открыто в прихожую под прямым углом и не доходит до входной двери (фото owl: в зеркалах купе справа от проёма открытое полотно)'); return bad });
    chk(!it.length, 'каждый предмет на своей стене и в своём углу, как на фото', JSON.stringify(it));
    // kv_lamp: шар над столом и виден в кадре кухни
    const lp = await pg.evaluate(async () => { const K = window.__kv, A = window.__apt, t = K.table, l = K.items.find(q => q.n === 'лампа'), P = __game.P, cam = __game.cam; if (!l) return { err: 'нет лампы' }; const over = Math.hypot(l.x - t.x, l.z - t.z) < .1 && l.y > 1.6 && l.y < 2.2;
      const p0 = P.position.clone(), r0 = P.rotation.y; P.position.set(A.AX + 3.55, A.y, A.AZ + 1.75); __start.look(-.5, .1); P.rotation.y = -.5 + Math.PI; for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r)); cam.updateMatrixWorld(); const v = new THREE.Vector3(A.AX + l.x, A.y + l.y, A.AZ + l.z).project(cam); P.position.copy(p0); P.rotation.y = r0; return { over, ndc: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] } });
    chk(lp.over && Math.abs(lp.ndc[0]) < .9 && Math.abs(lp.ndc[1]) < .9 && lp.ndc[2] < 1, 'лампа-шар над кухонным столом и видна в кадре кухни', JSON.stringify(lp));
    // kv_frame: кадры фото owl — с тех же мест в кадре те же предметы (портретный экран 640×900, угол обзора как в квартире)
    const fr = await pg.evaluate(async (views) => { const K = window.__kv, A = window.__apt, P = __game.P, cam = __game.cam, out = {}; const p0 = P.position.clone(), r0 = P.rotation.y;
      const pt = n => { if (n === 'шкаф-купе') { const w = K.wardrobe; return [w.x0, 1.3, (w.z0 + w.z1) / 2] } if (n === 'зеркало') { const m = K.mirrors.find(q => q.name === 'bath').m; return [m.position.x, m.position.y, m.position.z] } const q = K.items.find(o => o.n === n); return q ? [q.x, q.y != null ? q.y : 1.0, q.z] : null };
      for (const [v, names] of [['prihozhaya', ['шкаф-купе', 'входная дверь', 'выключатель', 'вентрешётка']], ['sanuzel', ['тумба с раковиной', 'душ', 'бойлер', 'унитаз']], ['sanuzel-zerkalo', ['зеркало']]]) { const w = views.find(q => q[0] === v); P.position.set(A.AX + w[1], A.y, A.AZ + w[2]); __start.look(w[3], w[4]); P.rotation.y = w[3] + Math.PI; for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));
        const c = cam.clone(); c.aspect = 640 / 900; c.fov = Math.max(70, Math.min(100, 2 * Math.atan(Math.tan(.8) / c.aspect) * 57.3)); c.updateProjectionMatrix(); c.updateMatrixWorld();
        out[v] = names.map(n => { const p = pt(n); if (!p) return [n, 'нет']; const q = new THREE.Vector3(A.AX + p[0], A.y + p[1], A.AZ + p[2]).project(c); return [n, +q.x.toFixed(2), +q.y.toFixed(2), Math.abs(q.x) < .97 && Math.abs(q.y) < .97 && q.z < 1] }) }
      P.position.copy(p0); P.rotation.y = r0; return out }, VIEWS);
    const frBad = Object.entries(fr).flatMap(([v, a]) => a.filter(q => q[3] !== true).map(q => v + ': ' + q[0]));
    chk(!frBad.length, 'кадры как на фото owl: санузел от двери — тумба, кабина, бойлер, унитаз; зеркало с подсветкой; прихожая — купе, входная дверь, выключатель, вентрешётка', JSON.stringify(frBad.length ? fr : frBad));
    // kv_door_lit: входная дверь не чёрная вечером, когда рядом включено зеркало шкафа-купе (Lambert считал свет по 4 вершинам полотна — дверь чернела)
    await setT(20); await W(600);
    const dl = await pg.evaluate(async () => { const K = window.__kv, A = window.__apt, P = __game.P, cam = __game.cam, R = __game.R, out = []; const p0 = P.position.clone(), r0 = P.rotation.y; const d = K.items.find(o => o.n === 'входная дверь');
      for (const [x, z, y, p] of [[4.3, 4.15, -2.47, .1], [4.3, 4.15, -2.3, .1], [4.15, 4.12, -2.3, -.1], [4.0, 4.08, -2.35, .1]]) { P.position.set(A.AX + x, A.y, A.AZ + z); __start.look(y, p); P.rotation.y = y + Math.PI; for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));
        const px = await new Promise(res => requestAnimationFrame(() => { const cv = R.domElement, q = new THREE.Vector3(A.AX + d.x - .2, A.y + 1.25, A.AZ + d.z - .1).project(cam), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const g = c2.getContext('2d'); g.drawImage(cv, 0, 0); const sx = Math.round((q.x + 1) / 2 * cv.width), sy = Math.round((1 - q.y) / 2 * cv.height); const im = g.getImageData(Math.max(0, sx - 4), Math.max(0, sy - 4), 9, 9).data; let s = 0; for (let i = 0; i < im.length; i += 4) s += (im[i] + im[i + 1] + im[i + 2]) / 3; res([+(s / (im.length / 4)).toFixed(0), +q.x.toFixed(2), +q.y.toFixed(2)]) }));
        out.push([x, z, y, K.mirrors.find(m => m.name === 'hall').on, ...px]) }
      P.position.copy(p0); P.rotation.y = r0; return out });
    chk(dl.every(q => Math.abs(q[5]) > 1 || Math.abs(q[6]) > 1 || q[4] > 45), 'входная дверь освещена вечером и при включённом зеркале шкафа-купе (яркость полотна > 45)', JSON.stringify(dl));
    await setT(13); await W(400);
    // kv_walk + kv_labels: обход сетки 10 см от входа радиусом героя; из каждой клетки — какую надпись квартиры видит герой
    const wk = await pg.evaluate(() => { const A = window.__apt, Kp = window.__kvp, P = __game.P, st = .1, key = (i, j) => i + ',' + j, sp = Kp.SPAWN;
      const ok = (x, z) => !blocked(A.AX + x, A.AZ + z, .3); let s0 = null; for (let r = 0; r < 4 && !s0; r++) for (let di = -r; di <= r && !s0; di++) for (let dj = -r; dj <= r && !s0; dj++) { const a = Math.round(sp[0] / st) + di, b = Math.round(sp[1] / st) + dj; if (ok(a * st, b * st)) s0 = [a, b] } if (!s0) return { n: 0, miss: ['вход: герой заперт'], bad: [], nb: 0, unreached: [] }; const seen = new Set([key(...s0)]), q = [s0];
      while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = key(a, b); if (seen.has(k) || a < -2 || a > 70 || b < -12 || b > 60) continue; if (!ok(a * st, b * st)) continue; seen.add(k); q.push([a, b]) } }
      const cells = [...seen].map(k => k.split(',').map(v => +v * st)); const near = (x, z, d) => cells.some(c => Math.hypot(c[0] - x, c[1] - z) < d);
      const goals = { 'комната у дивана': [1.4, 3.4], 'кухня у холодильника': [4.36, 1.45], 'санузел у душа': [5.1, 3.3], 'у шкафа-купе': [5.3, 4.8], 'балкон': [.9, -.3], 'у шкафа в комнате': [1.4, 4.5] };
      const miss = Object.entries(goals).filter(([, [x, z]]) => !near(x, z, .25)).map(([n]) => n);
      const pos0 = P.position.clone(), bad = [], hit = {}; for (let n = 0; n < cells.length; n += 3) { const [x, z] = cells[n]; P.position.set(A.AX + x, A.y, A.AZ + z); const zz = nearest(__game.Z, 3.2, spZ); if (!zz || !zz.apt) continue; hit[zz.name] = 1; const zx = zz.x - A.AX, zq = zz.z - A.AZ; if (kvZone(x, z) !== kvZone(zx, zq) || Math.hypot(x - zx, z - zq) > 1.6) bad.push([zz.name, +x.toFixed(1), +z.toFixed(1)]) }
      P.position.copy(pos0); const names = __game.Z.filter(q => q.apt).map(q => q.name); return { n: cells.length, miss, bad: bad.slice(0, 5), nb: bad.length, unreached: names.filter(n => !hit[n]) } });
    chk(!wk.miss.length, 'от входа можно дойти в комнату, на кухню, в санузел, к шкафам и на балкон (' + wk.n + ' клеток)', JSON.stringify(wk.miss));
    chk(!wk.nb && !wk.unreached.length, 'надписи квартиры — только в своей комнате и ближе 1,6 м, каждую можно выбрать', JSON.stringify(wk));
    // kv_cam: у стен и мебели, спиной к ним — камера не внутри и не впритык (≥ 10 см до поверхности)
    const cm = await pg.evaluate(async () => { const A = window.__apt, P = __game.P, out = []; /* [x, z, куда смотрит препятствие]: герой стоит вплотную, камера позади — в сторону шкафа-купе, двери санузла, входной двери, холодильника, стены, шкафа, стола, унитаза, кухни, дивана */const pts = [[5.42, 4.75, -Math.PI / 2], [5.3, 4.3, Math.PI / 2], [4.93, 5.12, Math.PI], [4.36, 1.52, Math.PI], [3.46, 2.9, Math.PI / 2], [1.0, 4.52, Math.PI], [2.28, 1.0, -Math.PI / 2], [5.38, 3.2, -Math.PI / 2], [5.34, 1.0, -Math.PI / 2], [1.26, 3.3, Math.PI / 2]];
      for (const [x, z, y] of pts) { if (blocked(A.AX + x, A.AZ + z, .3)) { out.push({ x, z, skip: 1 }); continue } P.position.set(A.AX + x, A.y, A.AZ + z); __start.look(y + Math.PI, 0); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const c = __game.cam || window.cam, lx = c.position.x - A.AX, lz = c.position.z - A.AZ; let d = 9; for (const s of A.SEG) d = Math.min(d, segD(lx, lz, s[0], s[1], s[2], s[3])[0] - s[4] / 2); out.push({ x, z, d: +d.toFixed(3) }) } return out });
    const cbad = cm.filter(q => !q.skip && q.d < .1); chk(!cbad.length && cm.filter(q => !q.skip).length >= 6, 'камера не заходит в мебель и двери (min ' + Math.min(...cm.filter(q => !q.skip).map(q => q.d)) + ' м)', JSON.stringify(cbad.length ? cbad : cm));
    // kv_face: вечером перед шкафом-купе лицо героя в отражении не чёрное
    await setT(21); await W(500);
    const fc = await pg.evaluate(async () => { const A = window.__apt, P = __game.P, K = window.__kv; P.position.set(A.AX + 5.25, A.y, A.AZ + 4.8); __start.look(-Math.PI / 2, 0); P.rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));
      const M = K.mirrors.find(m => m.name === 'hall'); if (!M || !M.rt) return { err: 'нет зеркала' }; const R_ = __game.R || window.R, w = M.rt.width, h = M.rt.height, px = new Uint8Array(4 * w * h); R_.readRenderTargetPixels(M.rt, 0, 0, w, h, px);
      P.updateMatrixWorld(); const hb = new THREE.Box3().setFromObject(P), hd = new THREE.Vector3(P.position.x + .1, hb.max.y - .25, P.position.z).project(M.vc); const u = (hd.x + 1) / 2, t = (hd.y + 1) / 2;
      const L = []; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = Math.round(u * w) + dx, Y = Math.round(t * h) + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = 4 * (Y * w + X); L.push((px[i] + px[i + 1] + px[i + 2]) / 3) } L.sort((x, y) => x - y); return { lum: L.length ? +L[L.length >> 1].toFixed(1) : -1, uv: [+u.toFixed(2), +t.toFixed(2)], on: M.on } });
    chk(fc.lum > 70, 'лицо героя в зеркале вечером не чёрное (яркость ' + fc.lum + ')', JSON.stringify(fc));
  }
  const errs = g.errors.filter(e => !/favicon/.test(e)); chk(!errs.length, 'без ошибок страницы', errs.slice(0, 3).join(' | '));
} catch (e) { found.push('ошибка: ' + e.message); console.log('  ✗ ' + e.message) }
console.log(`kvartira.mjs: ${ok} проверок прошли, ${found.length} находок`);
await g.browser.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(found.length ? 1 : 0);
