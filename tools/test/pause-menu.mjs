// Швидкий тест меню паузи (≈2 хв: дві завантаження гри — ПК і телефон).
//   node tools/test/pause-menu.mjs [--repo .] [--shots /тека] [--layout-only]
// Код виходу: 0 — усе гаразд; 1 — знахідки; 2 — браузер не запустився. Потрібні ті самі CHROME / PLAYWRIGHT_CORE / THREE_JS, що й predeploy.mjs.
// --layout-only: лише знімки екранів (для старої версії меню без data-k, «было»).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs'; import { checkPauseMenu, PM_VIEWS } from './pause-menu.lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), shots = arg('--shots', null), layoutOnly = argv.includes('--layout-only');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-pm-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
if (shots) fs.mkdirSync(shots, { recursive: true });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
let all = [], code = 0;
try {
  for (const dev of ['pc', 'mob']) {
    const v = PM_VIEWS[dev][0];
    const g = await openGame(url, { query: '?nostream&nofree&noao', viewport: { width: v[1], height: v[2] }, userAgent: dev === 'mob' ? IPH : null, isMobile: dev === 'mob' });
    try {
      await g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); }); await g.page.waitForTimeout(3000);
      if (layoutOnly) { await g.page.evaluate(() => { __game.S.home = __game.S.home || { ad: 'Римарська, 6', x: 0, z: 0, rooms: 1 }; __pm.hero().name = 'бог'; });
        for (const [, w, h] of PM_VIEWS[dev]) { await g.page.setViewportSize({ width: w, height: h }); await g.page.waitForTimeout(250); await g.page.evaluate(() => pause()); await g.page.waitForTimeout(300); await g.page.screenshot({ path: path.join(shots, `${dev}-${w}x${h}.png`), timeout: 180000 }); } }
      else { const it = await checkPauseMenu(g.page, dev, { shotDir: shots, fs, path }); all = all.concat(it); console.log(`${dev}: ${it.length} находок`); }
      for (const e of g.errors) all.push({ screen: dev, why: 'ошибка загрузки: ' + e.slice(0, 200) });
    } finally { await g.browser.close(); }
  }
} catch (e) { console.error('браузер: ' + (e && e.message || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const q of all.slice(0, 40)) console.log(' -', q.screen, q.admin ? '(админ)' : '', q.why);
if (!code) code = all.length ? 1 : 0; console.log(code === 0 ? 'Меню паузы: OK' : code === 1 ? `Меню паузы: ${all.length} находок` : 'Меню паузы: тест не запустился');
process.exit(code);
