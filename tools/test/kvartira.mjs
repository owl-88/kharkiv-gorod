// Квартира героя (30.12, owl: «саму квартиру оставляем ту же самую, но делаем интерьер более детальным»; образец — 5 фото квартиры owl).
//   Знімки з тих самих точок, що й фото власника (вдень і ввечері), і перевірки:
//   kv_build    — квартира будується без помилок, у ній є кіт на дивані, шафа-купе з дзеркалами, дзеркало у ванній;
//   kv_mirror   — відбиття (шафа-купе, ванна) малюються лише коли герой поруч (≤ 3,2 м і дзеркало в полі зору), далі — вимкнені (не вантажать телефон);
//   kv_window   — за вікнами — знімок справжнього міста з місця будинку на висоті поверху героя: не порожній, не однотонний; квадрати біля дому не вивантажуються, поки герой у квартирі;
//   kv_light    — день і вечір різні: увечері горять люстра й точкові світильники, вдень — світло з вікна;
//   kv_tris     — у квартирі в кадрі (разом із відбиттями) не більше 350 тис. трикутників на ПК і 250 тис. на телефоні;
//   kv_cat      — кіт лежить на сидінні дивана: не висить і не в дивані.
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
/* точки зйомки — як фото власника (локальні координати плану 6,6×5,4 м, до масштабу K): [назва, x, z, yaw, pitch] */
const VIEWS = [['komnata-okno-divan', 2.05, 4.55, .25, .1], ['komnata-shkaf-tv', 1.3, .45, Math.PI + .2, .1], ['kuhnya', 4.05, 2.6, -.35, .1], ['prihozhaya', 4.8, 3.3, Math.PI - .45, .1], ['sanuzel', 5.2, 4.3, -.5, .14]];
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
    for (const [n, x, z, y, need] of [['кухня, дзеркала за спиною', 5.4, .9, 0, 0], ['кімната біля вікна', .8, .8, 0, 0], ['передпокій, перед шафою-купе', 4.7, 4.75, Math.PI / 2, 'hall'], ['ванна, перед дзеркалом', 5.5, 3.75, 0, 'bath']]) {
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
  }
  const errs = g.errors.filter(e => !/favicon/.test(e)); chk(!errs.length, 'без ошибок страницы', errs.slice(0, 3).join(' | '));
} catch (e) { found.push('ошибка: ' + e.message); console.log('  ✗ ' + e.message) }
console.log(`kvartira.mjs: ${ok} проверок прошли, ${found.length} находок`);
await g.browser.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(found.length ? 1 : 0);
