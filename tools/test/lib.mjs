// Спільне для автотестів: пошук Chromium, локальний сервер, відкриття гри в headless-браузері.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

export function loadPlaywright() {
  const cands = [process.env.PLAYWRIGHT_CORE, 'playwright-core', 'playwright', '/opt/node-tools/node_modules/playwright-core'].filter(Boolean);
  for (const c of cands) { try { return require(c); } catch (e) {} }
  throw new Error('Не знайдено playwright-core (npm i playwright-core або задайте PLAYWRIGHT_CORE)');
}

export function findChrome() {
  const c = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/tmp/chromium', '/opt/chr/bin/chromium'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('Не знайдено Chrome/Chromium: задайте змінну CHROME=/шлях/до/chrome');
}

// Мінімальний статичний сервер (без залежностей): віддає файли з каталогу root.
export function serve(root, overrides = {}) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const rel = u === '/' ? '/index.html' : u;
    const f = overrides[rel] || path.join(root, rel);
    if ((!overrides[rel] && !f.startsWith(path.resolve(root))) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}

// Відкрити гру. THREE_JS — локальна копія three.min.js r128, якщо cdnjs недоступний із цієї мережі.
export async function openGame(url, { query = '', timeout = 600000, viewport = { width: 800, height: 600 }, userAgent = null, isMobile = false } = {}) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage(Object.assign({ viewport }, userAgent ? { userAgent, isMobile, hasTouch: isMobile } : {}));
  // мова — без вікна вибору; нове збереження не підтягується (чистий профіль браузера)
  await page.addInitScript(() => { try { localStorage.setItem('kh-lang', 'kh'); } catch (e) {} });
  /* у тестовому прогоні (?check) — Math.random із фіксованим seed: перехожі, трафік і припарковані щоразу ті самі (ped_crowds «плавав» 8–11 при порозі 10).
     Seed міняють лише свідомо: інший seed — інші натовпи, і допуск у known.json може не збігтися */
  await page.addInitScript(() => { if (!/[?&]check/.test(location.search)) return; let a = 20261221; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__seeded = 20261221; });
  const errors = [], consoleErrors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e) + (process.env.PD_STACK && e && e.stack ? ' @ ' + String(e.stack).split('\n').slice(1, 6).map(q => q.trim()).join(' < ') : '')));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
  const three = process.env.THREE_JS;
  if (three) await page.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/, r => r.fulfill({ body: fs.readFileSync(three), contentType: 'text/javascript' }));
  // сторонні запити (шрифти, погода, аналітика) тестам не потрібні — блокуємо, щоб не чекати мережу
  await page.route(u => { const h = new URL(u).hostname; return h !== '127.0.0.1' && !(three && /cdnjs/.test(h)) && !/cdnjs\.cloudflare\.com/.test(h); }, r => r.abort());
  const t0 = Date.now();
  await page.goto(url + 'index.html' + query, { timeout });
  await page.waitForFunction("window.__game&&document.querySelector('#box button')", null, { timeout, polling: 1000 });
  return { browser, page, errors, consoleErrors, loadSec: (Date.now() - t0) / 1000 };
}
