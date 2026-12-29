// Пам'ять у довгій грі (26.12.2026, власник: «почему-то происходит перезагрузка во время игры», «Шел по карте»).
// Причина: квадрат, прибраний за спиною героя (tileDrop), лишав посилання на свій дрібний рельєф (t.fine) — масиви вершин усіх
// пройдених квадратів не звільнялися, +170 МБ за кожен відрізок ходьби; на iPhone Safari вбиває вкладку, і гра перезавантажується.
// checkPamyat(page, dev) → { info, items: [{ why }] }. Перевіряє:
//  1) прибраний квадрат не тримає жодного свого обʼєкта, що вже не в сцені (причина багу, будь-яке поле квадрата);
//  2) два однакові кола через усю карту (межі — з будинків міста), старт і кінець в одній точці: пам'ять масивів (ArrayBuffer) і JS-купа після двох кіл
//     не більші, ніж до першого, понад поріг; число геометрій і текстур після другого кола не більше, ніж після першого (перше коло — прогрів:
//     фасади й вивіски малюються при першій появі).
export const LIM = { abMB: 40, heapMB: 30, geoPct: 10, texPct: 10 };
/* лічильник текстур ставимо якомога раніше (predeploy — одразу після відкриття сторінки): інакше фасади, намальовані наперед під час попередніх перевірок
   (stream_seams уже проїжджає всю карту), не рахуються як «готові», і їхня перша поява в кадрі на другому колі виглядає як ріст (29.12: newTex 0, pendTex 0) */
export async function texCount(page) {
  await page.evaluate(() => { if (window.__pmTX) return; const X = window.__pmTX = { L: [], n: 0 }; for (const n of ['Texture', 'CanvasTexture']) { const C = THREE[n]; THREE[n] = class extends C { constructor(...a) { super(...a); X.n++; X.L.push(new WeakRef(this)); } }; } });
}
export async function checkPamyat(page, dev, { log = () => {} } = {}) {
  const items = [], info = { loops: [] };
  let cdp = null; try { cdp = await page.context().newCDPSession(page); } catch (e) { items.push({ broken: 'немає CDP — пам\'ять не заміряно: ' + e.message }); return { info, items }; }
  const heap = async () => { for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return { heapMB: Math.round(h.usedSize / 1048576), abMB: h.backingStorageSize === undefined ? null : Math.round(h.backingStorageSize / 1048576) }; };
  /* облік текстур: кожна нова текстура (Texture/CanvasTexture) — слабке посилання; за коло рахуємо нові й ті, що створені, але ще не на відеокарті
     (фасади малюються наперед і потрапляють на відеокарту при першій появі в кадрі — це не ріст) */
  await texCount(page);
  const loop = (base) => page.evaluate(([mob, base]) => new Promise(res => {
    const G = __game, D = G.D, T = window.__tiles; if (!T) { res(JSON.stringify({ broken: 'немає __tiles' })); return; }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const b of D.b) { if (b.part || !b.p || !b.p.length) continue; const [x, z] = b.p[0]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const ix = (x1 - x0) * .1, iz = (z1 - z0) * .1; const A = [x0 + ix, z0 + iz], B = [x1 - ix, z0 + iz], C = [x1 - ix, z1 - iz], E = [x0 + ix, z1 - iz], route = [A, C, B, E, A]; /* коло: дві діагоналі й два боки карти, ~5 км */
    const step = 25 / (mob ? 30 : 60), n0 = T.TLS.n; let seg = 0, s = 0, fr = 0, drops = 0; const had = new Set();
    const X = window.__pmTX, nx0 = X.n; G.P.position.set(A[0], __TH(A[0], A[1]), A[1]); T.tick(true); if (base) seg = route.length;
    const fin = () => { G.P.position.set(A[0], __TH(A[0], A[1]), A[1]); T.tick(true); let f = 0; const w = () => { if (++f < 4) { requestAnimationFrame(w); return; }
        /* 1) прибрані квадрати: жодного обʼєкта поза сценою в їхніх полях */
        const held = []; const isO = v => v && v.isObject3D; const inScene = o => { let q = o; while (q.parent) q = q.parent; return q === G.scene; };
        for (const t of T.TLQ.values()) { if (t.objs) continue; let n = 0, ex = ''; for (const [k, v] of Object.entries(t)) { const L = Array.isArray(v) ? v : [v]; for (const o of L) if (isO(o) && !inScene(o)) { n++; if (!ex) ex = k; } } if (n) held.push({ tile: t.k, n, field: ex }); }
        let pend = 0; X.L = X.L.filter(w => { const t = w.deref(); if (!t) return false; if (!G.R.properties.get(t).__webglTexture) pend++; return true; });
        const M = G.R.info.memory; res(JSON.stringify({ newTex: X.n - nx0, pendTex: pend, frames: fr, built: T.TLS.n - n0, dropped: drops, held: held.slice(0, 10), heldN: held.length, geo: M.geometries, tex: M.textures })); }; requestAnimationFrame(w); };
    const run = () => { const t1 = performance.now(); while (performance.now() - t1 < 40) { if (seg + 1 >= route.length) { fin(); return; }
        const [ax, az] = route[seg], [bx, bz] = route[seg + 1], L = Math.hypot(bx - ax, bz - az), k = Math.min(1, s / L), x = ax + (bx - ax) * k, z = az + (bz - az) * k; G.P.position.set(x, __TH(x, z), z); T.tick(); fr++; s += step; if (s > L) { seg++; s = 0; }
        if (fr % 30 === 0) for (const t of T.TLQ.values()) { if (t.objs) had.add(t.k); else if (had.delete(t.k)) drops++; } }
      /* кадр раз на 40 мс — нові квадрати потрапляють на відеокарту, як у грі */
      requestAnimationFrame(run); }; run(); }), [dev !== 'ПК', base]);
  for (let i = 0; i < 3; i++) { const t0 = Date.now(); const r = JSON.parse(await loop(i === 0)); if (r.broken) { items.push({ broken: r.broken }); return { info, items }; } Object.assign(r, await heap()); r.s = Math.round((Date.now() - t0) / 1000); info.loops.push(r); log('коло ' + (i + 1) + ': ' + JSON.stringify(r)); }
  const [o, a, b] = info.loops;
  if (b.dropped < 10) items.push({ broken: 'за коло прибрано лише ' + b.dropped + ' квадратів — довгу гру не перевірено' });
  if (b.heldN > b.held.length) items.push({ why: 'усього прибраних квадратів з обʼєктами поза сценою: ' + b.heldN + ' (нижче — перші ' + b.held.length + ')' });
  for (const h of b.held) items.push({ why: 'прибраний квадрат ' + h.tile + ' тримає ' + h.n + ' обʼєктів поза сценою (поле ' + h.field + ') — їхні вершини не звільняються' });
  /* та сама точка, ті самі квадрати навколо: після двох кіл масивів вершин не більше, ніж до першого (+поріг). Зі старою помилкою: 210 → 1025 МБ */
  if (o.abMB !== null && b.abMB - o.abMB > LIM.abMB) items.push({ why: 'масиви вершин ростуть: на старті кола ' + o.abMB + ' МБ, після двох кіл через карту ' + b.abMB + ' МБ на тому ж місці (поріг +' + LIM.abMB + ')' });
  if (a.abMB === null) items.push({ broken: 'Chrome не дав backingStorageSize — пам\'ять масивів не заміряно' });
  if (b.heapMB - o.heapMB > LIM.heapMB) items.push({ why: 'JS-купа росте: ' + o.heapMB + ' → ' + b.heapMB + ' МБ за два кола (поріг +' + LIM.heapMB + ')' });
  if (b.geo > a.geo * (1 + LIM.geoPct / 100)) items.push({ why: 'геометрій на відеокарті більшає: ' + a.geo + ' → ' + b.geo + ' за коло (поріг +' + LIM.geoPct + '%)' });
  /* на другому колі ті самі будинки: нових текстур майже немає (на 26.12 — 0 після 1047 на першому); на відеокарті більше лише на ті, що вже були створені */
  if (b.newTex > Math.max(30, a.newTex * LIM.texPct / 100)) items.push({ why: 'на другому колі створено ' + b.newTex + ' нових текстур (на першому ' + a.newTex + ') — текстури квадратів не беруться з кешу' });
  if (b.tex > (a.tex + a.pendTex) * (1 + LIM.texPct / 100)) items.push({ why: 'текстур на відеокарті більшає: ' + a.tex + ' (+' + a.pendTex + ' готових) → ' + b.tex + ' за коло (поріг +' + LIM.texPct + '%)' });
  return { info, items };
}
