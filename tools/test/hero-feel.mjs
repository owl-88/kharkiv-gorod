// Швидкий тест «живості» героя й кнопок (23.12.2026, власник: плавні переходи анімацій, м'яка камера, акуратні кнопки, режим фото).
//   node tools/test/hero-feel.mjs [--repo .] [--shots /тека]
// Що перевіряє (телефон 390×844 з UA iPhone і ПК 1280×720):
//  1) анімації героя: стоїть → крок → біг → крок → стоїть, присід 3 с, стрибок. Жодного ривка пози: на переходах найбільший поворот кістки за кадр (60 к/с)
//     не більший, ніж у самих кліпах кроку й бігу (+20 %); присід увесь час — кліп crouch; у повітрі — лише jumpS / jumpL; крок ↔ біг — живе змішування двох кліпів;
//  2) кнопка режиму фото є, у куті, не накриває мінікарту й паузу; торкання (ПК — V) ховає годинник, гроші, мінікарту, підказки, кнопки; повторне — повертає;
//  3) кнопки на телефоні напівпрозорі (≤ 0,65, ПРИСЕСТЬ/ПРЫЖОК ≤ 0,55), за 4 с без дотику — ≤ 0,35; розмір для пальця ≥ 42 px.
// Код виходу: 0 — усе гаразд; 1 — знахідки; 2 — браузер не запустився. Потрібні ті самі CHROME / PLAYWRIGHT_CORE / THREE_JS, що й predeploy.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), shots = arg('--shots', null);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-hf-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
if (shots) fs.mkdirSync(shots, { recursive: true });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const all = []; let code = 0; const F = (dev, why) => all.push({ dev, why });

// анімація героя: синхронно, без ігрового циклу, кадр 1/60 с
function animProbe() {
  const { P, P3, p3Anim, p3Act, heroJumpTick, heroCrouchAct, JMP } = window.__heroFeel || {}; if (!P) return { err: 'нема window.__heroFeel' };
  const u = P.userData, r = u.r3; if (!r || !P3.ready) return { err: 'немає 3D-тіла героя' };
  const dt = 1 / 60, nb = P3.AI.length, prev = new Float32Array(nb * 4), log = []; let first = true, maxD = 0, maxAt = '', live = 0;
  const snap = (tag) => { let m = 0; for (let i = 0; i < nb; i++) { const q = r.bones[P3.AI[i]].quaternion; if (!first) { const d = Math.abs(q.x * prev[i * 4] + q.y * prev[i * 4 + 1] + q.z * prev[i * 4 + 2] + q.w * prev[i * 4 + 3]); m = Math.max(m, 2 * Math.acos(Math.min(1, d))) } prev[i * 4] = q.x; prev[i * 4 + 1] = q.y; prev[i * 4 + 2] = q.z; prev[i * 4 + 3] = q.w } first = false; if (m > maxD && !/^(run|walk|run2|run3)$/.test(tag)) { maxD = m; maxAt = tag + ' ' + r.c } if (r.pc && r.fade < 1) live = 1; if (/^(run|walk|run2|run3)$/.test(tag)) { log.push([tag, r.c, +m.toFixed(3)]); return m } log.push([tag, r.c, +m.toFixed(3)]); return m };
  const saved = { sp3: u.sp3, act3: u.act3, crouch: u.crouch, jy: u.jy, jv: u.jv };
  const frame = (sp, tag) => { u.sp3 = sp; p3Anim(P, r, dt); return snap(tag) };
  u.act3 = null; u.crouch = false; u.jy = 0; u.jv = 0;
  for (let i = 0; i < 60; i++) frame(0, 'idle');
  // найбільший поворот за кадр у сталому кліпі (бег, крок) — «норма» самих рухів
  let runMax = 0, walkMax = 0;
  for (let i = 0; i < 60; i++) frame(Math.min(5.6, i / 60 * 5.6), 'ramp-up');
  for (let i = 0; i < 90; i++) runMax = Math.max(runMax, frame(5.6, 'run'));
  for (let i = 0; i < 60; i++) frame(5.6 - i / 60 * 4.05, 'ramp-down');
  for (let i = 0; i < 90; i++) walkMax = Math.max(walkMax, frame(1.55, 'walk'));
  for (let i = 0; i < 40; i++) frame(Math.max(0, 1.55 - i / 40 * 1.6), 'stop');
  for (let i = 0; i < 30; i++) frame(0, 'idle2');
  // присід 3 с (кліп має циклитись, не зриватись у стійку)
  u.crouch = true; heroCrouchAct(u); let crouchOther = 0;
  for (let i = 0; i < 180; i++) { heroJumpTick(u, dt, 0); frame(0, 'crouch'); if (i > 25 && r.c !== 'crouch') crouchOther++ }
  u.crouch = false; u.act3 = null; for (let i = 0; i < 40; i++) frame(0, 'stand');
  // стрибок на місці й з бігу
  let airOther = 0; const jump = (sp, tag) => { u.jv = JMP.v0; u.jy = 1e-4; u.air = 0; p3Act(P, 'jumpS', 9); for (let i = 0; i < 90; i++) { const y = heroJumpTick(u, dt, sp > 0 ? 1 : 0); frame(sp, tag); if (y > 0 && !/^jump[SL]$/.test(r.c)) airOther++ } };
  jump(0, 'jump'); for (let i = 0; i < 30; i++) frame(0, 'idle3');
  for (let i = 0; i < 60; i++) frame(5.6, 'run2'); jump(5.6, 'jump-run'); for (let i = 0; i < 40; i++) frame(5.6, 'run3');
  Object.assign(u, saved);
  return { maxD, maxAt, runMax, walkMax, crouchOther, airOther, live, worst: log.filter(x => !/^(run|walk|run2|run3)$/.test(x[0])).sort((a, b) => b[2] - a[2]).slice(0, 5) };
}

try {
  for (const dev of ['mob', 'pc']) {
    const vp = dev === 'mob' ? { width: 390, height: 844 } : { width: 1280, height: 720 };
    const g = await openGame(url, { query: '?nostream&nofree&noao', viewport: vp, userAgent: dev === 'mob' ? IPH : null, isMobile: dev === 'mob' });
    try {
      await g.page.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); begin(null, 'derzh'); });
      await g.page.waitForFunction(() => window.__heroFeel && __heroFeel.P3.ready && __heroFeel.P.userData.r3, null, { timeout: 120000, polling: 500 }).catch(() => {});
      await g.page.waitForTimeout(1500);
      if (dev === 'mob') {
        const a = await g.page.evaluate(animProbe);
        if (a.err) F(dev, a.err); else {
          console.log(`${dev}: анімація — найбільший поворот за кадр ${a.maxD.toFixed(3)} рад (${a.maxAt}); у самому бігу ${a.runMax.toFixed(3)}, кроці ${a.walkMax.toFixed(3)}; живе змішування ${a.live ? 'так' : 'ні'}`);
          const lim = Math.max(.12, 1.2 * Math.max(a.runMax, a.walkMax));/* переходи не різкіші за найшвидший рух у самих кліпах (+20 %) */
          if (a.maxD > lim) F(dev, `ривок пози: ${a.maxD.toFixed(3)} рад за кадр (${a.maxAt}), межа ${lim.toFixed(3)}; найгірші: ${JSON.stringify(a.worst)}`);
          if (a.crouchOther) F(dev, `присід зривається з кліпу crouch: ${a.crouchOther} кадрів за 3 с`);
          if (a.airOther) F(dev, `у повітрі не поза стрибка: ${a.airOther} кадрів`);
          if (!a.live) F(dev, 'крок ↔ біг без живого змішування кліпів');
        }
        // кнопки: прозорість і розмір
        const b = await g.page.evaluate(() => { const o = id => { const e = document.getElementById(id); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { op: +s.opacity, w: r.width, h: r.height, vis: s.display !== 'none' && s.visibility !== 'hidden' } }; return { P: o('tbP'), J: o('tbJ'), C: o('tbC') } });
        for (const [k, v] of Object.entries(b)) { if (!v || !v.vis) { F(dev, `кнопка ${k} не видно`); continue } if (Math.min(v.w, v.h) < 42) F(dev, `кнопка ${k} замала для пальця: ${v.w.toFixed(0)}×${v.h.toFixed(0)}`); if (v.op > (k === 'P' ? .65 : .55)) F(dev, `кнопка ${k} надто непрозора: ${v.op}`) }
        await g.page.waitForTimeout(4800);
        const q = await g.page.evaluate(() => ({ tbq: document.body.classList.contains('tbq'), J: +getComputedStyle(document.getElementById('tbJ')).opacity, P: +getComputedStyle(document.getElementById('tbP')).opacity }));
        if (!q.tbq || q.J > .35 || q.P > .35) F(dev, `кнопки не притихли за 4 с без дотику: ${JSON.stringify(q)}`);
        if (shots) await g.page.screenshot({ path: path.join(shots, `${dev}-knopki.png`), timeout: 180000 });
      }
      // режим фото
      const ph = await g.page.evaluate(() => { const e = document.getElementById('tbPh'); if (!e) return null; const r = e.getBoundingClientRect(), rr = id => { const x = document.getElementById(id); if (!x || getComputedStyle(x).display === 'none') return null; return x.getBoundingClientRect() }; const ov = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return { r: { l: r.left, t: r.top, w: r.width, h: r.height }, vw: innerWidth, vh: innerHeight, op: +getComputedStyle(e).opacity, miniOv: ov(r, rr('mini')), pauseOv: ov(r, rr('tbM')) } });
      if (!ph) F(dev, 'нема кнопки режиму фото'); else {
        if (ph.r.w < 30 || ph.r.w > 44) F(dev, `кнопка фото не маленька: ${ph.r.w}`);
        if (ph.r.t > ph.vh * .4 || ph.r.l < ph.vw * .55) F(dev, `кнопка фото не в правому верхньому куті: ${JSON.stringify(ph.r)}`);
        if (ph.miniOv || ph.pauseOv) F(dev, 'кнопка фото накриває мінікарту або паузу');
        if (ph.op < .5) F(dev, `кнопка фото ледь видно: ${ph.op}`);
        if (dev === 'mob') await g.page.tap('#tbPh'); else await g.page.keyboard.press('KeyV');
        await g.page.waitForTimeout(500);
        const h = await g.page.evaluate(() => { const vis = sel => [...document.querySelectorAll(sel)].some(e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .02 && e.getBoundingClientRect().width > 0 }); return { foto: document.body.classList.contains('foto'), hud: vis('.hud'), mini: vis('#mini'), tb: vis('.tb'), joy: vis('#joy'), ph: +getComputedStyle(document.getElementById('tbPh')).opacity } });
        if (!h.foto) F(dev, 'режим фото не вмикається'); else { for (const k of ['hud', 'mini', 'tb', 'joy']) if (h[k]) F(dev, `у режимі фото видно ${k}`); if (h.ph > .4 || h.ph < .1) F(dev, `кнопка повернення в режимі фото: прозорість ${h.ph}`) }
        if (shots) await g.page.screenshot({ path: path.join(shots, `${dev}-foto.png`), timeout: 180000 });
        if (dev === 'mob') await g.page.tap('#tbPh'); else await g.page.keyboard.press('KeyV');
        await g.page.waitForTimeout(500);
        const back = await g.page.evaluate(() => ({ foto: document.body.classList.contains('foto'), hud: getComputedStyle(document.querySelector('.hud')).visibility, mini: getComputedStyle(document.getElementById('mini')).visibility }));
        if (back.foto || back.hud === 'hidden' || back.mini === 'hidden') F(dev, `інтерфейс не повернувся: ${JSON.stringify(back)}`);
      }
      for (const e of g.errors) F(dev, 'помилка сторінки: ' + e.slice(0, 200));
    } finally { await g.browser.close(); }
  }
} catch (e) { console.error('браузер: ' + (e && e.message || e)); code = 2; }
srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
for (const q of all) console.log(' -', q.dev, q.why);
if (!code) code = all.length ? 1 : 0; console.log(code === 0 ? 'Герой і кнопки: OK' : code === 1 ? `Герой і кнопки: ${all.length} находок` : 'Герой і кнопки: тест не запустився');
process.exit(code);
