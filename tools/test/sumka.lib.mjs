// Сумка (22.12, owl «Делай всё»): покупки едят на ходу, надевают, носят в руке, дарят, кладут на полку, выбрасывают в урну, сдают в магазин; фонарик, зонт, фото, наушники, карта, павербанк. Самокат убран 23.12 (owl «Убери тогда самокат»).
// Блокирующие проверки (ключ sumka в predeploy.mjs):
//   вещь в руке не входит в туловище и голову (на ходу, все модели);
//   луч фонарика не длиннее расстояния до стены (стена ищется отдельно, по blocked());
//   самоката нет ни в магазинах, ни в каталоге; у кого он был куплен (сумка, рука, полка) — убран, деньги вернули;
//   еда, одежда, подарок, урна, полка дома, сдача в магазин, сохранение, мини-карта без заряда, бумажная карта, снимок — работают.
export async function checkSumka(page, dev, { shotDir = null, fs = null, path = null } = {}) {
  const out = [];
  const log = (m) => { if (process.env.BAG_LOG) console.log(dev + ': ' + m); };
  const ok = await page.evaluate(() => typeof window.__bag === 'object' && typeof __bag.run === 'function');
  /* функции теста выполняются внутри скрипта игры (running, S, P, K — его переменные) */
  const ev = (f, a) => page.evaluate(([s, a]) => __bag.run(s, a), [f.toString(), a]);
  if (!ok) return [{ why: 'модуль сумки не загружен (нет window.__bag)' }];
  await ev(() => { if (!running) begin(null, 'derzh'); window.__bagQ = window.__q && __q.get ? __q.get() : null; if (window.__q) __q.set('low'); closeMenu(); if (typeof closeMap === 'function' && mapOpen()) closeMap(); if (inCar) { inCar = null; P.visible = true; } window.__fc = null; for (const k in K) K[k] = 0; });
  await page.waitForTimeout(600);
  const shot = async (name) => { if (!shotDir) return; await page.screenshot({ path: path.join(shotDir, `${dev}-${name}.png`), timeout: 120000 }); };
  /* камера сбоку-спереди героя для снимков */
  const T0 = Date.now();
  const close = (side = 1, dist = 2.2, h = 1.35) => ev(([s, d, hh]) => { const a = P.rotation.y + s * 0.9, x = P.position.x + Math.sin(a) * d, z = P.position.z + Math.cos(a) * d, y = P.position.y; window.__fc = [x, y + hh, z, P.position.x, y + 1.05, P.position.z]; }, [side, dist, h]);
  // ---- 1. вещь в руке не в теле
  const models = [['Кофе с собой', 'cup'], ['Шаурма с собой', 'wrap'], ['Букет', 'flowers'], ['Пакет продуктов', 'bag'], ['Торт', 'cake'], ['Фонарик', 'torch'], ['Фотоаппарат', 'cam'], ['Зонт', 'umb'], ['Магнит', 'box']];
  for (const [n, h] of (process.env.BAG_FROM ? [] : models)) {
    log('рука ' + n + ' ' + ((Date.now() - T0) / 1000).toFixed(0) + ' с');
    await ev((n) => { const B = __bag; B.bagS().hand = null; B.BAG.mk = ''; bagPut(n); B.bagHold(n); if (n === 'Зонт') B.BAG.umb = true; K.KeyW = 1; }, n);
    const r = await ev(() => new Promise(res => { const bad = []; let f = 0, seen = 0; const V = THREE.Vector3, a = new V(), b = new V(), c = new V(), hd = new V(), q = new V();
      const segD = (p, A, B) => { const ab = b.copy(B).sub(A), t = Math.max(0, Math.min(1, q.copy(p).sub(A).dot(ab) / ab.lengthSq())); return p.distanceTo(c.copy(A).addScaledVector(ab, t)); };
      const tk = () => { const r3 = P.userData.r3, M = __bag.BAG.model; if (r3 && M) { seen++; const pb = r3.bones[P3.FI.pelvis].getWorldPosition(new V()), sb = r3.bones[P3.FI.spine_03].getWorldPosition(new V()); r3.bones[P3.FI.Head].getWorldPosition(hd); hd.y += .08;
          M.updateMatrixWorld(true); M.traverse(o => { if (!o.isMesh || !o.visible) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; for (let i = 0; i < 8; i++) { a.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld); const p = a.clone();
              const dT = segD(p, pb, sb), dH = p.distanceTo(hd); if (dT < 0.09) bad.push('в туловище ' + dT.toFixed(2)); else if (dH < 0.09) bad.push('в голове ' + dH.toFixed(2)); } }); }
        if (++f < 12) { step(0.05, performance.now()); p3Tick(0.05); bagPost(0.05); tk(); } else res({ bad: [...new Set(bad)].slice(0, 3), seen }); }; tk(); }));
    if (!r.seen) out.push({ item: n, why: 'вещь в руке не видна (нет модели или 3D-тела)' });
    for (const w of r.bad) out.push({ item: n, why: 'вещь в руке ' + w + ' м от оси тела' });
    if (shotDir && ['cup', 'flowers', 'umb', 'cam'].includes(h)) { await ev(() => { K.KeyW = 0; }); await page.waitForTimeout(500); await close(1); await page.waitForTimeout(400); await shot('hand-' + h); await ev(() => { window.__fc = null; }); }
    await ev(() => { K.KeyW = 0; __bag.bagStow(true); const n = Object.keys(S.inv); for (const k of n) delete S.inv[k]; });
  }
  log('фонарик');
  // ---- 2. фонарик: луч не сквозь стену
  if (!process.env.BAG_FROM) {
    await ev(() => { for (const k in K) K[k] = 0; begin(null, 'derzh'); });
    await page.waitForTimeout(1500);
    const r = await ev(() => new Promise(res => { const B = __bag;
      /* стена в 4–12 м по горизонтали: ищем направление, где blocked() срабатывает на этом расстоянии; нет у героя — ищем свободное место рядом (до 80 м) и ставим героя туда
         (в predeploy герой после замеров «Тормозов» стоит где угодно — 23.12 стены рядом не нашлось) */
      const wallDir = (x0, z0) => { for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; for (let d = .5; d < 12; d += .2) { if (__blk(x0 + Math.sin(a) * d, z0 + Math.cos(a) * d, .02)) { if (d > 3.5) return [a, d]; break; } } } return null; };
      let x0 = P.position.x, z0 = P.position.z, best = wallDir(x0, z0);
      for (let r = 4; r <= 80 && !best; r += 4) for (let k = 0; k < 16 && !best; k++) { const x = P.position.x + Math.sin(k / 16 * Math.PI * 2) * r, z = P.position.z + Math.cos(k / 16 * Math.PI * 2) * r; if (__blk(x, z, .4) || (typeof onCarriage === 'function' && onCarriage(x, z, 0))) continue; const w = wallDir(x, z); if (w) { best = w; x0 = x; z0 = z; } }
      if (!best) { res({ skip: 'рядом нет стены' }); return; }
      if (x0 !== P.position.x || z0 !== P.position.z) { P.position.x = x0; P.position.z = z0; P.position.y = TH(x0, z0); }
      const [a, wd] = best; bagPut('Фонарик'); B.bagHold('Фонарик'); B.BAG.lit = true; P.rotation.y = a; P.userData.hd = a; P.userData.dir = a; P.userData.v = 0; S.t = 22 * 60;
      let f = 0, mx = 0; const tk = () => { P.rotation.y = a; P.userData.hd = a; const L = B.BAG.beamL || 0, lt = B.BAG.light; if (L > mx) mx = L; if (++f < 10) { step(0.05, performance.now()); p3Tick(0.05); bagPost(0.05); tk(); } else {
        /* горизонтальная длина луча против расстояния до стены от руки */const M = B.BAG.model; const o = M ? M.localToWorld(new THREE.Vector3(0, 0, .11)) : P.position; const ho = Math.hypot(o.x - x0, o.z - z0);
        res({ wd, mx, dist: lt ? lt.distance : 0, on: !!(lt && lt.intensity > 0), ho, vis: !!(B.BAG.beam && B.BAG.beam.visible) }); } }; tk(); }));
    if (r.skip) out.push({ why: 'фонарик: тест не нашёл стену рядом (' + r.skip + ')', test: 1 });
    else { if (!r.on || !r.vis) out.push({ why: 'фонарик не светит (луч или свет выключены)' });
      const hz = r.mx * Math.cos(Math.atan(.18)); if (hz > r.wd + .5) out.push({ why: `луч фонарика проходит сквозь стену: ${hz.toFixed(1)} м при стене в ${r.wd.toFixed(1)} м` }); }
    if (shotDir) { await close(-1, 3.2, 1.6); await page.waitForTimeout(400); await shot('torch-night'); await ev(() => { window.__fc = null; }); }
    await ev(() => { __bag.BAG.lit = false; __bag.bagStow(true); delete S.inv['Фонарик']; S.t = 12 * 60; });
  }
  log('самокат убран');
  await ev(() => { for (const k in K) K[k] = 0; begin(null, 'derzh'); });
  await page.waitForTimeout(1500);
  // ---- 3. самоката нет: не продаётся, старое сохранение с самокатом не ломается, деньги назад
  {
    const r = await ev(() => { const B = __bag, bad = []; try {
      if (B.BI['Самокат']) bad.push('самокат всё ещё в каталоге вещей');
      for (const z of Z) { const L = (z.acts || []); for (const a of L) if (a && /самокат/i.test(String(a[0]))) { bad.push('самокат продаётся: ' + (z.name || '?')); break; } if (bad.length > 3) break; }
      const b = B.bagS(); if (b.hand) B.bagStow(true); const m0 = S.money;
      S.inv['Самокат'] = 2; b.hand = 'Самокат'; b.shelf['Самокат'] = 1; delete b.noScoot; B.bagS();
      if (S.inv['Самокат'] || b.hand === 'Самокат' || b.shelf['Самокат']) bad.push('самокат из старого сохранения остался в сумке, руке или на полке');
      if (S.money - m0 !== 4 * 3500) bad.push('за самокат из старого сохранения вернули ' + (S.money - m0) + ' ₴ вместо ' + 4 * 3500);
      const m1 = S.money; delete b.noScoot; B.bagS(); if (S.money !== m1) bad.push('деньги за самокат вернули повторно');
      S.money = m0; for (let i = 0; i < 20; i++) B.bagPost(.05);
    } catch (e) { bad.push('ошибка: ' + String(e && e.message || e)); } return bad; });
    log('самокат убран: ' + JSON.stringify(r));
    for (const w of r) out.push({ why: w });
  }
  log('остальное');
  // ---- 4. еда, одежда, подарок, урна, сдача, полка, сохранение, телефон, карта, снимок
  const fx = await ev(() => new Promise(async res => { const B = __bag, bad = [], w = ms => new Promise(r => setTimeout(r, ms));
    try {
      /* еда на ходу */bagPut('Кофе с собой'); B.bagHold('Кофе с собой'); S.en = 50; const a = B.bagUse(); if (!a || a[1] !== 'ГЛОТОК') bad.push('кофе в руке: нет действия «глоток»'); a && a[2](); if (Math.round(S.en) !== 56) bad.push('глоток кофе не добавил энергию (' + S.en + ')');
      B.bagBite(); B.bagBite(); if (B.bagS().hand !== 'Пустой стаканчик') bad.push('после кофе в руке не пустой стаканчик: ' + B.bagS().hand);
      if (typeof ctxAct === 'function') { const c = bagCtx(); if (B.bagUrn() ? !c : false) bad.push('кнопка телефона не предлагает урну'); }
      B.bagStow(true); delete S.inv['Пустой стаканчик'];
      bagPut('Шаурма с собой'); S.fo = 30; B.bagMenu2(); const bt = [...document.querySelectorAll('#box button')].find(b => /Шаурма/.test(b.textContent)); if (!bt) bad.push('в меню сумки нет купленной шаурмы'); else { bt.click(); const e = [...document.querySelectorAll('#box button')].find(b => /Съесть/.test(b.textContent)); if (!e) bad.push('у шаурмы нет «Съесть»'); else { e.click(); if (S.fo < 70) bad.push('шаурма из сумки не добавила сытость (' + S.fo + ')'); } } closeMenu(); delete S.inv['Обёртка'];
      /* одежда */HERO.hatT = 'none'; applyHero(); bagPut('Шапка'); B.bagWear('Шапка'); if (HERO.hatT !== 'knit') bad.push('шапка из сумки не надета'); if (S.inv['Шапка']) bad.push('надетая шапка осталась в сумке');
      bagPut('Варежки'); B.bagWear('Варежки'); if (heroOpts(HERO, true).gloves !== 0x8b1e1e) bad.push('варежки не надеты');
      /* подарок */const pf = () => PEDS.find(q => q.g.visible && !q.cop && !q.down && !q.free); let p = pf(); /* после begin прохожие появляются за несколько кадров */for (let i = 0; i < 240 && !p; i++) { const t = performance.now(); step(.05, t); if (typeof p3Tick === 'function') p3Tick(.05); p = pf(); } if (!p) bad.push('нет прохожего для подарка'); else { p.g.position.set(P.position.x + 1.2, p.g.position.y, P.position.z); p.gifted = 0; KWst.reputation = 4; B.bagS().gd = { day: -1, v: 0 }; bagPut('Роза'); if (!B.bagPed()) bad.push('прохожий в 1,2 м не найден для подарка'); B.bagGift(p, 'Роза'); if (Math.abs(KWst.reputation - 4.1) > .001) bad.push('подарок не поднял репутацию (' + KWst.reputation + ')'); if (S.inv['Роза']) bad.push('подаренная роза осталась в сумке'); B.bagGift(p, 'Роза'); KWst.reputation = 5; S.rep = 5; kwHud(); }
      /* урна */const u = D.pts.find(q => q.t === 'bin' && !__blk(q.x + 1, q.z, .3)); if (!u) bad.push('нет урны'); else { P.position.set(u.x + 1, P.position.y, u.z); bagPut('Пустая бутылка'); if (!B.bagTrash(false, 'Пустая бутылка')) bad.push('рядом с урной выбросить не получилось'); if (S.inv['Пустая бутылка']) bad.push('выброшенное осталось в сумке'); }
      /* сдать в магазин */const z = Z.find(q => q.a === 'shop:hardware') || Z.find(q => q.a === 'shop:electronics'); if (!z) bad.push('нет магазина для сдачи'); else { bagPut('Фонарик'); const L = z.acts.map(q => q[0]); if (!L.includes('Сдать покупку (½ цены)')) bad.push('в магазине нет «Сдать покупку»'); if (!L.some(n => /Фонарик/.test(n))) bad.push('фонарик не продаётся в ' + z.a); const m0 = S.money; B.bagReturnMenu(z); const sb = [...document.querySelectorAll('#box button')].find(b => /Сдать: Фонарик/.test(b.textContent)); if (!sb) bad.push('нет кнопки «Сдать: Фонарик»'); else sb.click(); if (S.money - m0 !== Math.floor(B.bagPrice(z, 'Фонарик') / 2) || !(S.money > m0)) bad.push('сдача не вернула половину цены'); closeMenu(); delete S.inv['Фонарик'];
        const c = Z.find(q => q.a === 'cafe'); if (c && !c.acts.some(q => q[0] === 'Кофе с собой')) bad.push('в кафе нет «Кофе с собой»'); }
      /* сохранение */B.bagS().shelf = { 'Кружка': 1 }; bagPut('Зонт'); B.bagHold('Зонт'); save(); const sv = JSON.parse(localStorage.getItem('kharkiv-city-v3')); if (!sv.bag || sv.bag.hand !== 'Зонт' || !sv.bag.shelf['Кружка']) bad.push('сумка не сохраняется (рука, полка)'); B.bagStow(true); delete S.inv['Зонт'];
      /* полка дома */if (typeof enterApt === 'function') { if (!S.home) { const h = (window.__hl && __hl() || [])[0]; S.home = h ? Object.assign({ rooms: 1, x: h.dx + h.nx * 1.6, z: h.dz + h.nz * 1.6 }, h) : null; /* як у грі (homePick): точка біля під'їзду x/z, інакше вихід з квартири ставив героя в undefined */ } if (S.home) { try { enterApt(); } catch (e) { bad.push('квартира не открылась: ' + e.message); } await w(300); bagTick(0.1); bagTick(0.1); if (APT.on) { const zs = Z.find(q => q.bagShelf); if (!zs) bad.push('в квартире нет полки'); bagPut('Магнит'); B.bagShelfPut('Магнит'); if (S.inv['Магнит'] || !B.bagS().shelf['Магнит']) bad.push('положить на полку не получилось'); B.bagShelfTake('Магнит'); if (!S.inv['Магнит']) bad.push('взять с полки не получилось'); delete S.inv['Магнит']; exitApt(); } } }
      B.bagS().shelf = {};
      /* телефон без заряда — мини-карты нет */B.bagS().ph = 0; bagTick(0.01); if (document.getElementById('mini').style.visibility !== 'hidden') bad.push('телефон сел, а мини-карта видна'); B.bagS().ph = 100; bagTick(0.01); if (document.getElementById('mini').style.visibility === 'hidden') bad.push('мини-карта не вернулась после зарядки');
      /* бумажная карта рисует ненайденные находки */bagPut('Карта'); let arcs = 0; const ctx = { save() {}, restore() {}, beginPath() {}, arc() { arcs++; }, fill() {}, stroke() {}, fillText() {}, set font(v) {}, set textAlign(v) {}, set textBaseline(v) {}, set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {} }; bagMapDraw(ctx, (x, z) => [x, z]); const left = EGG.list.filter(e => !(S.eggs && S.eggs[e.k])).length; if (left && arcs !== left) bad.push(`бумажная карта: отмечено ${arcs} из ${left} находок`); delete S.inv['Карта'];
      /* снимок */const n0 = B.BAG.album().length; bagPut('Фотоаппарат'); B.bagHold('Фотоаппарат'); B.bagUse()[2](); if (B.BAG.album().length !== Math.min(20, n0 + 1)) bad.push('снимок не попал в альбом'); localStorage.removeItem('kharkiv-album'); B.bagStow(true); delete S.inv['Фотоаппарат'];
    } catch (e) { bad.push('ошибка теста: ' + (e && e.message || e)); }
    S.bag = null; res(bad); }));
  for (const w of fx) out.push({ why: w });
  await ev(() => { closeMenu(); window.__fc = null; for (const k in K) K[k] = 0; if (window.__q) __q.set(window.__bagQ || 'high'); });
  return out;
}
