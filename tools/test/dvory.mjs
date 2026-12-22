#!/usr/bin/env node
/* Автотест дворів (src/js/07e-dvory.js): коти, бабусі біля підʼїздів, вулична торгівля.
   node tools/test/dvory.mjs [--repo .] [--out /tmp/dvory]   (ті самі змінні CHROME, THREE_JS, PLAYWRIGHT_CORE, що й predeploy.mjs)
   1. ПК і телефон (Android UA): скільки розставлено і скільки показано поруч; помилки сторінки.
   2. Коти 90 с гри з героєм, що бігає повз: жоден кіт не заходить у будинок, на дорогу чи парковку; від бігу впритул — тікає.
   3. Ціна: трикутники й виклики малювання в трьох місцях (двір, торгівля, старт) з дворами і з ?nodvory; трикутників котів не більше ліміту.
   Код виходу 0 — усе добре, 1 — є порушення. Звіт: OUT/dvory.json і dvory.md */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve, loadPlaywright, findChrome } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '..', '..'))), out = path.resolve(arg('--out', path.join(os.tmpdir(), 'dvory')));
fs.mkdirSync(out, { recursive: true });
// свіжа збірка в тимчасовий каталог (як predeploy.mjs) — index.html у репозиторії не чіпаємо
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-dv-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'), { recursive: true });
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ executablePath: findChrome(), headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });
const R = { fail: [], pc: {}, phone: {}, cost: [] };
const log = m => console.error(new Date().toISOString().slice(11, 19), m);
const bad = (k, v) => R.fail.push(Object.assign({ k }, v));
async function open(query, mobile) {
  log('відкриваю ' + query + (mobile ? ' (телефон)' : ''));
  const ctx = await browser.newContext(mobile ? { viewport: { width: 412, height: 800 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' } : { viewport: { width: 800, height: 600 } });
  const page = await ctx.newPage(); const errors = [];
  await page.addInitScript(() => { try { localStorage.setItem('kh-lang', 'kh'); localStorage.setItem('kh-q', 'high'); } catch (e) { } });
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  if (process.env.THREE_JS) await page.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/, r => r.fulfill({ body: fs.readFileSync(process.env.THREE_JS), contentType: 'text/javascript' }));
  await page.route(u => { const h = new URL(u).hostname; return h !== '127.0.0.1' && !/cdnjs/.test(h); }, r => r.abort());
  await page.goto(url + 'index.html' + query, { timeout: 600000 });
  await page.waitForFunction("window.__game&&document.querySelector('#box button')", null, { timeout: 600000, polling: 1000 });
  await page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); __game.S.t = 12 * 60; __game.S.alerts = false; });
  await page.waitForTimeout(3000); log('гра запущена');
  return { ctx, page, errors };
}
const goto = (page, x, z) => page.evaluate(([x, z]) => { __game.S.t = 12 * 60; window.__fc = null; __game.view(x, z); }, [x, z]);
const cost = page => page.evaluate(() => new Promise(res => { const R = __game.R, ts = []; let last = performance.now(); const f = () => { const t = performance.now(); ts.push(t - last); last = t; if (ts.length < 12) requestAnimationFrame(f); else { ts.sort((a, b) => a - b); res({ tris: R.info.render.triangles, calls: R.info.render.calls, frame_ms: Math.round(ts[6]) }); } }; requestAnimationFrame(f); }));
try {
  /* 1. ПК */
  const pc = await open('?noao&nostream', false); const p = pc.page;
  await p.waitForFunction('__dv.cat||__dv.catErr', null, { timeout: 120000 }).catch(() => { });
  R.pc.stat = await p.evaluate(() => __dv.stat());
  /* усі місця з координатами — для плану й для того, хто вставлятиме */
  fs.writeFileSync(path.join(out, 'places.json'), JSON.stringify(await p.evaluate(() => { const r = v => Math.round(v * 10) / 10; return { benches: __dv.B.map(q => [r(q.x), r(q.z)]), stalls: __dv.T.map(q => [r(q.x), r(q.z), q.kind]), cats: __dv.K.map(q => [r(q.x), r(q.z), q.w, q.n]) }; })));
  if (R.pc.stat.err) bad('помилка модуля', { err: R.pc.stat.err });
  const places = await p.evaluate(() => { const yard = __dv.K.find(k => k.w === 'pod' && __dv.B.some(b => Math.hypot(b.x - k.x, b.z - k.z) < 8)) || __dv.K[0], tr = __dv.T.find(q => q.kind === 'stall') || __dv.T[0]; return { yard: [yard.x, yard.z], trade: [tr.x + Math.sin(tr.a) * 3, tr.z + Math.cos(tr.a) * 3], start: [__game.P.position.x, __game.P.position.z] }; });
  log('статистика: ' + JSON.stringify(R.pc.stat));
  /* 2. коти: герой ходить і бігає повз дім котів 90 с ігрового часу */
  await goto(p, ...places.yard); await p.waitForTimeout(2000);
  const sim = await p.evaluate(([x0, z0]) => { const f = __dv.f, P = f.P(), pts = [], dt = 1 / 30; let fled = 0, minD = 1e9, act = 0;
    for (let k = 0; k < 90 * 30; k++) { const a = k / 30 * .35; P.position.x = x0 + Math.sin(a) * 2.5; P.position.z = z0 + Math.cos(a) * 2.5; P.userData.v = (k % 600) < 300 ? 1.4 : 6;
      f.tick(dt); for (const c of __dv.cats) if (c.sp) { act++; if (c.st === 'flee') fled++; const rd = f.roadDist(c.x, c.z); if (rd < minD) minD = rd; if ((window.__inBB && __inBB(c.x, c.z)) || f.blocked(c.x, c.z, 0) || rd < 1.2 || f.dvIn(f.dvAreas().pk, c.x, c.z)) pts.push([Math.round(c.x * 10) / 10, Math.round(c.z * 10) / 10, c.st]); } }
    P.userData.v = 0; return { badN: pts.length, bad: pts.slice(0, 5), fled, minRoad: Math.round(minD * 10) / 10, catFrames: act, cats: __dv.cats.filter(c => c.sp).length, states: [...new Set(__dv.cats.map(c => c.st))] }; }, places.yard);
  R.pc.cats = sim; log('коти: ' + JSON.stringify(sim));
  if (sim.badN) bad('кіт у будинку/на дорозі', sim); if (!sim.catFrames) bad('коти не зʼявились біля дому', sim); if (!sim.fled) bad('кіт не тікає від бігу впритул', sim);
  /* 3. ціна (ПК) */
  for (const [nm, xy] of Object.entries(places)) { await goto(p, ...xy); await p.waitForTimeout(4000); R.cost.push(Object.assign({ where: nm, mode: 'двори' }, await cost(p), await p.evaluate(() => { const s = __dv.stat(); return { cats: s.cats, catTris: s.catTris, grannies: s.grannies, sellers: s.sellers }; }))); }
  R.pc.errors = pc.errors.slice(0, 5); if (pc.errors.length) bad('помилки сторінки (ПК)', { e: pc.errors.slice(0, 3) });
  await pc.ctx.close();
  const off = await open('?noao&nostream&nodvory', false);
  for (const [nm, xy] of Object.entries(places)) { await goto(off.page, ...xy); await off.page.waitForTimeout(4000); R.cost.push(Object.assign({ where: nm, mode: 'без дворів' }, await cost(off.page))); }
  await off.ctx.close();
  for (const nm of Object.keys(places)) { const a = R.cost.find(c => c.where === nm && c.mode === 'двори'), b = R.cost.find(c => c.where === nm && c.mode === 'без дворів');
    const dt = a.tris - b.tris; a.added_tris = dt; a.added_calls = a.calls - b.calls;
    // ліміт: коти ≤ 12×7188 на ПК, усе разом ≤ 200 тис. трикутників і ≤ 25 % сцени
    if (a.catTris > 12 * 7188) bad('забагато трикутників котів', a); if (dt > 200000 || dt > b.tris * .25) bad('двори додали забагато трикутників', { where: nm, added: dt, base: b.tris }); }
  /* 1б. телефон */
  const ph = await open('?noao&nostream', true);
  await ph.page.waitForFunction('__dv.cat||__dv.catErr', null, { timeout: 120000 }).catch(() => { });
  await goto(ph.page, ...places.yard); await ph.page.waitForTimeout(4000);
  R.phone.stat = await ph.page.evaluate(() => Object.assign(__dv.stat(), { mob: __dv.NC, R: __dv.R }));
  if (R.phone.stat.cats > 6) bad('на телефоні забагато котів', R.phone.stat); if (R.phone.stat.catTris > 6 * 2452) bad('на телефоні коти в повній детальності', R.phone.stat);
  if (ph.errors.length) bad('помилки сторінки (телефон)', { e: ph.errors.slice(0, 3) });
  await ph.ctx.close();
} catch (e) { bad('тест упав', { e: String(e && e.stack || e).slice(0, 600) }); }
await browser.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(out, 'dvory.json'), JSON.stringify(R, null, 1));
let md = `# Двори: автотест\n\n${R.fail.length ? 'Є порушення: ' + R.fail.length : 'Усе добре.'}\n\n| Де | Режим | Трикутники | Виклики | Кадр, мс | Додано трикутників |\n|---|---|---|---|---|---|\n`;
for (const c of R.cost) md += `| ${c.where} | ${c.mode} | ${c.tris} | ${c.calls} | ${c.frame_ms} | ${c.added_tris ?? ''} |\n`;
md += `\nПК: ${JSON.stringify(R.pc.stat)}\n\nКоти 90 с: ${JSON.stringify(R.pc.cats)}\n\nТелефон: ${JSON.stringify(R.phone.stat)}\n`; for (const f of R.fail) md += `\n- ${JSON.stringify(f)}`;
fs.writeFileSync(path.join(out, 'dvory.md'), md); console.log(md);
process.exit(R.fail.length ? 1 : 0);
