// Огорожі (23.12.2026, власник: «забор по щиколотку, а перепрыгнуть нет возможности», «забор в некоторых местах почему-то заканчивается, в некоторых местах его вообще нету»).
// checkZabory(page, dev) → список находок { why }. Перевіряє:
//  1) паркан OSM не зникає цілком через одну точку біля входу в метро (раніше так пропадали паркани по 26–70 м);
//  2) розривів одного паркану, де немає ні дороги, ні доріжки, ні парковки, не більше GAP_MAX (дозволене число може тільки зменшуватися);
//  3) паркан не нижчий за 0,35 м і піднятий на висоту плитки тротуару;
//  4) герой: переступає 0,3 м на ходу, перестрибує 0,5 м з розбігу, перелазить 0,5 / 0,75 / 1,2 м кнопкою стрибка (ПК — Пробел, телефон — кнопка),
//     а стіну 2 м не проходить; правило лише за висотою: кожен вид огорожі з карти 1 м — перелазить, 1,5 м — ні (живопліт теж, owl 26.12).
export const GAP_MAX = 2; // 2.01.2027: 5 → 2 після виправлення пар (лишились 1350896916 біля −334,−47 і 1359137478 біля 90,1489)
export async function checkZabory(page, dev, { log = () => {} } = {}) {
  const out = [];
  const ev = (f, a) => page.evaluate(([src, a]) => __zb.run(src, a), [f.toString(), a]);
  // ---- 1–3: дані
  const d = await ev(({ GAP_MAX }) => {
    const D = __game.D, MP = D.pts.filter(q => q.t === 'metro'), R = { metroLost: [], low: 0, lowEx: null, lift: window.__fenLift || 0, gaps: [] };
    const drawn = new Set(); for (const o of POLYS) if (o.fen && !o.dead) drawn.add(o.fid);
    const len = p => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L };
    for (const f of D.fen) { if (!/[fgh]/.test(f.k) || len(f.p) < 5) continue; if (f.p.some(q => Math.hypot(q[0] - 355, q[1] - 1362.5) < 17)) continue;
      if (!f.p.some(q => MP.some(m => Math.hypot(m.x - q[0], m.z - q[1]) < 9))) continue; if (!drawn.has(f.id)) R.metroLost.push(f.id + ' (' + Math.round(len(f.p)) + ' м, ' + Math.round(f.p[0][0]) + ',' + Math.round(f.p[0][1]) + ')') }
    for (const o of POLYS) if (o.fen === 'f' && !o.dead && o.fh < .35) { R.low++; if (!R.lowEx) R.lowEx = Math.round(o.p[0][0]) + ',' + Math.round(o.p[0][1]) + ' ' + o.fh }
    const PS = []; for (const p of D.paths) for (let i = 1; i < p.p.length; i++) PS.push([p.p[i - 1], p.p[i]]);
    const cr = (a, b, c, d) => { const r1 = b[0] - a[0], r2 = b[1] - a[1], s1 = d[0] - c[0], s2 = d[1] - c[1], den = r1 * s2 - r2 * s1; if (Math.abs(den) < 1e-9) return false; const t = ((c[0] - a[0]) * s2 - (c[1] - a[1]) * s1) / den, u = ((c[0] - a[0]) * r2 - (c[1] - a[1]) * r1) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 };
    const by = new Map(); for (const f of (window.__fenOut || [])) { if (f.k !== 'f') continue; (by.get(f.id) || by.set(f.id, []).get(f.id)).push(f) }
    /* 2.01.2027: кінцю шматка шукаємо пару лише ПОПЕРЕДУ нього (куди дивиться сам кінець, до 120°) — раніше брався найближчий кінець будь-де, і «розривом» ставала лінія
       назад уздовж самого паркану (929799082 біля Римарської: початок паркану з'єднувався з кутом того ж паркану за 21 м; паркан той самий, а «розрив» з'явився, бо лінія пройшла
       на 1,5 м від Римарської замість 1,4 після звуження вулиці) */
    const SEEN = new Set(); const od = (e, q) => { const dx = e[0] - q[0], dz = e[1] - q[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l] };
    for (const [id, L] of by) { if (L.length < 2) continue; const ends = []; L.forEach((f, i) => { const p = f.p, n = p.length; ends.push([p[0], i, od(p[0], p[1])]); ends.push([p[n - 1], i, od(p[n - 1], p[n - 2])]) });
      for (let a = 0; a < ends.length; a++) { let best = 1e9, bj = -1; for (let b = 0; b < ends.length; b++) { if (ends[b][1] === ends[a][1]) continue; const q = Math.hypot(ends[a][0][0] - ends[b][0][0], ends[a][0][1] - ends[b][0][1]); if (q < 1e-6) continue;
          const ux = (ends[b][0][0] - ends[a][0][0]) / q, uz = (ends[b][0][1] - ends[a][0][1]) / q; if (ends[a][2][0] * ux + ends[a][2][1] * uz < -.5 || -(ends[b][2][0] * ux + ends[b][2][1] * uz) < -.5) continue; if (q < best) { best = q; bj = b } }
        if (bj < 0 || best < 4.5 || best > 40) continue; let A = ends[a][0], B = ends[bj][0]; if (A[0] > B[0] || (A[0] === B[0] && A[1] > B[1])) { const T = A; A = B; B = T } const kk = A.join() + '|' + B.join(); if (SEEN.has(kk)) continue; SEEN.add(kk);
        let near = false; for (let t = 0; t <= 1 && !near; t += .5 / best) { const x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t; if (roadDist(x, z) < 1.5 || carEdge(x, z) < 0 || inCWAll(x, z, 0)) near = true }
        if (!near && PS.some(([p, q]) => cr(A, B, p, q))) near = true; if (!near) R.gaps.push(id + ' ' + best.toFixed(1) + ' м у ' + Math.round(A[0]) + ',' + Math.round(A[1])) } }
    return R }, { GAP_MAX });
  log(`${dev}: метро ${d.metroLost.length}, низькі ${d.low}, розривів без причини ${d.gaps.length}, піднято вершин ${d.lift}`);
  for (const m of d.metroLost) out.push({ why: 'забор пропал целиком у входа в метро: ' + m });
  if (d.gaps.length > GAP_MAX) out.push({ why: `разрывов забора без дороги, дорожки и парковки ${d.gaps.length} (можно не больше ${GAP_MAX}): ` + d.gaps.slice(0, 5).join('; ') });
  if (d.low) out.push({ why: `забор ниже 0,35 м: ${d.low} (например ${d.lowEx})` });
  if (!d.lift) out.push({ why: 'заборы не подняты на высоту плитки тротуара (fenLift не сработал)' });
  // ---- навігатор після квартири / метро (23.12: маршрут скинуто, мітка та сама — navTick кожен кадр падав на P_.length, і гра стояла; знайдено цим тестом у predeploy на телефоні)
  const nav = await ev(() => { const keep = S.wp, kp = NAV.pts, kw = NAV.wp; try { const x = P.position.x + 120, z = P.position.z + 80; S.wp = { x, z }; navTick(.05); NAV.pts = null; NAV.t = 5; navTick(.05); return { ok: !!NAV.pts } } catch (e) { return { err: String(e && e.message || e) } } finally { S.wp = keep; NAV.pts = kp; NAV.wp = kw; try { navTick(.05) } catch (e) { } } });
  log(`${dev}: навігатор після квартири: ${JSON.stringify(nav)}`);
  if (nav.err) out.push({ why: 'навигатор после выхода из квартиры или метро ломает игру: ' + nav.err });
  else if (!nav.ok) out.push({ why: 'навигатор после выхода из квартиры или метро не строит маршрут заново' });
  // ---- вихід з квартири (23.12): дім без x/z (лише двері dx/nx, як у записі з homesList) ставив героя в undefined — камера щокадру падала з «isVector3» (знайдено цим тестом на телефоні)
  const apt = await ev(() => { if (typeof enterApt !== 'function' || typeof exitApt !== 'function') return { skip: 1 }; const keep = S.home, px = P.position.x, pz = P.position.z, kr = APT.ret, res = []; try { for (const [nm, h] of [['двері без x/z', { ad: 'Тест, 1', dx: px + 3, dz: pz, nx: 0, nz: 1, rooms: 1 }], ['звичайний дім', { ad: 'Тест, 1', x: px + 3, z: pz + 1.6, dx: px + 3, dz: pz, nx: 0, nz: 1, rooms: 1 }]]) { S.home = h; enterApt(); exitApt(); const x = P.position.x, z = P.position.z; res.push({ nm, x, z, ok: typeof x === 'number' && isFinite(x) && isFinite(z) && Math.hypot(x - px - 3, z - pz - 1.6) < 3 }); P.position.set(px, surfBase(px, pz), pz) } return { res } } catch (e) { return { err: String(e && e.message || e) } } finally { if (APT.on) try { exitApt() } catch (e) { } S.home = keep; APT.ret = kr; P.position.set(px, surfBase(px, pz), pz) } });
  log(`${dev}: вихід з квартири: ${JSON.stringify(apt)}`);
  if (apt.err) out.push({ why: 'выход из квартиры ломает игру: ' + apt.err });
  else for (const q of apt.res || []) if (!q.ok) out.push({ why: `после выхода из квартиры (${q.nm}) герой не у подъезда: x ${q.x}, z ${q.z}` });
  // ---- 4: герой і огорожі різної висоти (тимчасові огорожі на вільному місці біля старту)
  const cases = [
    { k: 'f', h: .3, how: 'walk', pass: true, name: 'забор 0,3 м — переступить на ходу' },
    { k: 'f', h: .5, how: 'runjump', pass: true, name: 'забор 0,5 м — перепрыгнуть с разбега' },
    { k: 'f', h: .5, how: 'jump', pass: true, name: 'забор 0,5 м — кнопка прыжка рядом' },
    { k: 'g', h: .75, how: 'jump', pass: true, name: 'отбойник 0,75 м — кнопка прыжка рядом' },
    { k: 'f', h: 1.2, how: 'jump', pass: true, name: 'забор 1,2 м — перелезть кнопкой прыжка' },
    { k: 'f', h: 1.2, how: 'walk', pass: false, name: 'забор 1,2 м — просто пройти нельзя' },
    { k: 'w', h: 2, how: 'jump', pass: false, name: 'стена 2 м — не перелезть' },
    { k: 'h', h: 1, how: 'jump', pass: true, name: 'живая изгородь 1 м — перелезть кнопкой прыжка (owl 26.12 «Забор не могу перепрыгнуть»)' },
  ];
  /* за висотою, не за видом (26.12): кожен вид огорожі, що є на карті (паркан, відбійник, живопліт, підпірна стінка, стіна, бетонний паркан), 1 м — перелазимо, 1,5 м — ні */
  const kinds = await ev(() => { const m = {}; for (const o of POLYS) if (o.fen && !o.dead) m[o.fen] = (m[o.fen] || 0) + 1; return m });
  const KN = { f: 'забор', g: 'отбойник', h: 'живая изгородь', r: 'подпорная стенка', w: 'стена', c: 'бетонный забор' };
  for (const [k, n] of Object.entries(kinds)) { cases.push({ k, h: 1, how: 'jump', pass: true, name: `${KN[k] || k} 1 м (${n} на карте) — перелезть, по высоте` }); cases.push({ k, h: 1.5, how: 'jump', pass: false, name: `${KN[k] || k} 1,5 м — не перелезть` }) }
  // вільне місце: спершу біля героя, потім будь-де на карті (у predeploy перед цим тест сумки лишає героя біля дому в щільній забудові — 23.12)
  const spot = await ev(() => { try { if (typeof APT !== 'undefined' && APT.on && typeof exitApt === 'function') exitApt() } catch (e) { }
    const free = (x, z) => { if (!isFinite(x) || !isFinite(z) || blocked(x, z, 4.5)) return false; const b = surfBase(x, z); if (!isFinite(b)) return false; for (let i = -4; i <= 4; i += 2) for (let j = -4; j <= 4; j += 2) if (Math.abs(surfBase(x + i, z + j) - b) > .5 || roadDist(x + i, z + j) < 1 || carEdge(x + i, z + j) < 1 || blocked(x + i, z + j, .5)) return false; return true };
    /* у predeploy тест іде в потоковому режимі після «Тормозів»: герой стоїть там, куди його поставив останній вид, а далекі квартали можуть бути ще не підвантажені (крок гри там падав на null.length) — повертаємо героя на старт біля «Держпрому», де все підвантажено */
    /* центри пошуку: старт «Тормозів» (__perfStart), вхід метро «Держпром» (старт гри), герой. У частині «Тормоза» телефон __perfStart немає, а герой після виду на центр карти — там, де місця нема (23.12) */
    const C = [], ps = window.__perfStart; if (ps && isFinite(ps[0])) C.push(ps); const m = typeof Z !== 'undefined' && Z.find && Z.find(q => q.metro && /Держпром/.test(q.metro)); C.push(m ? [m.x, m.z + 3] : [-60, -290]); const hp = P && P.position; if (hp && isFinite(hp.x) && isFinite(hp.z)) C.push([hp.x, hp.z]);
    for (const [x0, z0] of C) { P.position.set(x0, surfBase(x0, z0), z0);
      for (let r = 4; r < 120; r += 3) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (free(x, z)) return { x, z } }
      const G = []; for (let x = -1600; x <= 1600; x += 20) for (let z = -1600; z <= 1600; z += 20) { const d = Math.hypot(x - x0, z - z0); if (d < 300) G.push([x, z, d]) } G.sort((a, b) => a[2] - b[2]);
      for (const [x, z] of G) if (free(x, z)) return { x, z } } return null });
  if (!spot) { const st = await ev(() => ({ x: P && P.position && P.position.x, z: P && P.position && P.position.z, apt: typeof APT !== 'undefined' && !!APT.on, car: typeof inCar !== 'undefined' && !!inCar, run: typeof running !== 'undefined' && !!running })); out.push({ why: 'нет свободного места для проверки прыжка через забор (герой ' + JSON.stringify(st) + ')', test: 1 }); return out }
  for (const c of cases) {
    const r = await ev(({ c, spot, dev }) => new Promise(res => {
      const cx = spot.x, cz = spot.z; const o = addPoly([[cx - 3, cz], [cx + 3, cz]], c.h, null); o.tree = 1; o.fen = c.k; o.fh = c.h; o.fid = -1;
      for (const k in K) K[k] = 0; const u = P.userData; Object.assign(u, { v: 0, jy: 0, jv: 0, vault: null, fenGo: null, crouch: false, sit: false, knock: 0, hd: 0, by: null });
      const z0 = c.how === 'runjump' ? cz - 4 : cz - 1.3; P.position.set(cx, surfBase(cx, z0), z0); P.rotation.y = 0; camYaw = -Math.PI;
      const press = () => { if (dev === 'mob') { const b = $('tbJ'); if (!b || b.style.display === 'none') return 'нет кнопки прыжка'; b.click() } else { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' })) } return null };
      K.KeyW = 1; if (c.how === 'runjump') K.ShiftLeft = 1; let pressed = false, err = null, f = 0, maxZ = -1e9, maxY = 0, vaulted = false;
      const tk = () => { try { camYaw = -Math.PI; const dz = cz - P.position.z;
        if (!pressed && ((c.how === 'jump' && dz < .85) || (c.how === 'runjump' && dz < 1.6))) { pressed = true; err = press() }
        if (P.userData.vault) vaulted = true; step(.05, performance.now()); maxZ = Math.max(maxZ, P.position.z - cz); maxY = Math.max(maxY, P.position.y - surfBase(P.position.x, P.position.z));
        if (++f < 90 && !err) tk(); else { for (const k in K) K[k] = 0; o.dead = true; res({ over: maxZ, y: +maxY.toFixed(2), vaulted, err, sz: +(P.position.z - cz).toFixed(2) }) } } catch (e) { for (const k in K) K[k] = 0; o.dead = true; res({ err: String(e && e.message || e) + (e && e.stack ? ' @ ' + String(e.stack).split('\n').slice(1, 4).map(q => q.trim().replace(/^at /, '').replace(/\(?https?:[^)]*\/(index\.html)?/, '')).join(' < ') : '') }) } };
      tk() }), { c, spot, dev });
    log(`${dev}: ${c.name}: ${JSON.stringify(r)}`);
    if (r.err) { out.push({ why: c.name + ': ' + r.err }); continue }
    const went = r.over > .3 && r.sz > .3;
    if (c.pass && !went) out.push({ why: c.name + ': герой не оказался за забором' });
    if (!c.pass && r.over > .3) out.push({ why: c.name + ': герой прошёл сквозь забор' });
  }
  return out;
}
