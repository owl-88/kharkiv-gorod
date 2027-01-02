// Пам'ять телефону при телепорті (30.12.2026, власник: «перезагрузилась игры, когда телепорт дал на бекетова»,
// «проверь почему она все время возвращается / Телефон не самый слабый, а она возвращается»).
// Причина, чому поверталось: попередні тести пам'яті (mem_long, mem_tiles) мірили лише РІСТ (друге коло проти першого, квадрат тримає свої копії),
// і то на сторінці ?nofree — а скільки гра тримає всього, ніхто не мірив. Кожна нова робота (квадрати, будинки-пам'ятки за відстанню, метро, зебри, дерева)
// додавала свої мегабайти, і гра на телефоні підходила до межі Safari; телепорт (за кадр — нові квадрати, нові будинки, нові текстури) її переступав.
// Тут: телефон, гра як у гравця (без ?nofree, пам'ять звільняється), телепорт по сітці всієї карти (межі — з будинків міста, крок 400 м, плюс метро «Архітектора
// Бекетова»), на кожній точці чекаємо, поки довантажаться квадрати й піде на відеокарту все потрібне. Міряємо «пам'ять гри»: JS-купа + масиви (ArrayBuffer, CDP)
// + буфери й текстури на відеокарті (облік викликів WebGL). Межі — абсолютні (BUDGET), підіймати лише за згодою власника, як допуски в known.json.
// checkTeleport(page) → { info, items: [{ why } | { broken }] }. Сторінку відкривати з GPU_HOOK у addInitScript (до завантаження гри).
/* заміри 30.12 (Chrome телефону, 31 точка): версія з сайту 52706d9 — старт 874, жива 1070, після туру 1070 МБ, 5 помилок коду; з виправленнями — 731 / 869 / 862, JS 486.
   Межі — заміри +5 %, сирий пік (без прибирання) з більшим запасом. */
export const BUDGET = {
  liveMB: 915,      // найбільша «жива» пам'ять гри під час туру: заміри з прибиранням сміття під час довантаження й після нього (повторюваний)
  peakMB: 1050,      // найбільша пам'ять без прибирання сміття (залежить від того, коли спрацює збирач, — межа з запасом)
  retMB: 905,       // після туру й прибирання сміття (те, що гра тримає постійно)
  jsRetMB: 510,     // з них JS: купа + масиви
};
export const STEP = 400;
export const WAIT_MS = 150000; /* скільки чекаємо довантаження квадратів на точці (02.01.2027: 90 → 150 с, owl) */
export function GPU_HOOK() {
  const M = window.__gm = { buf: 0, tex: 0 }; const BS = new WeakMap(), TS = new WeakMap();
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue; const P = C.prototype; const o = {};
    for (const k of ['bindBuffer', 'bufferData', 'deleteBuffer', 'bindTexture', 'texImage2D', 'texStorage2D', 'deleteTexture']) o[k] = P[k];
    P.bindBuffer = function (t, b) { (this.__bb = this.__bb || {})[t] = b; return o.bindBuffer.call(this, t, b); };
    P.bufferData = function (t, d) { const b = this.__bb && this.__bb[t]; const n = typeof d === 'number' ? d : (d && d.byteLength) || 0; if (b) { M.buf += n - (BS.get(b) || 0); BS.set(b, n); } return o.bufferData.apply(this, arguments); };
    P.deleteBuffer = function (b) { if (b && BS.has(b)) { M.buf -= BS.get(b); BS.delete(b); } return o.deleteBuffer.call(this, b); };
    P.bindTexture = function (t, x) { this.__bt = x; return o.bindTexture.call(this, t, x); };
    const tadd = (gl, k, n) => { const x = gl.__bt; if (!x) return; const r = TS.get(x) || {}; M.tex += n - (r[k] || 0); r[k] = n; TS.set(x, r); };
    P.texImage2D = function (...a) { let w, h, l = a[1]; if (a.length >= 9) { w = a[3]; h = a[4]; } else { const im = a[5]; w = im && (im.width || im.videoWidth); h = im && (im.height || im.videoHeight); } if (w && h) tadd(this, 'l' + l, w * h * 4); return o.texImage2D.apply(this, a); };
    P.texStorage2D = function (t, lv, f, w, h) { tadd(this, 's', w * h * 4 * (lv > 1 ? 1.34 : 1)); return o.texStorage2D.apply(this, arguments); };
    P.deleteTexture = function (x) { const r = x && TS.get(x); if (r) { for (const k in r) M.tex -= r[k]; TS.delete(x); } return o.deleteTexture.call(this, x); };
  }
}
export async function checkTeleport(page, { log = () => {}, budget = BUDGET } = {}) {
  const items = [], info = { pts: [] };
  let cdp; try { cdp = await page.context().newCDPSession(page); } catch (e) { items.push({ broken: 'немає CDP — пам\'ять не заміряно: ' + e.message }); return { info, items }; }
  const ok = await page.evaluate(() => ({ gm: !!window.__gm, go: typeof admGo === 'function', free: !/[?&]nofree/.test(location.search), mob: !!(window.__tiles && __game), freed: window.__freed || null }));
  if (!ok.gm) { items.push({ broken: 'немає обліку відеопам\'яті (__gm) — GPU_HOOK не поставлено до завантаження' }); return { info, items }; }
  if (!ok.go) { items.push({ broken: 'немає admGo — телепорт не перевірено' }); return { info, items }; }
  if (!ok.free) { items.push({ broken: 'сторінка з ?nofree — пам\'ять не звільняється, як у гравця' }); return { info, items }; }
  const samp = async () => { const h = await cdp.send('Runtime.getHeapUsage'); const g = await page.evaluate(() => ({ buf: __gm.buf, tex: __gm.tex })); const heap = h.usedSize / 1048576, ab = (h.backingStorageSize || 0) / 1048576, gpu = (g.buf + g.tex) / 1048576; return { heap, ab, gbuf: g.buf / 1048576, gtex: g.tex / 1048576, js: heap + ab, gpu, all: heap + ab + gpu }; };
  const gc = async () => { for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(400); return samp(); };
  const R = o => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'number' ? Math.round(o[k]) : o[k]; return r; };
  /* сітка по всій карті: межі з будинків міста (не з точок), крок STEP; порядок — стрибками через усю карту, як телепорт з адмін-карти */
  const pts = await page.evaluate(step => { const D = __game.D; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const b of D.b) { if (b.part || !b.p || !b.p.length) continue; for (const [x, z] of b.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } }
    const L = []; for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) L.push([Math.round(x), Math.round(z)]);
    const bk = D.pts.filter(p => p.t === 'metro' && /Бекетов/.test(p.n || p.name || '')); const out = []; const n = L.length, k = Math.max(1, Math.round(n * .38)); for (let i = 0; i < n; i++) out.push(L[(i * k) % n]);
    const seen = new Set(), res = []; for (const p of (bk.length ? [[Math.round(bk[0].x), Math.round(bk[0].z)]] : [[810, 550]]).concat(out)) { const key = p.join(); if (!seen.has(key)) { seen.add(key); res.push(p); } } return res; }, STEP);
  if (pts.length < 12) { items.push({ broken: 'на сітці лише ' + pts.length + ' точок — карту не обійдено' }); return { info, items }; }
  const st = R(await gc()); info.start = st; log('старт ' + JSON.stringify(st));
  let peak = { all: 0 }, worst = null, live = { all: 0 }, lworst = null;
  for (const [x, z] of pts) {
    await page.evaluate(([x, z]) => admGo(x, z), [x, z]);
    const t0 = Date.now(); let pk = { all: 0 }, lv = { all: 0 }, done = false, n = 0;
    while (Date.now() - t0 < WAIT_MS) { await page.waitForTimeout(400); const v = await samp(); if (v.all > pk.all) pk = v; n++;
      if (n % 5 === 3) { const g = await gc(); if (g.all > lv.all) lv = g; }/* жива пам'ять посеред довантаження: нові квадрати ще в JS, старі ще не віддані */
      const w = await page.evaluate(() => { const T = __tiles, p = __game.P.position; let need = 0; for (const t of T.TLQ.values()) if (t.fns.length && !t.objs && Math.hypot(t.cx - p.x, t.cz - p.z) < 330) need++; return { need, cur: !!T.cur(), upq: (window.__UPQ || []).length }; });
      if (!w.need && !w.cur && !w.upq && n >= 6) { done = true; break; } }
    { const g = await gc(); if (g.all > lv.all) lv = g; }
    const e = R(pk); e.live = Math.round(lv.all); e.ljs = Math.round(lv.js); e.lgpu = Math.round(lv.gpu); e.x = x; e.z = z; e.s = Math.round((Date.now() - t0) / 1000); if (!done) e.notDone = true; info.pts.push(e);
    if (pk.all > peak.all) { peak = pk; worst = [x, z]; }
    if (lv.all > live.all) { live = lv; lworst = [x, z]; }
    log('телепорт ' + x + ',' + z + ' ' + JSON.stringify(e));
  }
  const end = R(await gc()); info.end = end; info.peak = Object.assign(R(peak), { x: worst[0], z: worst[1] }); info.live = Object.assign(R(live), { x: lworst[0], z: lworst[1] }); log('кінець ' + JSON.stringify(end));
  const nd = info.pts.filter(p => p.notDone); /* 30.12: окремо в повній перевірці за 60 с не довантажувались 6–14 точок з 31 (залежить від машини) — 90 с на точку, зламано лише коли не довантажилась більше половини. 02.01.2027 (owl «Дай 150 с и выкладывай»): 150 с на точку — у повній перевірці 16 з 31 не встигли за 90 с, і версія з сайту на тих самих точках теж не встигала (повільна машина, не гра); межі пам'яті не змінено */ if (nd.length > info.pts.length / 2) items.push({ broken: 'на ' + nd.length + ' точках квадрати не довантажились за ' + WAIT_MS / 1000 + ' с — пам\'ять там не заміряно до кінця' });
  const where = 'телепорт ' + worst[0] + ', ' + worst[1];
  if (budget.liveMB && live.all > budget.liveMB) items.push({ why: 'жива пам\'ять гри під час телепортів по карті ' + Math.round(live.all) + ' МБ (телепорт ' + lworst[0] + ', ' + lworst[1] + ': JS ' + Math.round(live.js) + ', відеокарта ' + Math.round(live.gpu) + ') — більше межі ' + budget.liveMB + ' МБ' });
  if (budget.peakMB && peak.all > budget.peakMB) items.push({ why: 'пік пам\'яті гри під час телепортів по карті ' + Math.round(peak.all) + ' МБ (' + where + ': JS ' + Math.round(peak.js) + ', відеокарта ' + Math.round(peak.gpu) + ') — більше межі ' + budget.peakMB + ' МБ' });
  if (budget.retMB && end.all > budget.retMB) items.push({ why: 'після телепортів по всій карті гра тримає ' + end.all + ' МБ (JS ' + end.js + ', відеокарта ' + end.gpu + ') — більше межі ' + budget.retMB + ' МБ' });
  if (budget.jsRetMB && end.js > budget.jsRetMB) items.push({ why: 'JS-пам\'ять після телепортів ' + end.js + ' МБ (купа ' + end.heap + ', масиви ' + end.ab + ') — більше межі ' + budget.jsRetMB + ' МБ' });
  return { info, items };
}
