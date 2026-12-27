// Быстрый тест спуска в метро (ПК и телефон). node tools/test/spusk.mjs [--repo .] [--only pc|mob]
// Код выхода: 0 — всё в порядке; 1 — находки; 2 — браузер не запустился. Нужны те же CHROME / PLAYWRIGHT_CORE / THREE_JS, что и predeploy.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), only = arg('--only', null);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-spusk-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
let all = [], code = 0;
try {
  for (const dev of ['pc', 'mob']) {
    if (only && only !== dev) continue;
    console.log(dev + ': загрузка игры'); const g = await openGame(url, { query: arg('--query', '?check&nostream&nofree&noao'), viewport: dev === 'mob' ? { width: 844, height: 390 } : { width: 960, height: 540 }, userAgent: dev === 'mob' ? IPH : null, isMobile: dev === 'mob' });
    try {
      await g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); }); await g.page.waitForTimeout(3000);
      const t0 = Date.now(); const it = await g.page.evaluate(([src, d]) => __zb.run(src, d), [fs.readFileSync(path.join(here, 'spusk.page.js'), 'utf8'), dev]);
      all = all.concat(it.map(q => Object.assign({ dev }, q))); console.log(`${dev}: входов ${await g.page.evaluate(() => (window.__SPL || []).length)}, ${it.length} находок, ${Math.round((Date.now() - t0) / 1000)} с`);
      for (const e of g.errors) all.push({ dev, why: 'ошибка: ' + e.slice(0, 600) });
    } finally { await g.browser.close(); }
  }
} catch (e) { console.error('браузер: ' + (e && e.stack || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const q of all.slice(0, 80)) console.log(' -', q.dev, q.hole || '', q.why, JSON.stringify(Object.fromEntries(Object.entries(q).filter(([k]) => !['dev', 'hole', 'why'].includes(k)))));
if (!code) code = all.length ? 1 : 0; console.log(code === 0 ? 'Спуск в метро: OK' : code === 1 ? `Спуск в метро: ${all.length} находок` : 'Спуск в метро: тест не запустился');
process.exit(code);
