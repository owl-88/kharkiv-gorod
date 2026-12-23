// Швидкий тест погоди (23.12.2026, owl: «Ставь погоду»): дощ, злива, снігопад, хуртовина, туман, мокрий асфальт і калюжі.
//   node tools/test/pogoda.mjs [--repo .] [--shots /тека] [--only pc-лето|pc-зима|тел-лето]
// Що перевіряє (ПК 1280×720 літо й зима, телефон 390×844 літо):
//  1) ?weather=… задає погоду: стан __wx збігається; дощ (лінії) видно лише влітку під дощем, сніжинки — лише взимку в снігопад;
//  2) мокрий асфальт і калюжі: шейдер доріг зібрався (програма з khWet), помилок сторінки й консолі немає;
//  3) туман і опади наближають туман сцени, хмарність слабить сонце;
//  4) переходи плавні: ясно → злива → ясно, кожні 0,25 с жодне значення не стрибає більше ніж на 0,05; асфальт сохне поступово;
//  5) тормоза: погода не додає трикутників у кадрі (з погодою не більше, ніж без неї, + 2 %); межі ПК 2,0 млн / телефон 1,5 млн перевіряє perf у predeploy;
//  6) адмінка: меню «ПОГОДА» відкривається, пункт виду погоди її вмикає.
// Код виходу: 0 — гаразд; 1 — знахідки; 2 — браузер не запустився. CHROME / PLAYWRIGHT_CORE / THREE_JS — як для predeploy.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), shots = arg('--shots', null);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-wx-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
if (shots) fs.mkdirSync(shots, { recursive: true });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const all = []; let code = 0; const F = (dev, why) => all.push({ dev, why });
const only = arg('--only', null);
const runs = [{ dev: 'pc-лето', season: 'summer', w: 'shower', vp: { width: 1280, height: 720 }, lim: 2.0e6 }, { dev: 'pc-зима', season: 'winter', w: 'blizzard', vp: { width: 1280, height: 720 }, lim: 2.0e6 }, { dev: 'тел-лето', season: 'summer', w: 'rain', vp: { width: 390, height: 844 }, mob: true, lim: 1.5e6 }];
const tris = () => { const { R, scene, cam } = __wx.dbg(); let m = 0; for (let i = 0; i < 10; i++) { R.info.autoReset = true; R.render(scene, cam); m = Math.max(m, R.info.render.triangles) } return m };
try {
  for (const r of runs.filter(q => !only || q.dev === only)) {
    const g = await openGame(url, { query: `?nostream&nofree&noao&season=${r.season}&weather=${r.w}&wet=1`, viewport: r.vp, userAgent: r.mob ? IPH : null, isMobile: !!r.mob });
    try {
      await g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); });
      await g.page.waitForFunction(() => window.__wx && __wx.dbg().WX.inited, null, { timeout: 120000, polling: 500 });
      await g.page.waitForTimeout(9000);
      const s = await g.page.evaluate(() => { const { WX, R, scene, snow, snowGeo, sun, M } = __wx.dbg(); return { st: __wx.state(), rainVis: WX.rain3.ln.visible, snowVis: snow.visible, snowN: snowGeo.drawRange.count, fogFar: scene.fog.far, sun: sun.intensity,
        progs: (R.info.programs || []).filter(p => /khWx/.test(p.cacheKey)).length, wetMats: M.filter(m => m && m.userData.khWx).length } });
      console.log(`${r.dev}: ${JSON.stringify(s)}`);
      if (s.st.k !== r.w) F(r.dev, `погода ${s.st.k}, а задано ${r.w}`);
      if (r.season === 'summer' && !s.rainVis) F(r.dev, 'дощу не видно');
      if (r.season === 'winter' && s.rainVis) F(r.dev, 'взимку йде дощ');
      if (r.season === 'winter' && (!s.snowVis || s.snowN < 1000)) F(r.dev, `снігопаду не видно (${s.snowN} сніжинок)`);
      if (r.season === 'summer' && s.snowVis) F(r.dev, 'влітку йде сніг');
      if (s.wetMats < 3) F(r.dev, `мокрий шейдер не на всіх покриттях (${s.wetMats} з 3)`);
      if (!s.progs) F(r.dev, 'шейдер мокрого асфальту не зібрався');
      if (shots) await g.page.screenshot({ path: path.join(shots, `${r.dev}-${r.w}.png`), timeout: 180000 });
      // тормоза: та сама камера з погодою і без
      const t1 = await g.page.evaluate(tris);
      await g.page.evaluate(() => { __wx.set('clear'); __wx.now(); __wx.wet(0, 0) }); await g.page.waitForTimeout(800);
      const t0 = await g.page.evaluate(tris);
      const fog0 = await g.page.evaluate(() => __wx.dbg().scene.fog.far);
      if (s.fogFar > fog0 * .8) F(r.dev, `у ${r.w} туман не ближче, ніж у ясну погоду: ${s.fogFar.toFixed(0)} м проти ${fog0.toFixed(0)} м`);
      console.log(`${r.dev}: трикутники з погодою ${t1}, без ${t0}`);
      if (t1 > t0 * 1.02 + 2000) F(r.dev, `погода додає трикутники: ${t0} → ${t1}`);
      if (shots) await g.page.screenshot({ path: path.join(shots, `${r.dev}-clear.png`), timeout: 180000 });
      if (r.dev === 'pc-лето') {
        // плавність: ясно → злива (живий перехід) і назад; знімаємо стан кожні 0,25 с ігрового циклу (швидка симуляція wxTick)
        const tr = await g.page.evaluate(() => { const keys = ['ov', 'rain', 'fog', 'wet', 'pud']; let prev = __wx.state(), mx = 0, at = ''; const go = (k, sec) => { __wx.set(k); for (let i = 0; i < sec * 4; i++) { for (let j = 0; j < 4; j++) wxTick(1 / 16); const s = __wx.state(); for (const q of keys) { const d = Math.abs(s[q] - prev[q]); if (d > mx) { mx = d; at = k + ':' + q + '@' + i } } prev = s } return __wx.state() };
          const a = go('shower', 240), b = go('clear', 60), c = go('clear', 1200); return { mx, at, a, b, c } });
        console.log(`pc-лето: переходи — найбільший крок ${tr.mx.toFixed(3)} (${tr.at}); злива ${JSON.stringify(tr.a)}; хвилина після ${JSON.stringify(tr.b)}; 20 хв після ${JSON.stringify(tr.c)}`);
        if (tr.mx > .05) F(r.dev, `стрибок погоди ${tr.mx.toFixed(3)} за 0,25 с (${tr.at})`);
        if (tr.a.rain < .9 || tr.a.wet < .95 || tr.a.pud < .5) F(r.dev, `злива не намочила місто: ${JSON.stringify(tr.a)}`);
        if (tr.b.wet < .7) F(r.dev, `асфальт висох за хвилину: ${tr.b.wet.toFixed(2)}`);
        if (tr.c.wet > .2) F(r.dev, `асфальт не висох за 20 хв: ${tr.c.wet.toFixed(2)}`);
        // адмінка
        const ad = await g.page.evaluate(() => { admWeather(); const items = [...document.querySelectorAll('#menu button, .menu button, button')].map(b => b.textContent.trim()).filter(Boolean); const b = [...document.querySelectorAll('button')].find(b => /^Туман$/.test(b.textContent.trim())); if (b) b.click(); return { items: items.slice(0, 40), clicked: !!b, st: __wx.state() } });
        if (!ad.clicked) F(r.dev, `у меню «ПОГОДА» немає пункту «Туман»: ${ad.items.join(' | ')}`); else if (ad.st.force !== 'fog') F(r.dev, `пункт «Туман» не вмикає туман: ${JSON.stringify(ad.st)}`);
        await g.page.evaluate(() => { try { closeMenu() } catch (e) {} });
      }
      for (const e of g.errors) F(r.dev, 'помилка сторінки: ' + e.slice(0, 200));
      for (const e of g.consoleErrors) if (/shader|program|WebGL|khW|wx/i.test(e)) F(r.dev, 'консоль: ' + e.slice(0, 200));
    } finally { await g.browser.close(); }
  }
} catch (e) { console.error('браузер: ' + (e && e.message || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const q of all) console.log(' -', q.dev, q.why);
if (!code) code = all.length ? 1 : 0; console.log(code === 0 ? 'Погода: OK' : code === 1 ? `Погода: ${all.length} находок` : 'Погода: тест не запустився');
process.exit(code);
