// Сохранение игры (owl 28.12 «Сохранение игры»): выйти и вернуться — игра продолжается с того же места.
//   node tools/test/sohr.mjs [--repo .] [--mob]
// Одна вкладка, несколько перезагрузок (≈4–6 мин): чистый браузер → новая игра → деньги, репутация, время, сумка, место, взгляд, доставка, метка →
// уход со страницы → перезагрузка → «Продолжить» → всё на месте; «Новая игра» поверх сохранения спрашивает; старое сохранение (до 28.12, без версии)
// грузится и переписывается в новый формат; битое сохранение не ломает игру. Плюс проверки без перезагрузки (sohr.lib.mjs, с машиной).
// Код выхода: 0 — всё в порядке; 1 — находки; 2 — браузер не запустился. Нужны CHROME / PLAYWRIGHT_CORE / THREE_JS, как для predeploy.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs'; import { checkSohr } from './sohr.lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), mob = argv.includes('--mob');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-sohr-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const found = []; const bad = why => { found.push(why); console.log('  ✗ ' + why); }; let code = 0;
/* 30.12: карта підвантажується квадратами, як у грі (без ?nostream). Уся карта одразу після злиття камери, Сумської, сюжету й метро впиралась у межу пам'яті JavaScript
   вкладки тестового Chrome (3,5 ГБ, «V8 javascript OOM» → Target crashed): 4 падіння з 5 ще на першому відкритті, і lowMem не рятує. Квадратами — 3,1 ГБ, 6 хв, і ті самі перевірки:
   зламане місце героя в сохраненні (+9 м) тест так само ловить (2 знахідки) */
const Q = '?nofree&noao';
try {
  /* lowMem (29.12): уся карта одразу (?nostream) після злиття камери, Сумської, сюжету й метро перевищувала пам'ять тестового Chrome при перезавантаженні в спрощеній графіці (Target crashed); як у «перевірках» predeploy */
  const g = await openGame(url, { query: Q, viewport: mob ? { width: 390, height: 844 } : { width: 1000, height: 700 }, userAgent: mob ? IPH : null, isMobile: mob, lowMem: true });
  const pg = g.page; const sleep = ms => pg.waitForTimeout(ms);
  const menuBtns = () => pg.evaluate(() => [...document.querySelectorAll('#box button')].map(b => b.textContent.trim()));
  const click = t => pg.evaluate(t => { const b = [...document.querySelectorAll('#box button')].find(b => b.textContent.trim().startsWith(t)); if (!b) return false; b.click(); return true }, t);
  /* игра сама может перезагрузить страницу (goLite в 00-core.js: сбой WebGL в тестовом Chrome → упрощённая графика и reload) — тогда page.reload падает с ERR_ABORTED; это не баг сохранения, ждём загрузку дальше (ship.sh 28.12) */
  /* перезавантаження з тим самим бережінням пам'яті, що й перше відкриття (lowMem): прибирання сміття під час завантаження і без кадрів, доки місто будується.
     Без цього (30.12) пам'ять тестового Chrome росла з кожним перезавантаженням (тимчасові масиви ?nostream + відеопам'ять) — «Target crashed» на 2–4-му перезавантаженні */
  const cdp = await pg.context().newCDPSession(pg);
  const reload = async () => { let busy = false; const gcT = setInterval(() => { if (busy) return; busy = true; cdp.send('HeapProfiler.collectGarbage').catch(() => {}).finally(() => { busy = false; }); }, 2000); try { await reload0(); await cdp.send('HeapProfiler.collectGarbage').catch(() => {}); } finally { clearInterval(gcT); } await pg.evaluate(() => { window.__holdRender = false; }); };
  const reload0 = async () => { try { await pg.reload({ timeout: 600000 }); } catch (e) { if (!/ERR_ABORTED|detached|interrupted/i.test(String(e && e.message))) throw e; console.log('  (страница перезагрузилась сама — ждём загрузку)'); await pg.waitForLoadState('load', { timeout: 600000 }).catch(() => {}); } await pg.waitForFunction("window.__game&&document.querySelector('#box button')", null, { timeout: 600000, polling: 1000 }); };
  try {
    // A. чистый браузер: «Продолжить» нет, новая игра без лишнего вопроса
    let b = await menuBtns(); if (b.some(t => t.startsWith('Продолжить'))) bad('в чистом браузере есть «Продолжить»: ' + b.join(' | '));
    await pg.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); }); await sleep(3000);
    for (const it of await checkSohr(pg, mob ? 'mob' : 'pc', { car: true })) bad('без перезагрузки: ' + it.why);
    const st = await pg.evaluate(() => { const G = __game, S = G.S, P = G.P; __pm.hero().name = 'Тест'; S.money = 31337; S.day = 3; S.t = 1234.5; S.fo = 33; S.en = 44; const K = __kwT.st(); K.reputation = 3.7; S.rep = 3.7; S.inv['Тест-шоколад'] = 2;
      S.bag = S.bag || {}; S.bag.testMark = 'сумка-28'; G.view(P.position.x, P.position.z, 1.3, .5); P.rotation.y = 2.2;
      S.mission = null; startMission({ name: 'тест', x: P.position.x, z: P.position.z }); S.mission.t = 300; S.wp = { n: 'Тест-метка', x: P.position.x + 50, z: P.position.z };
      dispatchEvent(new Event('pagehide')); return { x: P.position.x, z: P.position.z, m: S.mission.n, sv: JSON.parse(localStorage.getItem(__sohr.KEY)) }; });
    if (!st.sv || st.sv.money !== 31337) bad('после ухода со страницы сохранение не записалось');
    // B. перезагрузка → «Продолжить» → всё на месте
    await reload(); b = await menuBtns(); const cont = b.find(t => t.startsWith('Продолжить'));
    if (!cont) bad('после перезагрузки нет «Продолжить»: ' + b.join(' | ')); else if (!/31337/.test(cont) || !/день 3/.test(cont) || !/Тест/.test(cont)) bad('на кнопке «Продолжить» не те данные: ' + cont);
    if (cont) { await click('Продолжить'); await sleep(4000);
      const r = await pg.evaluate(() => { const G = __game, S = G.S, P = G.P; return { run: !!S, money: S.money, day: S.day, t: S.t, fo: S.fo, en: S.en, rep: S.rep, krep: __kwT.st().reputation, inv: S.inv['Тест-шоколад'], bag: S.bag && S.bag.testMark, x: P.position.x, z: P.position.z, ry: P.rotation.y, cam: __sohr.cam(), m: S.mission && S.mission.n, mt: S.mission && S.mission.t, beam: !!(window.__mbeam && window.__mbeam.parent), wp: S.wp && S.wp.n, name: __pm.hero().name } });
      const near = (a, b2, e) => Math.abs(a - b2) <= e;
      if (r.money !== 31337) bad('деньги после «Продолжить»: ' + r.money + ' (было 31337)'); if (r.day !== 3) bad('день: ' + r.day + ' (было 3)'); if (!near(r.t, 1234.5, 3)) bad('время дня: ' + r.t + ' (было 1234,5)');
      if (!near(r.fo, 33, 3) || !near(r.en, 44, 3)) bad('сытость/силы: ' + r.fo + '/' + r.en + ' (было 33/44)'); if (!near(r.rep, 3.7, .01) || !near(r.krep, 3.7, .01)) bad('репутация: ' + r.rep + ' / ' + r.krep + ' (было 3,7)');
      if (r.inv !== 2 || r.bag !== 'сумка-28') bad('покупки или сумка потерялись: ' + r.inv + ', ' + r.bag); if (r.name !== 'Тест') bad('имя героя: ' + r.name);
      const dp = Math.hypot(r.x - st.x, r.z - st.z); if (dp > 1.5) bad('герой не на том месте: ' + dp.toFixed(1) + ' м от места выхода');
      if (!near(r.ry, 2.2, .02)) bad('герой смотрит не туда: ' + r.ry.toFixed(2) + ' (было 2,2)'); if (!near(r.cam[0], 1.3, .02)) bad('камера смотрит не туда: ' + r.cam[0].toFixed(2) + ' (было 1,3)');
      if (r.m !== st.m || !(r.mt > 250 && r.mt <= 300)) bad('доставка не продолжилась: ' + r.m + ', ' + r.mt + ' с'); if (!r.beam) bad('у продолженной доставки нет жёлтого столба');
      if (r.wp !== 'Тест-метка') bad('метка GPS не вернулась: ' + r.wp); }
    // C. «Новая игра» поверх сохранения — сначала вопрос, «Нет» продолжает сохранённую
    await reload(); if (!(await click('Новая игра'))) bad('нет кнопки «Новая игра»'); await sleep(300);
    const h2 = await pg.evaluate(() => (document.querySelector('#box h2') || {}).textContent || ''); if (!/НОВАЯ ИГРА\?/.test(h2)) bad('«Новая игра» при сохранении не спрашивает (экран: ' + h2 + ')');
    else { await click('Нет, продолжить'); await sleep(2500); const m = await pg.evaluate(() => __game.S.money); if (m !== 31337) bad('«Нет, продолжить сохранённую» не вернула игру: ' + m + ' ₴'); }
    // D. старое сохранение (формат до 28.12, без версии) грузится и переписывается в новый формат
    await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem(__sohr.KEY)); for (const k of ['v', 'at', 'build', 'ry', 'yaw', 'pitch', 'mission', 'wp', 'fq']) delete o[k]; o.money = 5555; o.x = 'старое'; o.z = null; __sohr.SOHR.extra = {}; localStorage.setItem(__sohr.KEY, JSON.stringify(o)); __game.S.money = 5555; });
    /* вкладка при перезагрузке записала бы своё поверх старого формата — выключаем запись на эту перезагрузку */
    await pg.evaluate(() => { __sohr.SOHR.off = true; });
    await reload(); b = await menuBtns(); if (!b.some(t => t.startsWith('Продолжить') && /5555/.test(t))) bad('старое сохранение без версии не предлагает «Продолжить»: ' + b.join(' | '));
    else { await click('Продолжить'); await sleep(2500); const o = await pg.evaluate(() => { __sohr.save(); const P = __game.P.position; return [__game.S.money, JSON.parse(localStorage.getItem(__sohr.KEY)).v, __sohr.V, isFinite(P.x) && isFinite(P.z)] }); if (o[0] !== 5555) bad('старое сохранение: деньги ' + o[0]); if (!o[3]) bad('старое сохранение с битым местом: герой не у дома/старта'); if (o[1] !== o[2]) bad('старое сохранение не переписалось в формат v' + o[2] + ' (v=' + o[1] + ')'); }
    // E. битое сохранение — игра открывается, «Продолжить» нет, ошибок нет
    await pg.evaluate(() => { const bad = '{битое'; localStorage.setItem(__sohr.KEY, bad); __sohr.SOHR.off = true; });
    const e0 = g.errors.length; await reload(); b = await menuBtns(); if (b.some(t => t.startsWith('Продолжить'))) bad('при битом сохранении есть «Продолжить»'); if (!b.some(t => t.startsWith('Новая игра'))) bad('при битом сохранении нет «Новая игра»');
    await click('Новая игра'); await sleep(300); const h3 = await pg.evaluate(() => (document.querySelector('#box h2') || {}).textContent || ''); if (/НОВАЯ ИГРА\?/.test(h3)) bad('при битом сохранении «Новая игра» спрашивает про несуществующее сохранение');
    for (const e of g.errors.slice(e0)) bad('ошибка страницы: ' + e.slice(0, 200));
    for (const e of g.errors.slice(0, e0)) bad('ошибка страницы: ' + e.slice(0, 200));
  } finally { await g.browser.close(); }
} catch (e) { console.error('браузер: ' + (e && e.message || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
if (!code) code = found.length ? 1 : 0; console.log(code === 0 ? 'Сохранение: OK' : code === 1 ? `Сохранение: ${found.length} находок` : 'Сохранение: тест не запустился');
process.exit(code);
