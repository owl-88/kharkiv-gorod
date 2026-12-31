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
export async function openGame(url, { query = '', timeout = 600000, viewport = { width: 800, height: 600 }, userAgent = null, isMobile = false, gcDuringLoad = false, holdRender = false, lowMem = false, webgl1 = false, init = [], rawText = true, deviceScaleFactor = 0 } = {}) {
  /* lowMem (23.12, «перевірки» на ПК з 8 ГБ): V8 --optimize-for-size + holdRender + gcDuringLoad — пік завантаження ?nostream 6,3 → 4,1 ГБ */
  if (lowMem) { gcDuringLoad = true; holdRender = true; }
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'].concat(lowMem ? ['--js-flags=--optimize-for-size'] : []) });
  /* deviceScaleFactor (31.12): щільність екрана як у справжнього пристрою (iPhone 3, iPad 2) — гра сама обмежує розмір кадру (MOBPR у 00-core) */
  const page = await browser.newPage(Object.assign({ viewport }, userAgent ? { userAgent, isMobile, hasTouch: isMobile } : {}, deviceScaleFactor ? { deviceScaleFactor } : {}));
  // нове збереження не підтягується (чистий профіль браузера)
  /* rawText (31.12): гра лише українською, тести бачать вихідні тексти (window.__rawText). rawText:false — як у гравця (perviy-zapusk.mjs) */
  if (rawText) await page.addInitScript(() => { try { window.__rawText = 1; } catch (e) {} });
  /* у тестовому прогоні (?check) — Math.random із фіксованим seed: перехожі, трафік і припарковані щоразу ті самі (ped_crowds «плавав» 8–11 при порозі 10).
     Seed міняють лише свідомо: інший seed — інші натовпи, і допуск у known.json може не збігтися */
  await page.addInitScript(() => { if (!/[?&]check/.test(location.search)) return; let a = 20261221; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__seeded = 20261221; });
  /* holdRender: поки гра будує місто, кадри не малюються (renderer.render чекає), — тоді V8 встигає прибрати тимчасові масиви ДО того, як Chrome
     займе відеопам'ять під усю геометрію. Після завантаження й прибирання сміття (gcDuringLoad) малювання вмикається; на логіку гри не впливає */
  if (holdRender) await page.addInitScript(() => { window.__holdRender = true; let T; Object.defineProperty(window, 'THREE', { configurable: true, get() { return T; }, set(v) { T = v; let R;
    Object.defineProperty(v, 'WebGLRenderer', { configurable: true, enumerable: true, get() { return R; }, set(C) { R = function (...a) { const r = new C(...a); const f = r.render; r.render = function () { if (window.__holdRender) return; return f.apply(this, arguments); }; return r; }; R.prototype = C.prototype; } }); } }); });
  /* webgl1 (28.12): старий телефон без WebGL2 — гра отримує лише WebGL1 (GLSL ES 1.0, суворіші правила шейдерів) */
  if (webgl1) await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { if (t === 'webgl2') return null; return g.call(this, t, o); }; });
  /* init (30.12): свої скрипти до завантаження гри (облік відеопам'яті mem_tp — pamyat-teleport.lib.mjs) */
  for (const f of init) await page.addInitScript(f);
  const errors = [], consoleErrors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e) + (process.env.PD_STACK && e && e.stack ? ' @ ' + String(e.stack).split('\n').slice(1, 6).map(q => q.trim()).join(' < ') : '')));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
  const three = process.env.THREE_JS;
  if (three) await page.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/, r => r.fulfill({ body: fs.readFileSync(three), contentType: 'text/javascript' }));
  // сторонні запити (шрифти, погода, аналітика) тестам не потрібні — блокуємо, щоб не чекати мережу
  await page.route(u => { const h = new URL(u).hostname; return h !== '127.0.0.1' && !(three && /cdnjs/.test(h)) && !/cdnjs\.cloudflare\.com/.test(h); }, r => r.abort());
  const t0 = Date.now();
  /* gcDuringLoad: під час завантаження раз на 2 с просимо V8 прибрати сміття (CDP HeapProfiler.collectGarbage). Гра будує місто тимчасовими масивами (~1,3 ГБ),
     і V8 прибирає їх лише після того, як відеопам'ять уже зайнята: пік «перевірок» 5,9 ГБ при 4,6 ГБ після прибирання (23.12). На логіку гри не впливає */
  let gcT = null, cdp = null;
  if (gcDuringLoad) { cdp = await page.context().newCDPSession(page); let busy = false; gcT = setInterval(() => { if (busy) return; busy = true; cdp.send('HeapProfiler.collectGarbage').catch(() => {}).finally(() => { busy = false; }); }, 2000); }
  try {
    await page.goto(url + 'index.html' + query, { timeout });
    await page.waitForFunction("window.__game&&document.querySelector('#box button')", null, { timeout, polling: 1000 });
  } finally { if (gcT) clearInterval(gcT); }
  if (cdp) { await cdp.send('HeapProfiler.collectGarbage').catch(() => {}); await cdp.detach().catch(() => {}); }
  if (holdRender) await page.evaluate(() => { window.__holdRender = false; });
  return { browser, page, errors, consoleErrors, loadSec: (Date.now() - t0) / 1000 };
}
