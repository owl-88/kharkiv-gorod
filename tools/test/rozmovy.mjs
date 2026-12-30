#!/usr/bin/env node
/* Автотест розмов перехожих (src/js/07g-rozmovy.js).
   node tools/test/rozmovy.mjs [--repo .] [--out /tmp/rozmovy] [--shots DIR]   (ті самі змінні CHROME, THREE_JS, PLAYWRIGHT_CORE, що й predeploy.mjs)
   1. Фрази: після підстановки статі не лишилось { } < > |, кожна влазить у хмарку (2 рядки), немає порожніх, у кожній категорії є що сказати вдень і вночі, взимку й улітку.
   2. Біля «Держпрому» 150 с гри (крок 0,1 с): розмови починаються самі; одночасно не більше ліміту; жодна не довша 45 с; ті, хто говорить, стоять 0,6–1,6 м одне від одного
      і повернуті одне до одного; жестикулює лише той, хто говорить; репліки йдуть по черзі; після розмови обоє знову йдуть; розмова не на проїжджій частині.
   3. Тривога: нові розмови не починаються, ті, що були, закінчуються.
   4. Збили перехожого: свідки кажуть, а коли він встав — питають, як він.
   5. Телефон: ліміт розмов 2.
   Код виходу 0 — усе добре, 1 — є порушення. Звіт: OUT/rozmovy.json і rozmovy.md */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve, loadPlaywright, findChrome } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '..', '..'))), out = path.resolve(arg('--out', path.join(os.tmpdir(), 'rozmovy'))), shots = arg('--shots', null);
fs.mkdirSync(out, { recursive: true }); if (shots) fs.mkdirSync(shots, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-rz-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'), { recursive: true });
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const { chromium } = loadPlaywright();
const browser = await chromium.launch({ executablePath: findChrome(), headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });
const R = { fail: [] };
const log = m => console.error(new Date().toISOString().slice(11, 19), m);
const bad = (k, v) => R.fail.push(Object.assign({ k }, v));
async function open(query, mobile) {
  log('відкриваю ' + query + (mobile ? ' (телефон)' : ''));
  const ctx = await browser.newContext(mobile ? { viewport: { width: 412, height: 800 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' } : { viewport: { width: 1000, height: 640 } });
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
/* синхронна симуляція: перехожі + розмови, як у грі (09-loop.js), без малювання */
const SIM = `window.RZ=window.__rz;window.PEDS=__game.PEDS;window.ALERT=__game.ALERT;for(const k of ['pedTick','pedSeparate','rzTick','roadDist','blocked','bubble','lifeTick'])window[k]=RZ.f[k];window.__rzBusy=function(){/* герой — на людному тротуарі поруч (на самій площі доріжок мало): де в радіусі 15 м найбільше перехожих */const P=__game.P.position;__rzSim(30);let best=null,bn=0;for(const p of PEDS){if(!p.g.visible||p.free||p.crowd||p.cop)continue;let n=0;for(const q of PEDS)if(q.g.visible&&!q.free&&Math.abs(q.g.position.x-p.g.position.x)<15&&Math.hypot(q.g.position.x-p.g.position.x,q.g.position.z-p.g.position.z)<15)n++;if(n>bn){bn=n;best=p}}
 if(best){let x=best.g.position.x,z=best.g.position.z;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2]])if(!blocked(x+a,z+b,.4)&&roadDist(x+a,z+b)>.5){x+=a;z+=b;break}P.set(x,P.y,z)}return {n:bn,at:[Math.round(P.x),Math.round(P.z)]}};window.__rzSim=function(sec,opt){opt=opt||{};const dt=.1,S={maxConv:0,started0:RZ.n.conv,long:0,close:[],far:[],face:[],gest:[],road:[],after:[],seen:new Map(),order:[]};
 const P0=__game.P.position;for(let k=0;k<sec*10;k++){if(k%4===0)PEDS.forEach(p=>{if(p.free)return;p.g.visible=Math.abs(p.g.position.x-P0.x)<150&&Math.abs(p.g.position.z-P0.z)<150&&!(p.inb>0)});/* як у predeploy (pedestrians): показ поруч із героєм */for(const p of PEDS){if(p.free)continue;if(p.g.visible)pedTick(p,dt);else if(p.down>0)pedTick(p,dt);else{p.s+=p.sp*dt;if(p.s>=p.L)pedTick(p,dt)}}pedSeparate(dt);rzTick(dt);lifeTick(dt);if(opt.each)opt.each(k);
  S.maxConv=Math.max(S.maxConv,RZ.cv.length);
  for(const c of RZ.cv){const a=c.a.g.position,b=c.b.g.position,d=Math.hypot(a.x-b.x,a.z-b.z),age=RZ.clk-c.t0;if(!S.seen.has(c))S.seen.set(c,{t0:c.t0,i:0,spk:[]});const s=S.seen.get(c);s.last=RZ.clk;s.i=c.i;
   if(age>4){if(d<.6)S.close.push(+d.toFixed(2));if(d>1.6)S.far.push(+d.toFixed(2));
    for(const[p,q]of[[c.a,c.b],[c.b,c.a]]){const want=Math.atan2(q.g.position.x-p.g.position.x,q.g.position.z-p.g.position.z);let da=want-p.g.rotation.y;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(da>.6)S.face.push(+da.toFixed(2))}
    const ga=!!c.a.g.userData.talk3,gb=!!c.b.g.userData.talk3;if(ga&&gb)S.gest.push('обоє');if(ga!==!!c.a.rzSpk||gb!==!!c.b.rzSpk)S.gest.push('не той');
    if(typeof roadDist==='function'&&roadDist((a.x+b.x)/2,(a.z+b.z)/2)<0)S.road.push([Math.round(a.x),Math.round(a.z)])}
   if(age>45.5)S.long++}
  for(const[c,s]of S.seen)if(!s.done&&RZ.cv.indexOf(c)<0){s.done=RZ.clk;s.why=c.why;s.n=c.i;s.L=c.L.length;s.pa=[c.a.g.position.x,c.a.g.position.z];s.pb=[c.b.g.position.x,c.b.g.position.z];s.A=c.a;s.B=c.b}
  for(const[c,s]of S.seen)if(s.done&&!s.mv&&RZ.clk-s.done>6){s.mv=1;const ma=Math.hypot(s.A.g.position.x-s.pa[0],s.A.g.position.z-s.pa[1]),mb=Math.hypot(s.B.g.position.x-s.pb[0],s.B.g.position.z-s.pb[1]);if(s.why==='договорили'&&s.A.g.visible&&s.B.g.visible&&!s.A.rz&&!s.B.rz&&(ma<.8||mb<.8))S.after.push([+ma.toFixed(1),+mb.toFixed(1)])}}
 const conv=[...S.seen.values()].map(s=>({len:+((s.done||RZ.clk)-s.t0).toFixed(1),lines:s.n??s.i,of:s.L,why:s.why}));
 return {sec,maxConv:S.maxConv,cap:RZ.cap,started:RZ.n.conv-S.started0,conv:conv.slice(0,12),done:conv.filter(c=>c.why==='договорили').length,long:S.long,close:S.close.slice(0,5),closeN:S.close.length,far:S.far.slice(0,5),farN:S.far.length,face:S.face.slice(0,5),faceN:S.face.length,gest:[...new Set(S.gest)],gestN:S.gest.length,road:S.road.slice(0,3),after:S.after,lines:RZ.log.slice(-8).map(x=>x[1])}}`;
try {
  const pc = await open('?noao&nostream', false); const p = pc.page;
  await p.evaluate(SIM);
  if (process.env.RZ_SHOTONLY) { await p.evaluate(() => __rzBusy()); await shot(p, path.join(shots, 'rozmova-pc.png')); await pc.ctx.close(); const ph = await open('?noao&nostream', true); await ph.page.evaluate(SIM); await ph.page.evaluate(() => __rzBusy()); await shot(ph.page, path.join(shots, 'rozmova-telefon.png')); throw 'shots' }
  /* 1. фрази */
  R.phrases = await p.evaluate(() => { const L = RZ.all(), probs = [], c = document.createElement('canvas').getContext('2d'); c.font = 'bold 26px sans-serif'; const W = 384 - 40;
    const wrap = t => { const ws = t.split(' '), l = ['']; for (const w of ws) { const s = l[l.length - 1] ? l[l.length - 1] + ' ' + w : w; if (c.measureText(s).width > W && l[l.length - 1] && l.length < 2) l.push(w); else l[l.length - 1] = s } return l };
    for (const [k, tags, txt] of L) for (const fem of [false, true]) for (const fa of [false, true]) { const s = RZ.f.rzG(txt, fem, fa);
      if (/[{}<>|]/.test(s)) probs.push(['залишились дужки', k, s]); if (!s.trim()) probs.push(['порожня', k, txt]);
      const l = wrap(s); if (l.some(x => c.measureText(x).width > W + 2)) probs.push(['не влазить у хмарку', k, s, Math.round(Math.max(...l.map(x => c.measureText(x).width)))]); }
    /* кожна категорія має фразу в будь-який час і сезон */
    const empty = []; for (const cat of ['pass', 'block', 'greet', 'run', 'hitWit', 'hitWit2', 'punchWit', 'punchWit2', 'punchAns', 'hitAsk', 'hitAns', 'dodge', 'dodge0', 'honk', 'jam', 'buy', 'alert', 'chatHero', 'phone', 'bump', 'bumpA', 'hi', 'hiA'])
      for (const T of [{ w: 1, m: 1 }, { w: 1, n: 1 }, { s: 1, d: 1 }, { s: 1, e: 1 }]) if (!RZ.f.RZL[cat].some(s => { const i = s.indexOf('|'); const t = i > 0 && i < 16 && !/[{<]/.test(s.slice(0, i)) ? s.slice(0, i) : ''; return RZ.f.rzOk(t, T) })) empty.push(cat + ' ' + JSON.stringify(T));
    const dl = RZ.f.RZD.filter(d => d.length < 3).length;
    return { total: L.length, dialogs: RZ.f.RZD.length, probs: probs.slice(0, 20), probN: probs.length, empty, shortDialogs: dl }; });
  log('фрази: ' + JSON.stringify(R.phrases).slice(0, 400));
  if (R.phrases.probN) bad('фрази з помилками', { probs: R.phrases.probs }); if (R.phrases.empty.length) bad('категорія без фраз у якийсь час', { e: R.phrases.empty }); if (R.phrases.shortDialogs) bad('розмова з однієї репліки', {});
  /* 2. біля «Держпрому» 150 с */
  R.pc = await p.evaluate(() => { __game.S.t = 12 * 60; const b = __rzBusy(); return Object.assign(__rzSim(150), { busy: b }) });
  log('ПК 150 с: ' + JSON.stringify(R.pc).slice(0, 600));
  if (R.pc.started < 2) bad('розмови самі не починаються', { started: R.pc.started }); if (R.pc.maxConv > R.pc.cap) bad('розмов більше ліміту', R.pc); if (R.pc.long) bad('розмова довша 45 с', {});
  if (R.pc.closeN) bad('ті, що розмовляють, стоять впритул', { d: R.pc.close }); if (R.pc.farN > 5) bad('ті, що розмовляють, стоять далеко', { d: R.pc.far });
  if (R.pc.faceN > 10) bad('співрозмовники не повернуті одне до одного', { da: R.pc.face, n: R.pc.faceN }); if (R.pc.gestN > 5) bad('жестикулює не той, хто говорить', { g: R.pc.gest, n: R.pc.gestN });
  if (R.pc.road.length) bad('розмова на проїжджій частині', { at: R.pc.road }); if (R.pc.after.length) bad('після розмови не пішли далі', { moved: R.pc.after });
  if (!R.pc.done) bad('жодна розмова не дійшла до кінця', {}); if (R.pc.conv.some(c => c.why === 'договорили' && c.lines < c.of)) bad('розмова скінчилась не всіма репліками', { conv: R.pc.conv });
  /* голос/хмарка: близько до героя репліки показуються (тут без звуку — хмарка) */
  R.bubble = await p.evaluate(() => { const P = __game.P.position; const c = PEDS.filter(q => q.g.visible && !q.free && !q.rz && !q.down && Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) < 12); if (c.length < 2) return { n: c.length };
    const [a, b] = c; for (const q of RZ.cv.slice()) RZ.f.rzStop(q, 'тест'); /* поставити b за 1,1 м від a — інакше пара розходиться раніше першої репліки */ for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, x = a.g.position.x + Math.sin(t) * 1.1, z = a.g.position.z + Math.cos(t) * 1.1; if (!RZ.f.blocked(x, z, .2) && RZ.f.roadDist(x, z) > 1) { b.g.position.x = x; b.g.position.z = z; break } } const cv = RZ.f.rzStart(a, b, ['Привіт! Як ти?', 'Нормально, працюю']); __rzSim(1.5); return { n: c.length, i: cv.i, bub: a.g.userData.bubT || b.g.userData.bubT || null } });
  log('хмарка: ' + JSON.stringify(R.bubble)); if (R.bubble.n >= 2 && !R.bubble.bub) bad('репліка поруч з героєм не показується', R.bubble);
  /* 3. тривога */
  R.alert = await p.evaluate(() => { const was = RZ.cv.length, n0 = RZ.n.conv; ALERT.on = true; const r = __rzSim(20); ALERT.on = false; return { was, during: r.maxConv, started: RZ.n.conv - n0, active: RZ.cv.length } });
  log('тривога: ' + JSON.stringify(R.alert)); if (R.alert.started || R.alert.active) bad('розмова під час тривоги', R.alert);
  /* 3б. подарунок із сумки тому, хто розмовляє (08c-sumka: p.faceP) — розмова закінчується, він дивиться на героя */
  R.gift = await p.evaluate(() => { const P = __game.P.position; const c = PEDS.filter(q => q.g.visible && !q.free && !q.rz && !q.down && Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) < 30); if (c.length < 2) return { n: c.length };
    const [a, b] = c; for (const q of RZ.cv.slice()) RZ.f.rzStop(q, 'тест'); /* поставити b за 1,1 м від a — інакше пара розходиться раніше першої репліки */ for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, x = a.g.position.x + Math.sin(t) * 1.1, z = a.g.position.z + Math.cos(t) * 1.1; if (!RZ.f.blocked(x, z, .2) && RZ.f.roadDist(x, z) > 1) { b.g.position.x = x; b.g.position.z = z; break } } const cv = RZ.f.rzStart(a, b, ['Привіт! Як ти?', 'Нормально, працюю', 'А я в кіно', 'Щасти!']); __rzSim(.5); a.wait = Math.max(a.wait || 0, 2.6); a.faceP = 1; __rzSim(.3); return { n: c.length, active: RZ.cv.includes(cv), why: cv.why || null } });
  log('подарунок: ' + JSON.stringify(R.gift)); if (R.gift.n >= 2 && (R.gift.active || R.gift.why !== 'до героя')) bad('розмова не закінчилась, коли герой подарував річ', R.gift);
  /* 4. збили перехожого */
  R.hit = await p.evaluate(() => { const P = __game.P.position; const V = PEDS.find(q => q.g.visible && !q.free && !q.rz && !q.down && !q.cop && Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) < 10 && PEDS.some(w => w !== q && w.g.visible && !w.free && Math.hypot(w.g.position.x - q.g.position.x, w.g.position.z - q.g.position.z) < 8)); if (!V) return { none: 1 };
    const l0 = RZ.n.lines; V.down = 3; V.downT = 0; __rzSim(.3); const wit = RZ.n.lines - l0; let up = 0; const r = __rzSim(14, { each: () => { if (!(V.down > 0)) up = up || RZ.clk } }); return { wit, up: !!up, lines: RZ.log.slice(-6).map(x => x[1]), after: RZ.n.lines - l0 } });
  log('збили: ' + JSON.stringify(R.hit)); if (!R.hit.none && !R.hit.wit) bad('свідки мовчать, коли збили людину', R.hit);
  if (shots) { /* знімок розмови на ПК */
    await p.evaluate(() => { for (const q of RZ.cv.slice()) RZ.f.rzStop(q, 'тест'); });
    await shot(p, path.join(shots, 'rozmova-pc.png'));
  }
  if (pc.errors.length) bad('помилки сторінки (ПК)', { e: pc.errors.slice(0, 3) });
  await pc.ctx.close();
  /* 5. телефон */
  const ph = await open('?noao&nostream', true); await ph.page.evaluate(SIM);
  R.phone = await ph.page.evaluate(() => { __game.S.t = 12 * 60; const b = __rzBusy(); return Object.assign(__rzSim(90), { busy: b }) });
  log('телефон: ' + JSON.stringify(R.phone).slice(0, 300)); if (R.phone.cap !== 2 || R.phone.maxConv > 2) bad('на телефоні розмов більше 2', R.phone);
  if (shots) await shot(ph.page, path.join(shots, 'rozmova-telefon.png'));
  if (ph.errors.length) bad('помилки сторінки (телефон)', { e: ph.errors.slice(0, 3) });
  await ph.ctx.close();
} catch (e) { if (e !== 'shots') bad('тест упав', { e: String(e && e.stack || e).slice(0, 600) }); }
/* знімок: двоє розмовляють, герой за 4 м, камера дивиться на них */
async function shot(page, file) {
  const ok = await page.evaluate(() => { const P = __game.P; const c = PEDS.filter(q => q.g.visible && !q.free && !q.rz && !q.down && !q.cop && Math.hypot(q.g.position.x - P.position.x, q.g.position.z - P.position.z) < 25);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const a = c[i], b = c[j], d = Math.hypot(a.g.position.x - b.g.position.x, a.g.position.z - b.g.position.z); if (d < .9 || d > 2.4) continue; if (roadDist((a.g.position.x + b.g.position.x) / 2, (a.g.position.z + b.g.position.z) / 2) < .6) continue;
      const D = RZ.f.RZD.find(x => x[0] === '' && x.length >= 5); RZ.f.rzStart(a, b, D.slice(1)); __rzSim(4); const mx = (a.g.position.x + b.g.position.x) / 2, mz = (a.g.position.z + b.g.position.z) / 2;
      /* герой збоку від пари, на 4,5 м */const ux = b.g.position.x - a.g.position.x, uz = b.g.position.z - a.g.position.z, L = Math.hypot(ux, uz) || 1; const sides = [1, -1].map(k => [mx - uz / L * 4.5 * k, mz + ux / L * 4.5 * k]).filter(q => !blocked(q[0], q[1], .4)).sort((q, w) => roadDist(w[0], w[1]) - roadDist(q[0], q[1])); if (!sides.length) continue; const [hx, hz] = sides[0] /* герой — з боку тротуару, не на дорозі */;
      __game.view(hx, hz, Math.atan2(mx - hx, mz - hz) + Math.PI) /* камера дивиться вздовж yaw+π */; P.rotation.y = Math.atan2(mx - hx, mz - hz); window.__shotPair = [a, b]; return true }
    return false });
  if (!ok) { log('немає пари для знімка'); return }
  await page.waitForTimeout(2500); await page.evaluate(() => { const [a, b] = __shotPair; /* знімок у безголовому Chrome малюється довше, ніж живе хмарка, — для знімка тримаємо її */const st = window.setTimeout; window.setTimeout = (f, ms) => ms >= 2000 ? 0 : st(f, ms); for (const g of [a.g, b.g]) if (g.userData.bub) { g.remove(g.userData.bub); g.userData.bub = null } bubble(a.g, RZ.f.rzG(RZ.f.RZD[0][1], a.g.__fem, b.g.__fem)); window.setTimeout = st;
    { const t = document.getElementById('tut'); if (t) t.style.display = 'none'; } for (const e of document.querySelectorAll('div')) if (/^Подсказка|^Площадь Свободы, у метро/.test((e.textContent || '').trim()) && e.children.length < 4) e.style.display = 'none' });
  await page.waitForTimeout(700); await page.screenshot({ path: file, timeout: 240000 }); log('знімок ' + file);
  if (process.env.RZ_YAWTEST === '2') { await page.evaluate(() => { const [a, b] = __shotPair; const P = __game.P.position; const mx = (a.g.position.x + b.g.position.x) / 2, mz = (a.g.position.z + b.g.position.z) / 2; __game.view(P.x, P.z, Math.atan2(mx - P.x, mz - P.z) + Math.PI) }); await page.waitForTimeout(1500); await page.screenshot({ path: file.replace('.png', '-b.png'), timeout: 240000 }) }
}
await browser.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(out, 'rozmovy.json'), JSON.stringify(R, null, 1));
let md = `# Розмови перехожих: автотест\n\n${R.fail.length ? 'Є порушення: ' + R.fail.length : 'Усе добре.'}\n\nФрази: ${R.phrases && R.phrases.total}, розмов: ${R.phrases && R.phrases.dialogs}\n\nПК 150 с: почалось ${R.pc && R.pc.started}, до кінця ${R.pc && R.pc.done}, разом найбільше ${R.pc && R.pc.maxConv} з ${R.pc && R.pc.cap}\n\nТелефон 90 с: почалось ${R.phone && R.phone.started}, разом найбільше ${R.phone && R.phone.maxConv}\n`;
for (const f of R.fail) md += `\n- ${JSON.stringify(f)}`;
fs.writeFileSync(path.join(out, 'rozmovy.md'), md); console.log(md);
process.exit(R.fail.length ? 1 : 0);
