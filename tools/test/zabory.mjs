// Быстрый тест заборов (≈2 мин: ПК и телефон). node tools/test/zabory.mjs [--repo .] [--only pc|mob]
// Код выхода: 0 — всё в порядке; 1 — находки; 2 — браузер не запустился. Нужны те же CHROME / PLAYWRIGHT_CORE / THREE_JS, что и predeploy.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs'; import { checkZabory } from './zabory.lib.mjs'; import { checkSumka } from './sumka.lib.mjs'; import { checkPauseMenu } from './pause-menu.lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), shots = arg('--shots', null), only = arg('--only', null), after = argv.includes('--after'); // --after: спершу меню паузи й сумка, як у predeploy
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-zab-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
if (shots) fs.mkdirSync(shots, { recursive: true });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
let all = [], code = 0;
try {
  for (const dev of ['pc', 'mob']) {
    if (only && only !== dev) continue;
    console.log(dev + ': загрузка игры'); const g = await openGame(url, { query: arg('--query', '?nostream&nofree&noao'), viewport: dev === 'mob' ? { width: 844, height: 390 } : { width: 960, height: 540 }, userAgent: dev === 'mob' ? IPH : null, isMobile: dev === 'mob' });
    try {
      await g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); }); await g.page.waitForTimeout(3000); console.log(dev + ': игра загружена'); if (process.env.PD_WATCHX) await g.page.evaluate(() => { window.__badX = []; const watch = (o, nm) => { for (const k of ['x', 'y', 'z']) { let v = o[k]; Object.defineProperty(o, k, { get() { return v }, set(n) { if (typeof n !== 'number' && window.__badX.length < 5) window.__badX.push(nm + '.' + k + '=' + n + ' @ ' + String(new Error().stack).split('\n').slice(2, 7).map(q => q.trim()).join(' < ')); v = n }, configurable: true }) } }; watch(__game.P.position, 'P.position'); });
      if (argv.includes('--models')) { await g.page.waitForFunction('!window.__P3||!__P3.on||__P3.ready', null, { timeout: 120000, polling: 1000 }).catch(() => {}); await g.page.waitForFunction('!window.__C3||!__C3.on||__C3.ready&&__C3.all!==false', null, { timeout: 120000, polling: 1000 }).catch(() => {}); console.log(dev + ': моделі: ' + await g.page.evaluate(() => JSON.stringify({ p3: !!(window.__P3 && __P3.ready), c3: !!(window.__C3 && __C3.ready) }))); }
      if (argv.includes('--center')) { await g.page.evaluate(() => { __game.P.position.set(60, __TH(60, 60), 60) }); await g.page.waitForTimeout(5000); console.log(dev + ': герой на центрі карти, як у «Тормоза» телефон'); }
      if (argv.includes('--far')) { await g.page.evaluate(() => { window.__perfStart = [__game.P.position.x, __game.P.position.z]; const x = __game.P.position.x + 900, z = __game.P.position.z - 700; __game.P.position.set(x, __TH(x, z), z) }); await g.page.waitForTimeout(5000); console.log(dev + ': герой відведений далеко, як після «Тормозів»'); }
      if (after) { if (argv.includes('--page')) { await g.page.waitForTimeout(20000); await g.page.evaluate(fs.readFileSync(path.join(here, 'check.js'), 'utf8')); await g.page.evaluate(fs.readFileSync(path.join(here, 'predeploy.page.js'), 'utf8')); console.log(dev + ': check.js і predeploy.page.js пройдені'); } await checkPauseMenu(g.page, dev); await checkSumka(g.page, dev); console.log(dev + ': меню й сумка пройдені'); }
      const it = await checkZabory(g.page, dev, { log: console.log }); all = all.concat(it.map(q => Object.assign({ dev }, q))); console.log(`${dev}: ${it.length} находок`);
      if (process.env.PD_WATCHX) console.log(dev + ': badX ' + JSON.stringify(await g.page.evaluate(() => window.__badX).catch(e => String(e)))); for (const e of g.errors) all.push({ dev, why: 'ошибка загрузки: ' + e.slice(0, 900) });
    } finally { await g.browser.close(); }
  }
} catch (e) { console.error('браузер: ' + (e && e.message || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const q of all.slice(0, 60)) console.log(' -', q.dev, q.item || '', q.why);
if (!code) code = all.length ? 1 : 0; console.log(code === 0 ? 'Заборы: OK' : code === 1 ? `Заборы: ${all.length} находок` : 'Заборы: тест не запустился');
process.exit(code);
