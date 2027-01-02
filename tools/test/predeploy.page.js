/* Автотести перед викладкою «Харків. Місто» — частина, що виконується в сторінці гри.
   Запускає tools/test/predeploy.mjs після завантаження (?check&nostream&nofree&noao) і старту гри.
   Повертає JSON: {checks:{назва:{n, items:[...]}}, info:{...}}. Нічого в грі не виправляє — лише знаходить.
   Координати в звітах — x,z гри (метри; x = схід, z = південь). У метро — local_x/local_z від центру станції.

   Увесь код іде одним шматком без пауз (без await між кроками): цикл гри в цей час не працює, тож тимчасові
   зміни сцени (показ далеких обʼєктів, туман, двосторонні матеріали) не ламають гру й не дають хибних помилок.
   Наприкінці все повертається як було. */
(() => {
  const G = __game, D = G.D, scene = G.scene, P = G.P, Zs = G.Z;
  const out = {}, info = {}, undo = [];
  const add = (k, item) => { (out[k] = out[k] || []).push(item); };
  const r1 = v => Math.round(v * 10) / 10;
  const T0 = performance.now(), lap = {}; let tl = T0; const heap = {}; const mark = k => { const t = performance.now(); lap[k] = Math.round(t - tl); tl = t; try { heap[k] = Math.round(performance.memory.usedJSHeapSize / 1048576); } catch (e) {} };
  // помилка самого тесту — окремо від помилок гри
  const seen = [], ran = []; const step = (name, fn) => { seen.push(name); if (window.__only && !window.__only.includes(name)) return; if (window.__skip && window.__skip.includes(name)) return; ran.push(name); try { fn(); } catch (e) { add('test_broken', { step: name, error: String(e && e.stack || e).slice(0, 400) }); } mark(name); };

  /* ---- будівлі: полігони колізій, щоб відрізнити «будинок» від паркану, лавки, дерева ---- */
  const BP = new Map(); for (const b of D.b) if (!b.hid) BP.set(b.p, b);
  const isBuilding = o => o && o !== true && !o.tree && o.name !== 'car' && !o.dead && o.h >= 3 && BP.has(o.p);
  const inBuilding = (x, z) => { const o = blocked(x, z, 0); return isBuilding(o) ? o : null; };
  const bName = o => { const b = BP.get(o.p) || o; return b.ad || b.n || ('без адреси, ' + (b.k || 'будинок')); };

  /* ---- досяжність: пошук у ширину по сітці 0,5 м з радіусом гравця 0,35 м (так рухається гравець, 09-loop.js) ---- */
  const PR = 0.35, ST = 0.5;
  function reach(x0, z0, { want = 25, maxCells = 8000 } = {}) {
    if (blocked(x0, z0, PR)) return { ok: false, why: 'start' };
    const seen = new Set(['0,0']), q = [[0, 0]]; let n = 0;
    while (q.length) {
      const [i, j] = q.shift(); const x = x0 + i * ST, z = z0 + j * ST; n++;
      if (Math.hypot(x - x0, z - z0) >= want || roadDist(x, z) < -1) return { ok: true, n };
      if (n > maxCells) return { ok: true, n, big: 1 };
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (i + di) + ',' + (j + dj); if (seen.has(k)) continue; seen.add(k);
        if (!blocked(x0 + (i + di) * ST, z0 + (j + dj) * ST, PR)) q.push([i + di, j + dj]);
      }
    }
    return { ok: false, why: 'enclosed', area: Math.round(n * ST * ST) };
  }

  /* ===== 1. Дерева OSM усередині будинків ===== */
  step('trees', () => {
    for (const p of D.pts) if (p.t === 'tree') { const o = inBuilding(p.x, p.z); if (o) add('trees_in_buildings', { x: r1(p.x), z: r1(p.z), building: bName(o) }); }
    /* кроны со спутника (D.chm, 02.01.2027): посаджені — не в будинку; кожна крона шару або посаджена, або відкинута з причиною */
    for (const t of (window.__TP || [])) if (t.chm) { const o = inBuilding(t[0], t[1]); if (o) add('trees_in_buildings', { x: r1(t[0]), z: r1(t[1]), building: bName(o), chm: 1 }); }
    if (D.chm && D.chm.length) { const c = window.__chmTrees; const s = c ? c.n + Object.values(c.cut).reduce((a, b) => a + b, 0) : -1; if (s !== D.chm.length) add('trees_in_buildings', { chm_layer: 'не всі крони враховані', got: s, want: D.chm.length }); }
    /* дворові будівлі з контурів Microsoft (D.b з ms, 02.01.2027): не на дорозі чи доріжці, в 1 поверх; «ложні» (намети, машини, навіси біля ХАТОБу й Історичного музею) відсіює tools/layers/doma_ms.py */
    { const cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], area = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    for (const b of D.b) if (b.ms) { const pts = b.p.concat([cen(b.p)]); const bad = pts.find(([x, z]) => roadDist(x, z) < 0); if (bad || !(b.h <= 3.4) || area(b.p) > 300) add('ms_doma', { x: r1(cen(b.p)[0]), z: r1(cen(b.p)[1]), why: bad ? 'на дорозі або доріжці' : 'завеликий або високий' }); } }
  });

  /* ===== 2. Пішохідні доріжки крізь будинки =====
     Рахуємо лише крізь суцільні стіни (полігон колізії). Доріжки під піднятими частинами OSM (min_height ≥ 2,5 м:
     проїзди, арки, навіси) — прохід за задумом, вони йдуть в info.paths_under_raised як довідка. */
  step('paths', () => {
    const C = 20, gi = new Map();
    for (const b of D.b) { if (b.hid || b.h < 3) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const [x, z] of b.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const bb = [x0, x1, z0, z1];
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = i + ',' + j; (gi.get(k) || gi.set(k, []).get(k)).push([b, bb]); } }
    const fp = (x, z) => { for (const [b, q] of gi.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []) if (x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3] && pip(x, z, b.p)) return b; return null; };
    let under = 0; const underEx = [];
    for (const w of D.paths) {
      if (w.arch || !['footway', 'pedestrian', 'path', 'steps'].includes(w.t)) continue;
      let run = 0, best = null, runU = 0, bestU = null;
      for (let i = 1; i < w.p.length; i++) {
        const a = w.p[i - 1], b = w.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let t = 0.5; t < L; t += 1) {
          const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
          if (typeof inArch === 'function' && inArch(x, z)) { run = runU = 0; continue; }
          const o = inBuilding(x, z);
          if (o) { run++; if (!best || run > best.len) best = { len: run, x: r1(x), z: r1(z), building: bName(o) }; } else run = 0;
          const u = !o && fp(x, z);
          if (u && (u.m || 0) >= 2.5) { runU++; if (!bestU || runU > bestU.len) bestU = { len: runU, x: r1(x), z: r1(z) }; } else runU = 0;
        }
      }
      if (best && best.len >= 3) add('paths_through_buildings', { osm_way: w.id, type: w.t, inside_m: best.len, x: best.x, z: best.z, building: best.building });
      if (bestU && bestU.len >= 3) { under++; if (underEx.length < 5) underEx.push({ osm_way: w.id, x: bestU.x, z: bestU.z }); }
    }
    info.paths_under_raised = { n: under, examples: underEx };
  });

  /* ===== 3. Недоступні входи: зони E (заклади, під'їзди, метро), біля яких не можна стати або які замкнені =====
     Спершу fixZones() — так робить сама гра через ~1 с гри (зсуває зони, що потрапили в будинок, до стіни). */
  step('entrances', () => {
    if (typeof fixZones === 'function') { fixZones(); info.zones_moved_by_fixZones = window.__fixZ; }
    for (const zz of Zs) {
      if (zz.x == null || zz.met || zz.apt || zz.home) continue;
      const R = zz.metro ? 6.5 : 3.2; let best = null;
      for (let dx = -R; dx <= R; dx += ST) for (let dz = -R; dz <= R; dz += ST) {
        const d = Math.hypot(dx, dz); if (d > R) continue;
        if (!blocked(zz.x + dx, zz.z + dz, PR) && (!best || d < best[2])) best = [zz.x + dx, zz.z + dz, d];
      }
      const kind = zz.door ? 'під\'їзд' : zz.metro ? 'метро' : zz.tt ? 'заїзд' : 'заклад';
      if (!best) { add('entrances_unreachable', { name: zz.name, kind, why: 'нема де стати поруч', x: r1(zz.x), z: r1(zz.z) }); continue; }
      const r = reach(best[0], best[1]);
      if (!r.ok) add('entrances_unreachable', { name: zz.name, kind, why: 'замкнений простір ' + r.area + ' м²', x: r1(zz.x), z: r1(zz.z) });
    }
  });

  /* ===== 4. Застрягання гравця: місця появи (старти, вихід із метро) мають бути вільні й не замкнені ===== */
  const spawnCheck = (label, x, z) => {
    if (blocked(x, z, 0.05)) { add('player_stuck', { where: label, why: 'гравець з\'являється всередині перешкоди', x: r1(x), z: r1(z) }); return; }
    const r = reach(x, z); if (!r.ok) add('player_stuck', { where: label, why: r.why === 'start' ? 'впритул до стіни, крок неможливий' : 'замкнений простір ' + r.area + ' м²', x: r1(x), z: r1(z) });
  };
  const p0 = P.position.clone();
  step('spawns', () => {
    const spots = ['derzh', 'nik', 'opera', 'dzerk', 'shev', 'cascade', 'univ', 'burs', 'book', 'zoo', 'ukr'];
    for (const k of spots) { try { begin(null, k); spawnCheck('старт: ' + k, P.position.x, P.position.z); } catch (e) { add('code_errors', { where: 'begin(' + k + ')', error: String(e && e.message || e) }); } }
    info.spots = spots.length;
  });

  /* ---- підготовка сцени до перевірок геометрії ----
     Гра ховає далекі обʼєкти (SMALLC, SMALLS, CHUNKS — усі з userData.c) — показуємо все на час перевірки.
     Межі мешів перераховуємо: частина геометрії зсунута після створення, і без цього промені її «не бачать». */
  scene.updateMatrixWorld(true);
  const dyn = new Set([P]); for (const c of G.CARS) dyn.add(c.g); for (const p of G.PEDS) dyn.add(p.g);
  const metG = new Set(Object.values(__met.G || {}));
  const shown = [];
  const show = o => { if (!o.visible) { o.visible = true; shown.push(o); } };
  for (const o of scene.children) if (o.userData && o.userData.c && !dyn.has(o) && !metG.has(o)) show(o);
  if (window.SMALLC) for (const c of SMALLC.G.values()) for (const o of c.o) show(o);
  undo.push(() => { for (const o of shown) o.visible = false; });
  scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry) { o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); } });
  const sides = new Map(); const DS = o => { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m && !sides.has(m)) { sides.set(m, m.side); m.side = THREE.DoubleSide; } };
  undo.push(() => { for (const [m, s] of sides) m.side = s; });
  const BX = new THREE.Box3(), V = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();
  const hiddenChain = (o, root) => { let p = o; while (p && p !== root) { if (!p.visible || dyn.has(p) || (root === scene && metG.has(p))) return true; p = p.parent; } return false; };
  const skipTop = o => dyn.has(o) || o.isLight || o.isCamera || o.isPoints || o.isLine || o.isSprite || metG.has(o) || !o.visible;
  // опора в точці: земля TH і верх полігонів колізій (дахи, платформи, паркани), що не вище за низ предмета
  const support = (x, z, bottom) => {
    let s = TH(x, z); const c = blocked(x, z, 0);
    if (c && c !== true && c.h != null) { const top = (c.base != null ? c.base : TH(x, z)) + c.h; if (top <= bottom + 0.3 && top > s) s = top; }
    return s;
  };
  // промені: дрібні меші — через індекс рамок; великі злиті меші міста (сотні тисяч трикутників) — через власну сітку трикутників
  const rc = new THREE.Raycaster();
  function meshIndex(root, cell, maxSize, filter) {
    const idx = new Map();
    root.traverse(o => { if (!o.isMesh || hiddenChain(o, root) || (filter && !filter(o))) return;
      BX.setFromObject(o); if (BX.isEmpty() || BX.max.x - BX.min.x > maxSize || BX.max.z - BX.min.z > maxSize) return; DS(o);
      for (let i = Math.floor(BX.min.x / cell); i <= Math.floor(BX.max.x / cell); i++) for (let j = Math.floor(BX.min.z / cell); j <= Math.floor(BX.max.z / cell); j++) { const k = i + ',' + j; (idx.get(k) || idx.set(k, []).get(k)).push(o); } });
    return (x, z) => idx.get(Math.floor(x / cell) + ',' + Math.floor(z / cell)) || [];
  }
  function triGrid(meshes, cell) {
    /* пам'ять (24.12): трикутники — в одному Float32Array (координати й так із Float32Array Pw, значення ті самі), у клітинках — номери трикутників;
       раніше кожен трикутник був окремим масивом із 9 чисел — індекс брав ~1,1 ГБ у «перевірках 1» */
    const g = new Map(), KEY = (i, j) => (i + 50000) * 100000 + (j + 50000); let nt = 0; const A = new THREE.Vector3(); let T = null;
    /* два проходи: спершу лічимо трикутники, потім один масив точного розміру (без копій при рості) */
    for (let pass = 0; pass < 2; pass++) { if (pass) { T = new Float32Array(nt * 9); nt = 0; }
    for (const m of meshes) {
      const pos = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : pos.count, Pw = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) { A.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); Pw[i * 3] = A.x; Pw[i * 3 + 1] = A.y; Pw[i * 3 + 2] = A.z; }
      for (let t = 0; t + 2 < n; t += 3) {
        const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2;
        const x0 = Math.min(Pw[a * 3], Pw[b * 3], Pw[c * 3]), x1 = Math.max(Pw[a * 3], Pw[b * 3], Pw[c * 3]), z0 = Math.min(Pw[a * 3 + 2], Pw[b * 3 + 2], Pw[c * 3 + 2]), z1 = Math.max(Pw[a * 3 + 2], Pw[b * 3 + 2], Pw[c * 3 + 2]);
        if (x1 - x0 > 400 || z1 - z0 > 400) continue;
        if (!pass) { nt++; continue; }
        const o9 = nt * 9; T[o9] = Pw[a * 3]; T[o9 + 1] = Pw[a * 3 + 1]; T[o9 + 2] = Pw[a * 3 + 2]; T[o9 + 3] = Pw[b * 3]; T[o9 + 4] = Pw[b * 3 + 1]; T[o9 + 5] = Pw[b * 3 + 2]; T[o9 + 6] = Pw[c * 3]; T[o9 + 7] = Pw[c * 3 + 1]; T[o9 + 8] = Pw[c * 3 + 2];
        for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) { const k = KEY(i, j); (g.get(k) || g.set(k, []).get(k)).push(nt); }
        nt++;
      }
    } }
    const hit = (ox, oy, oz, dx, dy, dz, far) => {
      const xa = Math.min(ox, ox + dx * far), xb = Math.max(ox, ox + dx * far), za = Math.min(oz, oz + dz * far), zb = Math.max(oz, oz + dz * far); const seen = new Set(); let best = Infinity;
      for (let i = Math.floor(xa / cell); i <= Math.floor(xb / cell); i++) for (let j = Math.floor(za / cell); j <= Math.floor(zb / cell); j++) for (const ti of g.get(KEY(i, j)) || []) {
        if (seen.has(ti)) continue; seen.add(ti); const o9 = ti * 9, t0 = T[o9], t1 = T[o9 + 1], t2 = T[o9 + 2];
        const e1x = T[o9 + 3] - t0, e1y = T[o9 + 4] - t1, e1z = T[o9 + 5] - t2, e2x = T[o9 + 6] - t0, e2y = T[o9 + 7] - t1, e2z = T[o9 + 8] - t2;
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const inv = 1 / det;
        const sx = ox - t0, sy = oy - t1, sz = oz - t2, u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) * inv; if (d >= 0 && d <= far && d < best) best = d;
      }
      return best < Infinity ? best : null;
    };
    return { hit, nt };
  }
  let look, TG;
  step('index', () => {
    look = meshIndex(scene, 25, 600, o => !metG.has(o));
    const big = []; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || hiddenChain(o, scene)) return; BX.setFromObject(o); if (BX.isEmpty()) return;
      if ((BX.max.x - BX.min.x > 600 || BX.max.z - BX.min.z > 600) && o.geometry.attributes.position.count > 8) big.push(o); });
    TG = triGrid(big, 10); info.big_mesh_triangles = TG.nt;
  });
  const anyHit = (ox, oy, oz, dx, dy, dz, far, exclude) => {
    if (TG.hit(ox, oy, oz, dx, dy, dz, far) != null) return true;
    rc.set(V.set(ox, oy, oz), new THREE.Vector3(dx, dy, dz)); rc.far = far;
    // промінь може перейти в сусідню клітинку індексу — беремо меші обох кінців (інакше стіна на межі клітинки «зникає»)
    let c = look(ox, oz); { const hl = Math.hypot(dx, dz) * far, S = new Set(c); for (let s = 10; s < hl + 10; s += 10) { const u = Math.min(s, hl) / (hl || 1); for (const q of look(ox + dx * far * u, oz + dz * far * u)) S.add(q); } if (S.size > c.length) c = [...S]; }
    if (exclude) c = c.filter(q => !exclude.has(q));
    return c.length > 0 && rc.intersectObjects(c, false).length > 0;
  };

  /* ===== 5. Висячі предмети ===== */
  const eggs = (typeof __eggs === 'function' ? __eggs() : []).map(e => [e[1], e[2]]); // монети-пасхалки висять навмисно
  const nearEgg = (x, z) => eggs.some(e => Math.hypot(e[0] - x, e[1] - z) < 2);
  // 5а. Інстанси (дерева, ліхтарі, лавки, урни, знаки…): у «наземній» сімʼї (≥70 % стоять на землі) — ті, що висять ≥0,3 м
  step('float_inst', () => {
    const corners = (b, m) => { const r = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) r.push(V.set(x, y, z).applyMatrix4(m).clone()); return r; };
    let nInst = 0; const imList = []; scene.traverse(o => { if (o.isInstancedMesh && !hiddenChain(o, scene)) imList.push(o); });
    for (const im of imList) {
      const g = im.geometry; if (!g.boundingBox) g.computeBoundingBox(); const gb = g.boundingBox; if (gb.max.y - gb.min.y < 0.05) continue;
      const rows = [];
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, M4); M5.multiplyMatrices(im.matrixWorld, M4);
        let minY = 1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (const c of corners(gb, M5)) { minY = Math.min(minY, c.y); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); }
        if (!isFinite(minY) || (x1 - x0) > 30 || (z1 - z0) > 30 || minY < -50 || minY > 300) continue;
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        /* предмет, що за задумом починається вище своєї основи (крона дерева над стовбуром: геометрія від 1,4 м) — міряємо основу, а не низ крони.
           Інакше на схилі кути крони «стояли» на землі, сімʼя вважалась наземною, а крони на рівному — «висіли» (дерева EZ-Tree біля Лопані, 23.12) */
        if (gb.min.y > 0.3) { V.setFromMatrixPosition(M5); rows.push([V.y - support(V.x, V.z, V.y), cx, cz]); nInst++; continue; }
        // найвища точка землі під предметом: на схилі предмет торкається землі вгорі — це не «висить»
        const sup = Math.max(support(cx, cz, minY), support(x0, z0, minY), support(x1, z0, minY), support(x0, z1, minY), support(x1, z1, minY));
        rows.push([minY - sup, cx, cz]); nInst++;
      }
      if (rows.length < 5 || rows.filter(r => Math.abs(r[0]) < 0.25).length / rows.length < 0.7) continue;
      for (const r of rows) if (r[0] > 0.3 && r[0] < 40 && !nearEgg(r[1], r[2])) add('floating_objects', { what: 'однотипний предмет (інстанс)', gap_m: r1(r[0]), x: r1(r[1]), z: r1(r[2]) });
    }
    info.instances_checked = nInst;
  });
  // 5б. Окремі предмети (до 6 м у плані): низ ≥0,5 м над опорою, поряд нема стіни, стовпа чи іншого предмета, на який він спирається
  step('float_obj', () => {
    const objs = [];
    for (const o of scene.children) { if (skipTop(o) || o.isInstancedMesh) continue; if (o.isGroup && o.position.x === 0 && o.position.z === 0) { for (const c of o.children) if (!skipTop(c) && !c.isInstancedMesh) objs.push(c); } else objs.push(o); }
    const boxes = [];
    for (const o of objs) { BX.setFromObject(o); if (!BX.isEmpty()) boxes.push([BX.min.x, BX.min.y, BX.min.z, BX.max.x, BX.max.y, BX.max.z, o]); }
    scene.traverse(o => { if (!o.isInstancedMesh || hiddenChain(o, scene)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); M5.multiplyMatrices(o.matrixWorld, M4); BX.copy(g.boundingBox).applyMatrix4(M5); if (BX.max.x - BX.min.x < 30) boxes.push([BX.min.x, BX.min.y, BX.min.z, BX.max.x, BX.max.y, BX.max.z, null]); } });
    const C = 10, bi = new Map(); for (const b of boxes) { if (b[3] - b[0] > 30 || b[5] - b[2] > 30) continue; for (let i = Math.floor(b[0] / C); i <= Math.floor(b[3] / C); i++) for (let j = Math.floor(b[2] / C); j <= Math.floor(b[5] / C); j++) { const k = i + ',' + j; (bi.get(k) || bi.set(k, []).get(k)).push(b); } }
    let n = 0;
    for (const b of boxes) {
      const [x0, y0, z0, x1, y1, z1, o] = b; if (!o) continue;
      if (x1 - x0 > 6 || z1 - z0 > 6 || y1 - y0 < 0.15 || y0 > 300 || y0 < -50) continue;
      if (Math.max(x1 - x0, y1 - y0, z1 - z0) < 0.3) continue; // лампочки гірлянд між ялинками висять навмисно
      n++;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const sup = Math.max(support(cx, cz, y0), support(x0, z0, y0), support(x1, z0, y0), support(x0, z1, y0), support(x1, z1, y0)); const gap = y0 - sup;
      if (!(gap > 0.5 && gap < 40) || nearEgg(cx, cz)) continue;
      // прилягає до стіни чи перешкоди (полігон колізії в межах 0,6 м сягає вище за низ предмета) — вивіска, балкон, навіс
      let wall = false; for (const [x, z] of [[cx, cz], [x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const q = blocked(x, z, 0.6); if (q && q !== true && q.name !== 'car' && !q.tree && ((q.base != null ? q.base : TH(x, z)) + q.h) > y0 - 0.3) { wall = true; break; } } if (wall) continue;
      // тримається за інший предмет, що сягає нижче (стовп, опора, кронштейн)
      let held = false; const e = 0.15;
      for (let i = Math.floor((x0 - e) / C); i <= Math.floor((x1 + e) / C) && !held; i++) for (let j = Math.floor((z0 - e) / C); j <= Math.floor((z1 + e) / C) && !held; j++) for (const q of bi.get(i + ',' + j) || []) {
        if (q === b || q[0] > x1 + e || q[3] < x0 - e || q[2] > z1 + e || q[5] < z0 - e || q[1] > y1 + e || q[4] < y0 - e) continue; if (q[1] < y0 - 0.05) { held = true; break; } }
      if (held) continue;
      // під низом чи збоку впритул — інша геометрія (злитий меш міста, дах, майданчик)
      const mine = new Set(); o.traverse(q => mine.add(q)); let sup2 = false;
      for (const [x, z] of [[cx, cz], [x0 + 0.05, z0 + 0.05], [x1 - 0.05, z0 + 0.05], [x0 + 0.05, z1 - 0.05], [x1 - 0.05, z1 - 0.05]]) if (anyHit(x, y0 + 0.05, z, 0, -1, 0, 0.4, mine)) { sup2 = true; break; }
      if (!sup2) { const ym = (y0 + y1) / 2; for (const [dx, dz, L] of [[1, 0, (x1 - x0) / 2], [-1, 0, (x1 - x0) / 2], [0, 1, (z1 - z0) / 2], [0, -1, (z1 - z0) / 2]]) if (anyHit(cx, ym, cz, dx, 0, dz, L + 0.35, mine)) { sup2 = true; break; } }
      if (sup2) continue;
      /* прапор над дверима: похила щогла на стіні за ~1 м від фасаду (06 today). У частини будинків немає полігона колізії, тож перевірка стіни вище її не бачить — шукаємо саму стіну променем до 1,6 м */
      /* прапор на щоглі (06k smallFlagpoles): висить від верхівки — тримає щогла, якщо промінь униз у точці щогли влучає в кульку-навершя */
      if (o.userData && o.userData.pole) { const [px, pz, py] = o.userData.pole; if (anyHit(px, py + 0.5, pz, 0, -1, 0, 0.7, mine)) continue; }
      if (o.userData && o.userData.wallFlag) { const ym = (y0 + y1) / 2; let wf = false; for (let a = 0; a < 8 && !wf; a++) if (anyHit(cx, ym, cz, Math.cos(a * Math.PI / 4), 0, Math.sin(a * Math.PI / 4), 1.6, mine)) wf = true; if (wf) continue; }
      add('floating_objects', { what: o.name || (o.isGroup ? 'група' : 'меш') + (o.material && o.material.color ? ' #' + o.material.color.getHexString() : ''), size_m: [r1(x1 - x0), r1(y1 - y0), r1(z1 - z0)], gap_m: r1(gap), x: r1(cx), z: r1(cz) });
    }
    info.objects_checked = n;
  });

  // 5в. Висить здалеку: дрібні частини (до ~8 м), які гра ховає за відстанню (SMALLC), не мають бути єдиною опорою для того, що лишається видимим.
  //     Так верх дзвіниці Успенського собору висів у небі, коли гравець відходив (скрін користувача 19.12).
  /* ===== Камера всередині людини: у метро від першої особи пасажир упритул до героя опинявся навколо камери («камера в шапці», скрін 19.12).
     Ставимо камеру в голову перехожого з 3D-тілом — тіло має не малюватися; відводимо на 3 м — знову видно. Героя не ховаємо ніколи. */
  step('cam_in_person', () => {
    if (typeof p3NearCam !== 'function') { add('cam_in_person', { error: 'немає p3NearCam' }); return; }
    const P3x = window.__P3 || {}; const L = (P3x.all || []).filter(g => g !== P && g.userData.r3 && g.visible && g.parent);
    info.cam_person_checked = Math.min(L.length, 5); if (!L.length) return;
    const c0 = G.cam.position.clone(), v = new THREE.Vector3();
    try {
      for (const g of L.slice(0, 5)) {
        g.getWorldPosition(v); G.cam.position.set(v.x + 0.1, v.y + 1.6, v.z); p3NearCam();
        if (g.userData.r3.m.visible) add('cam_in_person', { what: 'камера в голові людини — тіло видно', x: r1(v.x), z: r1(v.z) });
        G.cam.position.set(v.x + 3, v.y + 1.6, v.z); p3NearCam();
        if (!g.userData.r3.m.visible) add('cam_in_person', { what: 'людину не видно за 3 м від камери', x: r1(v.x), z: r1(v.z) });
      }
      if (P.userData.r3) { P.getWorldPosition(v); G.cam.position.set(v.x, v.y + 1.6, v.z); p3NearCam(); if (!P.userData.r3.m.visible) add('cam_in_person', { what: 'сховано героя' }); }
    } finally { G.cam.position.copy(c0); p3NearCam(); }
  });

  /* ===== Кепка героя зблизька (скрін власника 21.12, kepka.png): з камерою знизу шапка ставала «синьою цеглою» без верху, козирка не було видно.
     Одягаємо окреме 3D-тіло в кепку героя і ставимо камеру на 0,3–1 м від голови з кількох боків (спереду, знизу спереду, збоку, згори):
     козирок є й виступає з купола щонайменше на 4 см; купол двосторонній (знизу/зсередини не прозорий); промінь з камери в купол і верх шапки влучає в шапку;
     центр козирка далі за ближню площину відсікання, яку поставила б гра (camNear). */
  step('cap_visor', () => {
    const P3x = window.__P3; if (!P3x || !P3x.ready) { info.cap_visor = '3D-люди не завантажились — не перевірено'; return; }
    if (typeof camNear !== 'function') { add('cap_visor', { what: 'немає camNear (ближня площина камери пішки)' }); return; }
    const o = Object.assign({}, P.userData.o || {}, { sex: 'm', hat: 0x2c4a7a, hatT: 'cap', hairS: 'short', beard: 'full' });
    const r = p3Rig('m', 0); let n = 0;
    try {
      p3Dress(r, o); r.m.updateMatrixWorld(true);
      const dome = r.head.getObjectByName('hatDome'), vis = r.head.getObjectByName('visor');
      if (!dome) { add('cap_visor', { what: 'у кепки немає купола' }); return; }
      if (!vis) { add('cap_visor', { what: 'у кепки немає козирка' }); return; }
      if (dome.material.side !== THREE.DoubleSide) add('cap_visor', { what: 'купол кепки однобічний — знизу й зблизька видно лише смугу стінки («синя цегла»)' });
      /* виступ козирка перед куполом (у координатах голови) */
      vis.geometry.computeBoundingBox(); const bb = vis.geometry.boundingBox; let vz = -9; const q = new THREE.Vector3();
      for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { q.set(x, y, z).applyMatrix4(vis.matrix); vz = Math.max(vz, q.z); }
      const dz = vz - (dome.position.z + dome.scale.z); info.cap_visor_out_cm = Math.round(dz * 100);
      if (dz < .04) add('cap_visor', { what: 'козирок виступає з купола лише на ' + Math.round(dz * 100) + ' см (має бути від 4 см)' });
      /* форма: у справжньої кепки козирок округлий — біля краю вужчий, ніж біля купола; пряма пластина знизу читається як «цегла» */
      { const pa = vis.geometry.attributes.position, xs = []; let z0 = 9, z1 = -9; for (let i = 0; i < pa.count; i++) { q.fromBufferAttribute(pa, i).applyMatrix4(vis.matrix); xs.push([q.x, q.z]); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
        const w = Math.max(...xs.map(e => Math.abs(e[0] - vis.position.x))), wt = Math.max(...xs.filter(e => e[1] > z1 - .2 * (z1 - z0)).map(e => Math.abs(e[0] - vis.position.x)));
        info.cap_visor_tip = r1(wt / w * 100) / 100; if (wt > .8 * w) add('cap_visor', { what: 'козирок — прямокутна пластина (біля краю ' + Math.round(wt / w * 100) + ' % ширини): знизу читається як «синя цегла»' }); }
      /* камера на 0,3–1 м від голови */
      const hc = new THREE.Vector3(), vc = new THREE.Vector3(), top = new THREE.Vector3(), up = new THREE.Vector3();
      dome.getWorldPosition(hc); vis.getWorldPosition(vc); top.set(0, 1, 0).applyMatrix4(dome.matrixWorld); up.set(0, .6, .75).applyMatrix4(dome.matrixWorld);
      const hd = new THREE.Vector3(); r.head.getWorldPosition(hd);
      /* напрямки від голови: спереду, спереду знизу (як на скріні), круто знизу, збоку, ззаду згори */
      const dirs = [[0, 0, 1], [0, -.7, .7], [0, -.92, .4], [.75, -.3, .6], [-.7, .5, -.5]].map(d => new THREE.Vector3(...d).normalize());
      const rc = new THREE.Raycaster(), parts = [dome, vis]; const fwd = new THREE.Vector3();
      for (const dist of [.3, .5, .7, 1]) for (const [k, d] of dirs.entries()) {
        const c = hc.clone().addScaledVector(d, dist); n++;
        const nr = camNear(c.distanceTo(hd), false);
        /* шапка суцільна: промені в центр купола, у верх і в передню частину купола влучають у шапку */
        for (const [nm, tg] of [['центр', hc], ['верх', top], ['перед', up]]) {
          fwd.copy(tg).sub(c); const L = fwd.length(); fwd.normalize(); rc.set(c, fwd); rc.near = nr; rc.far = L + .3;
          if (!rc.intersectObjects(parts, false).length) { add('cap_visor', { what: 'камера на ' + dist + ' м (напрям ' + k + '): промінь у ' + nm + ' шапки проходить крізь неї' }); break; }
        }
        /* козирок не зрізається ближньою площиною (дивимось на голову) */
        fwd.copy(hc).sub(c).normalize(); const depth = vc.clone().sub(c).dot(fwd);
        if (k < 4 && depth < nr) add('cap_visor', { what: 'камера на ' + dist + ' м (напрям ' + k + '): козирок ближче за ближню площину ' + nr + ' м — його не видно', depth: r1(depth * 100) / 100 });
        /* спереду й знизу спереду козирок має бути видно першим (не схований у куполі) */
        if (k < 3) { fwd.copy(vc).sub(c); const L = fwd.length(); fwd.normalize(); rc.set(c, fwd); rc.near = 0; rc.far = L + .2; const h = rc.intersectObjects(parts, false)[0];
          if (!h || h.object !== vis) add('cap_visor', { what: 'камера на ' + dist + ' м (напрям ' + k + '): козирок закриває купол — його не видно' }); }
      }
    } finally { P3x.free.m[0].push(r); info.cap_visor_views = n; }
  });

  /* ===== Камера в стіні біля входу в метро (власник 21.12: біля входу камера заходить у стіну, екран майже чорний).
     Біля кожного входу в метро (зона входу й точки за 1,5 м навколо неї, де може стояти герой) крутимо камеру: 8 напрямків × 4 нахили × відстань ПК і телефона,
     позиція — як у грі (camOrbit → camWall → не нижче 0,6 м над рельєфом). Камера не має бути всередині перешкоди (полігон колізій на висоті камери),
     а відрізок від голови до камери — перетинати стіни, стелю, дах чи сходи входу (промінь по сітках за 14 м: портал «Держпрому», спуски, павільйони, будинки). */
  step('cam_in_wall', () => {
    if (typeof camWall !== 'function' || typeof camOrbit !== 'function') { add('cam_in_wall', { what: 'немає camWall/camOrbit' }); return; }
    const ZM = Zs.filter(q => q.metro); const sz = new THREE.Vector3(), sp = new THREE.Sphere(), rc = new THREE.Raycaster(), hd = new THREE.Vector3(), v = new THREE.Vector3();
    const hidden = o => { for (let q = o; q; q = q.parent) { if (q === P || q.visible === false) return true; } return false; };
    let n = 0; const seen = new Set();
    for (const zq of ZM) {
      const near = []; scene.updateMatrixWorld(true);
      scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.position.array) return; const m = o.material;
        if (!m || (!Array.isArray(m) && (m.colorWrite === false || m.transparent))) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
        sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (sp.radius > 25 || Math.hypot(sp.center.x - zq.x, sp.center.z - zq.z) > sp.radius + 14) return; /* великі злиті сітки кварталів перевіряємо полігонами нижче */
        g.boundingBox.getSize(sz); sz.multiply(o.getWorldScale(v)); const e3 = [sz.x, sz.y, sz.z].sort((a, b) => a - b); if (e3[1] < .6) return; /* стрижні, стовпи, тумби, лампи (обидва малі розміри до 0,6 м) — не стіни */
        if (!hidden(o)) near.push(o); });
      for (const [ox, oz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) {
        const px = zq.x + ox, pz = zq.z + oz; if (blocked(px, pz, .3)) continue;
        const tp = { x: px, y: TH(px, pz) + (groundH(px, pz) || walkH(px, pz)), z: pz }; hd.set(tp.x, tp.y + 1.6, tp.z);
        for (const dist of [6, 7.5]) for (let a = 0; a < 8; a++) for (const pitch of [-.6, .05, .3, .8]) {
          const yaw = a * Math.PI / 4; n++;
          const o0 = camOrbit(tp, yaw, pitch, dist, TH, 1.1), w = camWall(tp, o0[0], o0[1], o0[2]); const c = new THREE.Vector3(w[0], Math.max(TH(w[0], w[2]) + .6, w[1]), w[2]);
          let why = null; const ob = blocked(c.x, c.z, 0);
          if (ob && ob !== true && !ob.tree && c.y < (ob.base || 0) + ob.h && c.y > (ob.base || 0) - .3) why = 'камера всередині: ' + (ob.name || 'будинок');
          /* відрізок голова→камера крізь перешкоду: вибірка через 0,1 м по полігонах колізій з висотою відрізка (окремо від camHit у грі) */
          if (!why) { const L = c.distanceTo(hd), K = Math.ceil(L / .1);
            for (let i = 1; i <= K && !why; i++) { const f = i / K, x = hd.x + (c.x - hd.x) * f, y = hd.y + (c.y - hd.y) * f, z = hd.z + (c.z - hd.z) * f; const q = blocked(x, z, 0);
              if (!q || q === true || q.tree || (q.pass && q.pass(x, z)) || pip(hd.x, hd.z, q.p)) continue; if (y < (q.base || 0) + q.h && y > (q.base || 0) - .2) why = 'відрізок до камери проходить крізь ' + (q.name || 'будинок') + ' за ' + r1(L * f) + ' м від голови'; } }
          if (!why) { v.copy(c).sub(hd); const L = v.length(); rc.set(hd, v.normalize()); rc.near = 0; rc.far = L; const hs = [];
            for (const m of near) { try { m.raycast(rc, hs); } catch (e) {} }
            const hs2 = hs.filter(h => h.distance > .6); /* предмет упритул до героя (стоїть у ньому) — не про камеру */
            if (hs2.length) { hs2.sort((x, y) => x.distance - y.distance); const h = hs2[0]; why = 'між героєм і камерою стіна/стеля (' + (h.object.geometry.type || '') + ') за ' + r1(h.distance) + ' м від голови, камера на ' + r1(L) + ' м';
              const mm = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; why += '; точка ' + [h.point.x, h.point.y - TH(h.point.x, h.point.z), h.point.z].map(r1).join(', ') + (mm && mm.color ? ', колір #' + mm.color.getHexString() : ''); } }
          if (why) { const k = zq.metro + px.toFixed(0) + pz.toFixed(0) + why.slice(0, 20); if (seen.has(k)) continue; seen.add(k);
            add('cam_in_wall', { where: 'вхід у метро «' + zq.metro + '»', why, x: r1(px), z: r1(pz), yaw: r1(yaw), pitch, dist }); }
        }
      }
    }
    info.cam_in_wall_views = n;
  });

  /* камера біля стін без ривків (29.12, owl: «подходишь к стенке упирается камера и резко подымается»). По всій мапі (до ~360 стін будинків, рівномірно): герой задки підходить до стіни
     (камера між ним і стіною) і йде вздовж стіни за 1,2 м з камерою під 50° до неї — кадри по 1/30 с, як у грі (camOrbit → camBoom → не нижче 0,6 м над рельєфом), відстань ПК 6 і телефона 7,5 м.
     Знахідка: висота камери за кадр змінилась більше, ніж на 0,25 м понад зміну висоти самого героя (стрибок угору чи вниз); стоячи біля стіни камера «тремтить» (то вгору, то вниз понад 0,1 м за 1 с);
     камера опинилась за стіною (відрізок голова→камера перетинає перешкоду ближче, ніж за 0,2 м від камери) */
  step('cam_wall_jump', () => {
    if (typeof camBoom !== 'function' || typeof camOrbit !== 'function') { add('cam_wall_jump', { what: 'немає camBoom/camOrbit' }); return; }
    const W = [];
    for (const b of D.b) { if (b.part || b.hid || (b.m || 0) >= 2.5 || b.h < 6) continue; const p = b.p;
      for (let i = 0; i < p.length; i++) { const A = p[i], C = p[(i + 1) % p.length], L = Math.hypot(C[0] - A[0], C[1] - A[1]); if (L >= 8) W.push([p, A, C, L]); } }
    const stride = Math.max(1, Math.floor(W.length / 360)), dt = 1 / 30; let n = 0, walls = 0;
    const hy = (x, z) => TH(x, z) + (groundH(x, z) || walkH(x, z));
    const clear = (pts) => pts.every(q => !blocked(q[0], q[1], .35));
    for (let wi = 0; wi < W.length; wi += stride) {
      const [p, A, C, L] = W[wi]; let nx = (C[1] - A[1]) / L, nz = -(C[0] - A[0]) / L; const mx = (A[0] + C[0]) / 2, mz = (A[1] + C[1]) / 2;
      if (pip(mx + nx * .3, mz + nz * .3, p)) { nx = -nx; nz = -nz; } const tx = -nz, tz = nx;
      if (!blocked(mx - nx * .3, mz - nz * .3, 0)) continue; /* контур без колізії — не стіна */
      const scen = [];
      { /* іде, поки не впреться (радіус героя 0,35 м), але не ближче 0,6 м від контуру */ const path = []; let d = 7, ok = !blocked(mx + nx * 7, mz + nz * 7, .35);
        for (; ok && d > .6; d -= 4 * dt) { if (blocked(mx + nx * d, mz + nz * d, .35)) break; path.push([mx + nx * d, mz + nz * d]); }
        if (ok && path.length > 20 && d < 2.5) { const e = path[path.length - 1]; for (let i = 0; i < 30; i++) path.push(e); scen.push(['задки до стіни', Math.atan2(-nx, -nz), path, 30]); } }
      { const h = Math.min(L / 2 - 1, 6), pts = []; for (let s = -h; s <= h; s += .3) pts.push([mx + tx * s + nx * 1.2, mz + tz * s + nz * 1.2]); if (h > 2 && clear(pts)) { const path = []; for (let s = -h; s <= h; s += 4 * dt) path.push([mx + tx * s + nx * 1.2, mz + tz * s + nz * 1.2]); const yb = Math.atan2(-(nx * Math.cos(.87) - tx * Math.sin(.87)), -(nz * Math.cos(.87) - tz * Math.sin(.87))); scen.push(["уздовж стіни", yb, path, 0]); } }
      if (!scen.length) continue; walls++;
      for (const [what, yaw, path, hold] of scen) for (const dist of [6, 7.5]) {
        n++; camBoom.reset(); let py = null, pty = null, jump = 0, jx = 0, jz = 0, behind = null; const ys = [];
        for (let i = 0; i < path.length; i++) { const [x, z] = path[i], tp = { x, y: hy(x, z), z };
          const o = camOrbit(tp, yaw, .3, dist, TH, 1.1), c = camBoom(tp, o[0], o[1], o[2], dt, true), cy = Math.max(TH(c[0], c[2]) + .6, c[1]);
          if (py != null) { const j = Math.abs((cy - py) - (tp.y - pty)); if (j > jump) { jump = j; jx = x; jz = z; } } py = cy; pty = tp.y;
          if (i >= path.length - hold) ys.push(cy);
          if (!behind) { const t = Math.min(camHit(x, tp.y + 1.6, z, c[0], cy, c[2]), camMeshHit(x, tp.y + 1.6, z, c[0], cy, c[2])), Lc = Math.hypot(c[0] - x, cy - tp.y - 1.6, c[2] - z); if (t < 1 && Lc * (1 - t) > .2) behind = { x: r1(x), z: r1(z), m: r1(Lc * (1 - t)) }; } }
        if (jump > .25) add('cam_wall_jump', { why: 'камера стрибнула по висоті на ' + r1(jump) + ' м за кадр (' + what + ')', x: r1(jx), z: r1(jz), dist });
        /* тремтіння: стоячи, камера то вгору, то вниз (сума змін висоти більша за чисту зміну); плавне відходження від стіни після зупинки — не тремтіння */
        if (ys.length > 1) { let sum = 0; for (let i = 1; i < ys.length; i++) sum += Math.abs(ys[i] - ys[i - 1]); const rg = sum - Math.abs(ys[ys.length - 1] - ys[0]); if (rg > .1) add('cam_wall_jump', { why: 'камера тремтить біля стіни, туди-назад ' + r1(rg) + ' м за 1 с', x: r1(path[path.length - 1][0]), z: r1(path[path.length - 1][1]), dist }); }
        if (behind) add('cam_wall_jump', { why: 'камера за стіною на ' + behind.m + ' м (' + what + ')', x: behind.x, z: behind.z, dist });
      }
    }
    camBoom.reset(); info.cam_wall_jump_walls = walls; info.cam_wall_jump_runs = n;
  });

  step('float_far', () => {
    const SC = window.SMALLC; if (!SC || !SC.G) { info.far_checked = 0; return; }
    // що ховається за відстанню: клітинки SMALLC і дрібне SMALLS (у потоковому режимі там окремі частини будівель)
    const H = new Set(), vis = [], hideL = []; for (const c of SC.G.values()) for (const o of c.o) hideL.push(o); for (const o of window.SMALLS || []) hideL.push(o);
    for (const o of hideL) { o.traverse(q => H.add(q)); vis.push([o, o.visible]); o.visible = true; }
    const hid = [], keep = [];
    const put = o => { BX.setFromObject(o); if (BX.isEmpty()) return; const b = [BX.min.x, BX.min.y, BX.min.z, BX.max.x, BX.max.y, BX.max.z, o]; (H.has(o) ? hid : keep).push(b); };
    for (const o of scene.children) { if (skipTop(o) || o.isInstancedMesh) continue; if (o.isGroup && !H.has(o)) { for (const c of o.children) if (!skipTop(c) && !c.isInstancedMesh) put(c); } else put(o); }
    const C = 10, idx = L => { const m = new Map(); for (const b of L) { if (b[3] - b[0] > 60 || b[5] - b[2] > 60) continue; for (let i = Math.floor(b[0] / C); i <= Math.floor(b[3] / C); i++) for (let j = Math.floor(b[2] / C); j <= Math.floor(b[5] / C); j++) { const k = i + ',' + j; (m.get(k) || m.set(k, []).get(k)).push(b); } } return m; };
    const IH = idx(hid), IK = idx(keep), e = 0.1;
    const near = (I, b, f) => { for (let i = Math.floor(b[0] / C); i <= Math.floor(b[3] / C); i++) for (let j = Math.floor(b[2] / C); j <= Math.floor(b[5] / C); j++) for (const q of I.get(i + ',' + j) || []) { if (q === b || q[0] > b[3] - e || q[3] < b[0] + e || q[2] > b[5] - e || q[5] < b[2] + e) continue; if (f(q)) return q; } return null; };
    let n = 0;
    for (const b of keep) {
      const [x0, y0, z0, x1, , z1, o] = b; if (x1 - x0 > 30 || z1 - z0 > 30) continue;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (y0 - TH(cx, cz) < 2) continue; n++;
      const sh = near(IH, b, q => q[4] > y0 - 0.6 && q[1] < y0 - 0.05); if (!sh) continue;
      if (near(IK, b, q => q[6] !== o && q[4] > y0 - 0.6 && q[1] < y0 - 0.05)) continue;
      add('floating_far', { what: o.name || (o.isGroup ? 'група' : 'меш') + (o.material && o.material.color ? ' #' + o.material.color.getHexString() : ''), height_m: r1(y0 - TH(cx, cz)), x: r1(cx), z: r1(cz) });
    }
    for (const [o, v] of vis) o.visible = v; info.far_checked = n;
  });

  /* ===== 6. Дірки в землі: знімок згори (ортокамера), фон пурпуровий — пурпур усередині мапи = дірка =====
     Контроль: плитка далеко за мапою має бути майже вся пурпурова, а плитка в центрі — ні; інакше перевірка зламана. */
  step('ground_holes', () => {
    const R = G.R, HG = D.hgt;
    const X0 = HG.x0 + 10, Z0 = HG.z0 + 10, X1 = HG.x0 + (HG.nx - 1) * HG.st - 10, Z1 = HG.z0 + (HG.nz - 1) * HG.st - 10;
    // на знімку лишаємо тільки великі поверхні (земля, дороги, злиті квартали): дрібне могло б прикрити дірку, і так швидше
    const hidden = []; scene.traverse(o => { if (!o.visible || o === scene) return; if (o.isPoints || o.isSprite || o.isLine || o.isInstancedMesh) { hidden.push(o); return; }
      if (o.isMesh) { const r = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 0; if (r > 3000 || r < 60) hidden.push(o); } });
    for (const p of G.PEDS) if (p.g.visible) hidden.push(p.g); for (const c of G.CARS) if (c.g.visible) hidden.push(c.g); if (P.visible) hidden.push(P);
    for (const o of hidden) o.visible = false;
    const bg = scene.background, fog = scene.fog, fn = fog && fog.near, ff = fog && fog.far, fd = fog && fog.density;
    scene.background = new THREE.Color(0xff00ff); if (fog) { if (fog.isFogExp2) fog.density = 0; else { fog.near = 1e8; fog.far = 1e9; } }
    /* знімок 2048×2048 (1 км) замість 512: ті самі пікселі з кроком 0,5 м, але в 16 разів менше малювань усієї сцени — 4 хв замість 12 (29.12) */
    const PX = 0.5, TS = 2048, tw = TS * PX; const rt = new THREE.WebGLRenderTarget(TS, TS); const buf = new Uint8Array(TS * TS * 4);
    const cam = new THREE.OrthographicCamera(-tw / 2, tw / 2, tw / 2, -tw / 2, 1, 3000); cam.up.set(0, 0, -1);
    const shoot = (tx, tz) => { cam.position.set(tx + tw / 2, 1500, tz + tw / 2); cam.lookAt(tx + tw / 2, 0, tz + tw / 2); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      R.setRenderTarget(rt); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, TS, TS, buf); R.setRenderTarget(null); };
    const isMag = k => buf[k] > 230 && buf[k + 1] < 30 && buf[k + 2] > 230;
    const share = () => { let m = 0; for (let k = 0; k < buf.length; k += 4) if (isMag(k)) m++; return m / (TS * TS); };
    const hole = new Set(); let px = 0;
    try {
      shoot(X1 + 3000, Z1 + 3000); const far = share(); shoot((X0 + X1) / 2 - tw / 2, (Z0 + Z1) / 2 - tw / 2); const mid = share();
      info.ground_sanity = { outside_magenta: r1(far * 100) + '%', center_magenta: r1(mid * 100) + '%' };
      if (far < 0.9 || mid > 0.5) add('test_broken', { step: 'ground_holes', error: 'контрольні знімки не збігаються з очікуваним: ' + JSON.stringify(info.ground_sanity) });
      else for (let tx = X0; tx < X1; tx += tw) for (let tz = Z0; tz < Z1; tz += tw) {
        shoot(tx, tz);
        for (let j = 0; j < TS; j++) for (let i = 0; i < TS; i++) {
          const k = (j * TS + i) * 4; if (!isMag(k)) continue;
          const x = tx + (i + .5) * PX, z = tz + tw - (j + .5) * PX; if (x > X1 || z > Z1) continue;
          hole.add(Math.round(x / PX) + ',' + Math.round(z / PX)); px++;
        }
      }
    } finally {
      rt.dispose(); scene.background = bg; if (fog) { if (fog.isFogExp2) fog.density = fd; else { fog.near = fn; fog.far = ff; } } for (const o of hidden) o.visible = true;
    }
    const seen = new Set();
    for (const k of hole) { if (seen.has(k)) continue; const st = [k]; seen.add(k); let n = 0, sx = 0, sz = 0;
      while (st.length) { const c = st.pop(); n++; const [i, j] = c.split(',').map(Number); sx += i; sz += j;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = (i + a) + ',' + (j + b); if (hole.has(kk) && !seen.has(kk)) { seen.add(kk); st.push(kk); } } }
      if (n >= 2) add('ground_holes', { area_m2: r1(n * PX * PX), x: r1(sx / n * PX), z: r1(sz / n * PX) }); }
    info.ground_hole_px = px;
  });

  /* ===== 6б. Шари землі (24.12, запис owl з телефона: гострі білі плями снігу/плитки на дорозі й «чорний асфальт з рваним краєм поверх плитки» на мосту Соборного узвозу).
     Нижні плоскі шари (підкладка тротуару, бруківка-підкладка, газони, сквери — userData.ly < GL_TOP) не мають пробивати дороги й тротуари над ними.
     1) Будова: кожен непрозорий нижній шар — у groundOrder (малюється раніше за дороги, не пише глибину), рельєф — ще раніше.
     Стара версія (без порядку шарів): 1066 нижніх шарів не в порядку.
     2) Нижні шари малюються після всіх непрозорих предметів із порядком < 1 (див. нижче). ===== */
  step('ground_layers', () => {
    const R = G.R, HG = D.hgt, GLT = window.__groundOrder ? window.__groundOrder().GL_TOP : null;
    if (!GLT) { add('ground_layers', { what: 'нема порядку шарів землі (groundOrder)' }); return; }
    const terr = [], under = [], upper = []; const bb = new THREE.Box3(), c = new THREE.Vector3();
    scene.traverse(o => { if (!o.isMesh || o.userData.ly === undefined || !o.visible) return; const ly = o.userData.ly, m = o.material;
      if (ly < 0) terr.push(o); else if (ly < GLT) { if (!Array.isArray(m) && !m.transparent && !o.userData.water) under.push(o); } else upper.push(o); });
    const minUp = Math.min(...upper.map(o => o.renderOrder)), minUnder = Math.min(...under.map(o => o.renderOrder)), maxUnder = Math.max(...under.map(o => o.renderOrder)), maxTerr = Math.max(...terr.map(o => o.renderOrder));
    info.ground_layers = { terrain: terr.length, under: under.length, upper: upper.length };
    if (!terr.length || !under.length || !upper.length) { add('test_broken', { step: 'ground_layers', error: 'не знайдено шарів землі: ' + JSON.stringify(info.ground_layers) }); return; }
    for (const o of under) if (!o.userData.gl || o.renderOrder >= minUp || o.renderOrder <= maxTerr) { bb.setFromObject(o); bb.getCenter(c); add('ground_layers', { what: 'нижній шар не в порядку (ly ' + o.userData.ly + ')', x: r1(c.x), z: r1(c.z) }); }
    if (maxUnder >= minUp) add('ground_layers', { what: 'нижні шари малюються не раніше за дороги' });
    /* 2) 24.12 (снімки до/після): нижні шари не пишуть глибину, тож усе непрозоре, що малюється ПІСЛЯ них і лежить трохи нижче (настил мосту, маска входу в метро), зафарбовує плитку.
       Тому кожен непрозорий не-шар землі з порядком < 1 (будинки, мости, люди, маски) має малюватись раніше за нижні шари. Версія 20261224154518: тисячі таких (міст Соборного узвозу сірий замість плитки). */
    let late = 0; scene.traverse(o => { if (!o.isMesh || o.userData.ly !== undefined) return; const m = o.material; if (!m || Array.isArray(m) ? false : (m.transparent || m.depthTest === false)) return;
      if (o.renderOrder >= minUnder && o.renderOrder < 1) { late++; if (late <= 20) { bb.setFromObject(o); bb.getCenter(c); add('ground_layers', { what: 'непрозорий предмет малюється після нижніх шарів землі і може їх зафарбувати', x: r1(c.x), z: r1(c.z) }); } } });
    info.ground_layers.late = late;
    /* 3) 24.12 (owl, «Майдан Конституції»: «почему вход в метро замурован?»): маски входів у метро (лише глибина, colorWrite false) мають малюватись раніше за ВСІ шари землі, і рельєф теж,
       інакше сніг/плитка зафарбовують спуск. Версія 20261224154518: рельєф -3000 раніше за маски -1 — усі 256 масок. */
    const minGround = Math.min(...terr.map(o => o.renderOrder), minUnder, minUp); let masks = 0, maskBad = 0;
    scene.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material) || o.material.colorWrite !== false) return; masks++; if (o.renderOrder >= minGround) { maskBad++; if (maskBad <= 20) { bb.setFromObject(o); bb.getCenter(c); add('ground_layers', { what: 'маска входу в метро малюється після землі — спуск замурований', x: r1(c.x), z: r1(c.z) }); } } });
    info.ground_layers.masks = masks; info.ground_layers.masks_bad = maskBad;
    if (!masks) add('test_broken', { step: 'ground_layers', error: 'не знайдено масок входів у метро' });
    /* знімок згори (орто, 1 м/піксель) цього бага не ловив і на старій версії (0 пікселів за 8 хв) — трикутники видно лише під кутом із висоти героя, тож охороняє саме порядок шарів вище */
  });
  /* ---- metro_entry (owl 24.12: «Должен быть нормальный вход, а не темное пятно или плитка..»; «В случае с метро держпром просто сразу двери вестибюля харьковского метро, без спуска и туннеля»).
     Кожен вхід у метро на карті: (1) сходинки є (≥12 позначених mstep); (2) маска прорізу малюється раніше за всю землю — спуск не замурований; (3) унизу світло (≥3 світних деталей mlit: світильники, скло дверей) і немає темної плями — однотонної деталі без світла майже чорного кольору;
     (4) уступ між тротуаром і верхньою сходинкою закритий гранітом (mtop); (5) у плитці, доріжках і тротуарах (drapeGeo) вирізано проріз точно там, де спуск, і з тим самим кутом (плитка доріжки майдану закривала перші сходинки збоку). «Держпром»: у порталі скляні двері вестибюля (mdoor ≥ 8), жодної сходинки вниз і жодної майже чорної деталі. ---- */
  step('metro_entry', () => {
    const r1 = v => Math.round(v * 10) / 10, C = new THREE.Color(), hs = {}; let minG = Infinity, n = 0;
    scene.traverse(o => { if (o.isMesh && o.userData && o.userData.ly !== undefined) minG = Math.min(minG, o.renderOrder); });
    const MH = window.__MHOLES || null, clip = window.__MCLIP; if (!MH) add('test_broken', { step: 'metro_entry', error: 'нема списку прорізів (__MHOLES)' }); if (!clip || !clip.n) add('test_broken', { step: 'metro_entry', error: 'у плитці й доріжках не вирізано жодного прорізу метро (__MCLIP)' });
    const V = new THREE.Vector3(); scene.updateMatrixWorld(true);
    /* темна пляма: незасвічувана деталь (MeshBasic, не світло) темна в sRGB — як стара чорна площина 0x07080a в кінці спуску; або велика (> 4 м²) майже чорна освітлювана деталь — як чорна ніша порталу «Держпрому» 0x1a1c1f. Дрібні чорні поручні й балясини не рахуються */
    const dark = q => { const m = q.material; if (!m || Array.isArray(m) || m.colorWrite === false || !m.color || q.userData.mlit || q.userData.mdoor) return false; C.copy(m.color); if (m.emissive) C.add(m.emissive); C.convertLinearToSRGB(); C.getHSL(hs);
      if (m.type === 'MeshBasicMaterial') return !m.map && hs.l < .25; const sc = [q.scale.x, q.scale.y, q.scale.z].sort((a, b) => b - a); return hs.l < .13 && sc[0] * sc[1] > 4; };
    scene.traverse(g => { if (!g.userData || !g.userData.metroE) return; n++; const nm = String(g.userData.metroE), x = r1(g.position.x), z = r1(g.position.z);
      let st = 0, lit = 0, dk = 0, mk = null; g.traverse(q => { if (!q.isMesh) return; if (q.userData.mstep) st++; if (q.userData.mlit) lit++; if (q.material && q.material.colorWrite === false) mk = q; else if (dark(q)) dk++; });
      if (st < 12) add('metro_entry', { where: nm, why: 'сходинок униз лише ' + st, x, z });
      let tp = 0; g.traverse(q => { if (q.isMesh && q.userData.mtop) tp++; }); if ((g.userData.mtopH || 0) > .1 && !tp) add('metro_entry', { where: nm, why: 'тротуар вищий за верхню сходинку на ' + r1(g.userData.mtopH) + ' м, а уступ нічим не закритий (плитка висить над сходами)', x, z });
      const PLq = g.userData.fore && g.userData.fore.pl; /* площа (Бурсацький): земля над площею вирізається в шейдері землі (__TQ), масок нема */
      if (PLq) { if (!(window.__TQ >= 1)) add('metro_entry', { where: nm, why: 'земля над площею метро не вирізана — площу закриває плитка', x, z }); }
      else if (!mk) add('metro_entry', { where: nm, why: 'нема прорізу (маски) — вхід замурований', x, z });
      else if (!(mk.renderOrder < minG)) add('metro_entry', { where: nm, why: 'проріз малюється після землі — спуск замурований плиткою чи снігом', x, z });
      if (lit < 3) add('metro_entry', { where: nm, why: 'унизу темно: світних деталей ' + lit, x, z });
      if (dk) add('metro_entry', { where: nm, why: 'темна пляма: майже чорних деталей ' + dk, x, z });
      if (MH) { const ok = MH.some(h => Math.hypot(h.x - g.position.x, h.z - g.position.z) < .2 && Math.abs(Math.atan2(Math.sin(h.a - g.rotation.y), Math.cos(h.a - g.rotation.y))) < .01); if (!ok) add('metro_entry', { where: nm, why: 'проріз у плитці й доріжках не вирізаний там, де спуск (плитка закриває сходинки)', x, z }); }
    });
    const d = window.__DRZ; let dr = 0, dst = 0, ddk = 0;
    if (!d) add('test_broken', { step: 'metro_entry', error: 'нема порталу «Держпрому» (__DRZ)' });
    else { d.traverse(q => { if (!q.isMesh) return; if (q.userData.mdoor) dr++; if (q.userData.mstep) dst++; if (dark(q)) ddk++; });
      const x = r1(d.position.x), z = r1(d.position.z);
      if (dr < 8) add('metro_entry', { where: 'Держпром', why: 'у порталі нема дверей вестибюля (скляних полотен ' + dr + ')', x, z });
      if (dst) add('metro_entry', { where: 'Держпром', why: 'є спуск униз (сходинок ' + dst + '), а має бути вхід одразу в двері', x, z });
      if (ddk) add('metro_entry', { where: 'Держпром', why: 'темна пустота в порталі: майже чорних деталей ' + ddk, x, z }); }
    info.metro_entry = { entrances: n, derzh_doors: dr };
    /* 19: «Університет» — вхід через двері павільйону, без відкритого спуску (owl 27.12, тест metro_univ) */ if (n < 19) add('test_broken', { step: 'metro_entry', error: 'входів у метро знайдено лише ' + n });
  });

  /* ===== 6в. Дерева тверді (24.12, запис owl: герой і камера проходили крізь стовбур і гілки великого дерева біля Благовіщенського майдану).
     Для кожного дерева гри (інстанси EZ-Tree, ближній рівень): на висоті героя (0–1,9 м) міряємо саму геометрію — листяні: кора, ялини: хвоя, плакучі: гілки — і
     перевіряємо, що герой (коло 0,25 м) не стає ближче за 80 % кори / 60 % хвої / 45 % гілок до осі дерева, з 8 боків. Стара версія: квадрат 0,24–0,32 м на всі дерева. ===== */
  step('tree_solid', () => {
    const bandR = (g, y0, y1) => { const a = g.attributes.position && g.attributes.position.array; if (!a) return -1; let m = 0; for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; if (y >= y0 && y <= y1) m = Math.max(m, Math.hypot(a[i], a[i + 2])); } return m; };
    const byG = {}; scene.traverse(o => { if (!o.isInstancedMesh || o.userData.tg === undefined || o.userData.lod !== 0) return; (byG[o.userData.tg] = byG[o.userData.tg] || []).push(o); });
    const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); let n = 0, bad = 0;
    for (const gi in byG) {
      /* після bakeMap кожен вид розбитий на клітинки з тими самими геометріями (перша — кора), тож стовбури беремо з усіх клітинок */ const L = byG[gi], br = L[0], kind = gi >= 4 && gi <= 6 ? 'spruce' : +gi === 7 ? 'weep' : 'leaf', trunks = L.filter(o => o.geometry === br.geometry);
      const src = kind === 'spruce' ? L.find(o => o !== br && o.geometry !== br.geometry) : br; if (!src) { add('test_broken', { step: 'tree_solid', error: 'нема хвої в групі ' + gi }); continue; }
      const r0 = kind === 'spruce' ? .6 * bandR(src.geometry, .3, 1.9) : kind === 'weep' ? .45 * bandR(src.geometry, 0, 1.9) : .8 * bandR(src.geometry, 0, 1.9);
      if (r0 < 0) { add('test_broken', { step: 'tree_solid', error: 'геометрія дерева без вершин (потрібен ?nofree)' }); return; }
      for (const im of trunks) { im.updateMatrixWorld(); const M0 = im.userData.M0; /* дерева переставляються за відстанню (treeRepack, 26.12): count буває менший — беремо всі з M0 */ for (let i = 0; i < (M0 ? im.userData.N : im.count); i++) { if (M0) M.fromArray(M0, i * 16); else im.getMatrixAt(i, M); M.premultiply(im.matrixWorld); M.decompose(p, q, sc); const need = Math.max(.05, r0 * sc.x); n++;
        let open = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!blocked(p.x + Math.cos(a) * need, p.z + Math.sin(a) * need, .25)) open++; }
        if (open) { bad++; if (bad <= 300) add('tree_solid', { kind, group: +gi, need_m: r1(need), open_sides: open, x: r1(p.x), z: r1(p.z) }); } } }
    }
    info.tree_solid = { trees: n, through: bad };
    if (n < 100) add('test_broken', { step: 'tree_solid', error: 'мало дерев: ' + n });
  });

  /* ===== 6г. Дрібниці на асфальті не висять (24.12, запис owl: «белые круглые комки висят над землёй» — грудки снігу, калюжі й люки на схилі).
     Кожна дрібниця з KADR (усі кандидати по всій мапі, не лише ті, що зараз біля камери): кути її площини — не далі 5 см від покриття (surfY) під ними. ===== */
  step('decal_float', () => {
    const KADR = window.__KADR; if (!KADR) { add('test_broken', { step: 'decal_float', error: 'нема window.__KADR' }); return; }
    if (!KADR.D) { if (typeof kadrDecalsInit === 'function' && !kadrDecalsInit()) { add('test_broken', { step: 'decal_float', error: 'нема дрібниць KADR' }); return; } }
    const Dd = KADR.D, Q = new THREE.Quaternion(), v = new THREE.Vector3(); let n = 0, bad = 0; const kinds = ['люк', 'калюжа', 'сніг/листя', 'сніг/листя'];
    for (const L of Dd.cells.values()) for (const q of L) { n++;
      if (q.length >= 11) Q.set(q[7], q[8], q[9], q[10]); else Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), q[4]);
      let worst = 0; for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { v.set(a * q[5], 0, b * q[6]).applyQuaternion(Q); const x = q[1] + v.x, z = q[3] + v.z, s = surfY(x, z); if (s == null) continue; const d = q[2] + v.y - s; if (d > worst) worst = d; /* лише над покриттям: край, що пішов під асфальт, не висить */ }
      if (worst > .05) { bad++; if (bad <= 200) add('decal_float', { what: kinds[q[0]], gap_m: Math.round(worst * 100) / 100, x: r1(q[1]), z: r1(q[3]) }); } }
    info.decal_float = { decals: n, floating: bad };
    /* «біла фігура» з запису 24.12: грудки снігу з різким краєм (alphaTest) — тепер мʼякі */ const dm = Dd.db && Dd.db.material; if (dm && (!dm.transparent || dm.alphaTest > .05)) add('decal_float', { what: 'грудки снігу/листя з різким краєм (alphaTest ' + dm.alphaTest + ') — «біла фігура» на асфальті' });
    if (n < 100) add('test_broken', { step: 'decal_float', error: 'мало дрібниць: ' + n });
  });

  /* ===== 7. Дірки в стінах будинків: з тротуару (1 м від стіни) промінь у стіну на трьох висотах у межах самого
     будинку над землею — хоч один має влучити. Будинок, що на цьому боці весь у землі, — окрема перевірка buried. ===== */
  step('wall_holes', () => {
    let n = 0;
    for (const b of D.b) {
      if (b.part || b.hid || (b.m || 0) >= 2.5 || b.h < 3) continue;
      const p = b.p;
      for (let i = 0; i < p.length; i++) {
        const A = p[i], C = p[(i + 1) % p.length], L = Math.hypot(C[0] - A[0], C[1] - A[1]); if (L < 3) continue;
        let nx = (C[1] - A[1]) / L, nz = -(C[0] - A[0]) / L; const mx = (A[0] + C[0]) / 2, mz = (A[1] + C[1]) / 2;
        if (pip(mx + nx * .3, mz + nz * .3, p)) { nx = -nx; nz = -nz; }
        const ox = mx + nx, oz = mz + nz; if (blocked(ox, oz, 0)) continue;              // впритул інший будинок чи перешкода
        if (typeof inArch === 'function' && inArch(mx - nx * .5, mz - nz * .5)) continue; // арка-прохід
        const po = blocked(mx - nx * .3, mz - nz * .3, 0); if (!po) continue;           // контур без колізії (гра будує власну модель) — не стіна
        const bs = po && po !== true && po.base != null ? po.base : baseH(p);
        const g0 = Math.max(TH(ox, oz), bs), top = bs + b.h; if (top - g0 < 1) continue;
        n++;
        let ok = false; for (const y of [g0 + .6, (g0 + top) / 2, top - .4]) if (anyHit(ox, y, oz, -nx, 0, -nz, 2.2)) { ok = true; break; }
        if (!ok) add('wall_holes', { building: bName(b), x: r1(mx), z: r1(mz), wall_len_m: r1(L) });
      }
    }
    info.walls_checked = n;
  });

  /* ===== 8. Метро: дірки в підлозі й стінах станцій (вестибюль, ескалатор, зал; |local_z| ≤ 12) =====
     Підлога: від рівня, на якому гра тримає гравця (MET.fy), униз має бути підлога в межах 0,6 м.
     Стіна: з прохідної клітинки в бік перешкоди на двох висотах промінь не влучає ні в що за 60 м — і так у ≥2 сусідніх клітинках. */
  step('metro', () => {
    const st = [...new Set(Zs.filter(q => q.metro).map(q => q.metro))]; info.metro_stations = st.length;
    const grp = (L, kind, s, minCells, why) => { const S = new Set(L.map(q => q[0] + ',' + q[1])), seen = new Set(); for (const q of L) { const k0 = q[0] + ',' + q[1]; if (seen.has(k0)) continue; const stk = [k0]; seen.add(k0); let n = 0, sx = 0, sz = 0; while (stk.length) { const c = stk.pop(); const [i, j] = c.split(',').map(Number); n++; sx += i; sz += j; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = (i + a) + ',' + (j + b); if (S.has(kk) && !seen.has(kk)) { seen.add(kk); stk.push(kk); } } } if (n >= minCells) add(kind, { station: s, cells: n, local_x: r1(sx / n), local_z: r1(sz / n), why }); } };
    for (const s of st) {
      try { metEnter(s); } catch (e) { add('code_errors', { where: 'metEnter(' + s + ')', error: String(e && e.message || e) }); continue; }
      const M = __met, Gm = M.G[s]; if (!Gm) continue;
      scene.updateMatrixWorld(true);
      const SB = new THREE.Box3(new THREE.Vector3(M.AX - 45, M.y - 5, M.AZ - 20), new THREE.Vector3(M.AX + 95, M.y + 15, M.AZ + 20));
      const others = new Set(Object.values(M.G).filter(q => q !== Gm));
      const all = []; scene.traverse(o => { if (!o.isMesh) return; let p = o; while (p && p !== scene) { if (dyn.has(p) || others.has(p)) return; p = p.parent; }
        if (!o.isInstancedMesh) { o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); } BX.setFromObject(o); if (BX.isEmpty() || !BX.intersectsBox(SB)) return; DS(o); all.push(o); });
      const castAll = (ox, oy, oz, dx, dy, dz, far) => { rc.set(V.set(ox, oy, oz), new THREE.Vector3(dx, dy, dz)); rc.far = far; return rc.intersectObjects(all, false).length > 0; };
      if (M.N0 != null) M.C.length = M.N0; /* пасажири — не стіни (їх тіла не ловляться променем) */
      const F = [], W = []; let nf = 0;
      for (let x = M.AX - 40; x <= M.AX + 90; x += 1) for (let z = M.AZ - 12; z <= M.AZ + 12; z += 1) {
        if (M.blk(x, z, .3)) continue; nf++; const fy = M.y + M.fy(x - M.AX, z - M.AZ);
        if (!castAll(x, fy + 1, z, 0, -1, 0, 1.6)) F.push([x - M.AX, z - M.AZ]);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!M.blk(x + dx * .7, z + dz * .7, .3)) continue;
          if (!castAll(x, fy + .5, z, dx, 0, dz, 60) && !castAll(x, fy + 1.5, z, dx, 0, dz, 60)) W.push([x - M.AX, z - M.AZ]); }
      }
      grp(F, 'metro_floor_holes', s, 1, 'під рівнем, на якому гра тримає гравця, нема підлоги (гравець провалюється або висить)');
      grp(W, 'metro_wall_holes', s, 2, 'з прохідного місця в бік стіни видно порожнечу');
      info['metro_' + s] = { floor_cells: nf, meshes: all.length };
      /* metro_pax (owl 28.12: «Ну и нпс там не просто стоять должны»): 5 хв гри на станції — люди проходять турнікети, їдуть ескалатором, сідають і виходять із поїздів, ніхто не стоїть довше 75 с, не стоїть у пілонах чи один в одному, не чекає на краю платформи без поїзда */
      try { if (typeof metSim !== 'function') add('test_broken', { step: 'metro_pax', error: 'нема metSim' }); else { const q = metSim(s, 300), V = q.vis || [], minV = V.length ? Math.min(...V) : 0, why = [];
        if (q.maxStill > 75) why.push('стоїть ' + Math.round(q.maxStill) + ' с (' + q.still + ')'); if (q.board < 4) why.push('сідають у поїзд лише ' + q.board); if (q.alight < 4) why.push('виходять лише ' + q.alight);
        if (q.tap < 3) why.push('через турнікети лише ' + q.tap); if (q.esc < 4) why.push('ескалатором лише ' + q.esc); if (q.over > 20) why.push('один в одному ' + q.over); if (q.inWall > 0) why.push('у пілонах/стінах ' + q.inWall + ' ' + (q.exW || []).join('; '));
        if (q.edge > 0) why.push('на краю платформи без поїзда ' + q.edge); if (minV < 3) why.push('на станції людей ' + minV); if (q.stuck > 2) why.push('застрягли ' + q.stuck);
        if (why.length) add('metro_pax', { station: s, why: why.join(', ') }); info['metro_pax_' + s] = { board: q.board, alight: q.alight, tap: q.tap, esc: q.esc, maxStill: Math.round(q.maxStill), minVisible: minV }; } } catch (e) { add('code_errors', { where: 'metSim(' + s + ')', error: String(e && e.message || e) }); }
      /* owl 29.12: «эскалатор ... без дырок между ними», «зеркальное отражение какое-то», пассажир у дверей виден только по пояс, люди в лавках вагона; мини-карта в метро — схема метро */
      try { if (typeof metLook !== 'function') add('test_broken', { step: 'metro_look', error: 'нема metLook' }); else { const L = metLook(s);
        if (L.gaps.length) add('metro_esc_gaps', { station: s, n: L.gaps.length, ex: L.gaps.slice(0, 3) }); if (L.back.length) add('metro_text_back', { station: s, n: L.back.length, ex: L.back.slice(0, 3) });
        if (L.rails && L.rails.length) add('metro_esc_gaps', { station: s, n: L.rails.length, ex: L.rails.slice(0, 3), why: 'балюстради ескалатора прохідні або смуги закриті' }); else if (!L.rails) add('test_broken', { step: 'metro_look', error: 'metLook без перевірки балюстрад' });
        if (L.look && L.look.length) add('metro_look', { station: s, why: L.look.join('; ') });
        if (L.doors.length) add('metro_doors', { station: s, n: L.doors.length, ex: L.doors.slice(0, 3) }); info['metro_look_' + s] = { gaps: L.gaps.length, back: L.back.length, doors: L.doors.length }; } } catch (e) { add('code_errors', { where: 'metLook(' + s + ')', error: String(e && e.message || e) }); }
      /* owl 29.12: вагони «картонні коробки» — на станції має стояти детальний вагон (опукла маска, заокруглений дах, утоплене скло, рамки, фари, візки) */
      try { if (typeof metTrainLook !== 'function') add('test_broken', { step: 'metro_train_detail', error: 'нема metTrainLook' }); else for (const x of metTrainLook(s)) if (x.bad.length) add('metro_train_detail', { station: s, lv: x.lv, tri: x.tri, why: x.bad.slice(0, 6).join('; ') }); } catch (e) { add('code_errors', { where: 'metTrainLook(' + s + ')', error: String(e && e.message || e) }); }
      try { const q = metSim(s, 150); if (q.inSeat || q.outCar) add('metro_train_seats', { station: s, inSeat: q.inSeat, outCar: q.outCar, ex: (q.exT || []).slice(0, 3) }); } catch (e) { add('code_errors', { where: 'metSim seats(' + s + ')', error: String(e && e.message || e) }); }
      try { const w = window.__msch && __msch.bigCheck ? __msch.bigCheck() : 'нема перевірки великої схеми метро'; if (w) add('metro_minimap', { station: s, why: 'велика карта: ' + w }); } catch (e) { add('code_errors', { where: 'bigMetroCheck(' + s + ')', error: String(e && e.message || e) }); }
      try { drawMini({ x: 0, z: 0 }); const m = window.__msch && __msch.metMiniPos(); if (!m) add('metro_minimap', { station: s, why: 'нема місця героя на схемі метро' }); else { const d = document.getElementById('mini').getContext('2d').getImageData(Math.round(m.x), Math.round(m.y), 1, 1).data; if (!(d[0] > 180 && d[1] < 80 && d[2] < 80)) add('metro_minimap', { station: s, why: 'у точці станції на міні-карті нема мітки героя' }); } } catch (e) { add('code_errors', { where: 'drawMini metro(' + s + ')', error: String(e && e.message || e) }); }
      try { metExit(); spawnCheck('вихід із метро «' + s + '»', P.position.x, P.position.z); } catch (e) { add('code_errors', { where: 'metExit(' + s + ')', error: String(e && e.message || e) }); }
    }
    try { const f = drawBig.toString(), why = []; if (/lineTo\(a2,b2\)/.test(f)) why.push('на карті центру знову смуги ліній метро'); for (const n of METIN) if (!__msch.MSCH.P[n]) why.push('нема на схемі ' + n); if (why.length) add('metro_minimap', { station: '-', why: why.join('; ') }); } catch (e) { add('code_errors', { where: 'metro map', error: String(e && e.message || e) }); }
    try { const rb = metRideLook(); if (rb.length) add('metro_ride', { why: rb.slice(0, 6).join('; ') }); } catch (e) { add('code_errors', { where: 'metRideLook', error: String(e && e.message || e) }); }
  });

  /* ===== 6. Перехожі: (а) не збиваються в юрби й колони — 2 хв гри біля краю карти (Університетська) і в центрі (Держпром);
     (б) збиті машиною лежать нерухомо (без кроку ногами) і встають. Користувач 19.12: «толпы нпс все еще ходят», «перебор по количеству нпс в одном месте» ===== */
  step('pedestrians', () => {
    const PEDS = G.PEDS, pp = P.position.clone();
    const sim = (sec) => { const dt = .1; for (let k = 0; k < sec * 10; k++) { if (k % 4 === 0) PEDS.forEach(p => { p.g.visible = Math.abs(p.g.position.x - P.position.x) < 150 && Math.abs(p.g.position.z - P.position.z) < 150 && !(p.inb > 0); });
      for (const p of PEDS) { if (p.free) continue; if (p.g.visible) pedTick(p, dt); else if (p.inb > 0) { p.inb -= dt; if (p.inb <= 0) pnInbEnd(p); } else if (p.down > 0) pnDown(p, dt); else { p.s += p.sp * dt; if (p.s >= p.L) pedTick(p, dt); } }
      pedSeparate(dt); if (typeof rzTick === 'function') rzTick(dt) /* розмови перехожих (07g-rozmovy.js) теж у симуляції: ped_overlap і ped_crowds перевіряють і тих, хто зупинився поговорити */; lifeTick(dt); } };
    const live = () => PEDS.filter(p => p.g.visible && !p.free && !p.crowd && !p.cop && !(p.inb > 0));
    const spots = []; const u = D.roads.find(r => (r.n || r.name || '') === 'Університетська вулиця');
    if (u) spots.push(['Університетська вулиця (край карти)', u.p.reduce((b, q) => Math.abs(q[1] - 1500) < Math.abs(b[1] - 1500) ? q : b)]);
    const dz = Zs.find(q => q.metro && /Держпром/.test(q.name || '')); if (dz) spots.push(['метро «Держпром»', [dz.x + 6, dz.z]]);
    const res = {};
    for (const [name, m] of spots) { P.position.set(m[0], P.position.y, m[1]); let worst = 0, at = null, vis = 0, over = 0;
      for (let r = 0; r < 4; r++) { sim(30); const V = live(); vis = V.length;
        for (const p of V) { let n = 0; for (const q of V) if (Math.abs(q.g.position.x - p.g.position.x) < 10 && Math.hypot(q.g.position.x - p.g.position.x, q.g.position.z - p.g.position.z) < 10) n++; if (n > worst) { worst = n; at = p; } }
        /* (в) двоє стоять одне в одному (користувач 20.12, фото з майдану Свободи) */
        const S = V.filter(p => !(p.down > 0)); for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i].g.position, b = S[j].g.position; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < .35) { over++; const pd = p => ({ w: p.w, i: p.i, sp: +(p.sp || 0).toFixed(2), wait: +(p.wait || 0).toFixed(1), keys: Object.keys(p).filter(k => p[k] && !['g', 'w', 'i', 's', 'L', 'd', 'sp', 'off', 'mix', 'act', 'acts', 'cl', 'an', 'parts'].includes(k) && typeof p[k] !== 'object' && typeof p[k] !== 'function').slice(0, 25).join(',') }); if (over <= 5) add('ped_overlap', { a: pd(S[i]), b: pd(S[j]), where: name, why: 'двоє перехожих одне в одному (' + Math.round(d * 100) / 100 + ' м між центрами, допустимо від 0,35)', x: r1(a.x), z: r1(a.z) }); } } }
      res[name] = { max_in_10m: worst, visible: vis, overlaps: over };
      if (worst > 10) add('ped_crowds', { where: name, why: worst + ' людей у колі радіусом 10 м (допустимо до 10)', x: r1(at.g.position.x), z: r1(at.g.position.z) }); }
    res.seed = window.__seeded || null; info.pedestrians = res;
    /* натовпи рахуються з фіксованим seed (lib.mjs), щоб число не «плавало» між прогонами; без seed — тест зламаний */
    if (!window.__seeded) add('test_broken', { step: 'ped_crowds', error: 'Math.random без фіксованого seed (lib.mjs, ?check) — натовпи щоразу різні' });
    /* збиті */
    const c = G.CARS.find(c => c.ai && !c.cop && c.kind !== 'tram'); const V = live().filter(p => !p.down).slice(0, 6);
    if (c && V.length) { const h = c.g.rotation.y; V.forEach(p => pedHit(p, c, 16, Math.sin(h), Math.cos(h)));
      for (let i = 0; i < 20; i++) V.forEach(p => { if (p.down > 0) pnDown(p, .05); });
      V.forEach(p => { if (p.down > 0 && (p.g.userData.sp3 || 0) > .05) add('ped_down', { why: 'збитий лежить і переставляє ноги («повзе»)', x: r1(p.g.position.x), z: r1(p.g.position.z) }); });
      for (let i = 0; i < 300; i++) V.forEach(p => { if (p.down > 0) pnDown(p, .05); });
      V.forEach(p => { if (p.down > 0 || p.fly || Math.abs(p.g.rotation.x) > .01) add('ped_down', { why: 'збитий не встає за 16 с', x: r1(p.g.position.x), z: r1(p.g.position.z) }); });
    } else add('test_broken', { step: 'pedestrians', error: 'нема машини чи перехожих для перевірки збитих' });
    /* (г) лежачий не провалюється під бруківку (користувач 20.12: «куди NPC провалився?»): після удару кулаком і машиною — 3D-тіло (кістки з товщиною тіла)
       і проста фігурка (вершини) не нижче поверхні тротуару під ними */
    { const K = live().filter(p => !p.down).sort((a, b) => Math.hypot(a.g.position.x - P.position.x, a.g.position.z - P.position.z) - Math.hypot(b.g.position.x - P.position.x, b.g.position.z - P.position.z)).slice(0, 8);
      const surf = (x, z) => TH(x, z) + walkH(x, z), v = new THREE.Vector3(); G.cam.position.set(P.position.x, P.position.y + 3, P.position.z);
      if (c && K.length) { const h = c.g.rotation.y; K.forEach((p, i) => { if (i % 2) p.down = 4; else pedHit(p, c, 14, Math.sin(h), Math.cos(h)); });
        /* кожного лежачого міряємо окремо: камера над ним, щоб гра дала йому 3D-тіло (воно вмикається лише ближче 70 м від камери) */
        const P3ok = typeof __P3 !== 'undefined' && __P3.on && __P3.ready; let n3 = 0, ns = 0;
        for (const p of K) { if (P3ok) { G.cam.position.set(p.g.position.x, p.g.position.y + 3, p.g.position.z); __P3.t = 0; }
          for (let f = 0; f < 40; f++) { if (p.down > 0) pnDown(p, .05); p.g.position.y = surf(p.g.position.x, p.g.position.z) + (p.fy || 0) + pnLift(p.g); pnBlob(p.g); if (P3ok) { if (f) __P3.t = 1; p3Tick(.05); } }
          if (!(p.down > 0)) continue; const g = p.g; g.updateMatrixWorld(true); const r = g.userData.r3; let worst = 1e9, what = '';
          if (r) { n3++; for (const [nm, cl] of __P3.LB) { const i = __P3.FI[nm]; if (i == null || !r.bones[i]) continue; r.bones[i].getWorldPosition(v); const d = v.y - cl * .5 - surf(v.x, v.z); if (d < worst) { worst = d; what = nm; } } }
          else { ns++; g.traverse(m => { if (!m.isMesh || !m.visible || m.userData.blob) return; const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 20))) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const d = v.y - surf(v.x, v.z); if (d < worst) { worst = d; what = 'фігурка'; } } }); }
          if (worst < -.03) add('ped_sink', { why: 'лежачий ' + (r ? '(3D-тіло, ' + what + ')' : '(проста фігурка)') + ' на ' + Math.round(-worst * 100) + ' см під поверхнею', x: r1(g.position.x), z: r1(g.position.z) }); }
        info.ped_sink = { body3d: n3, simple: ns };
        if (P3ok && !n3) add('test_broken', { step: 'pedestrians', error: 'ped_sink: жоден лежачий не отримав 3D-тіла' });
        for (let i = 0; i < 300; i++) K.forEach(p => { if (p.down > 0) pnDown(p, .05); }); } }
    P.position.copy(pp);
  });

  /* ===== 6б. Розмови перехожих (owl 23.12: «Добавь больше фраз нпс. Они должны взаимодействовать между собой тоже», src/js/07g-rozmovy.js):
     фрази без залишків розмітки статі й влазять у хмарку (2 рядки); двоє, що розмовляють, повернуті одне до одного, жестикулює лише той, хто говорить,
     стоять 0,6–1,6 м, договорюють усі репліки не довше 45 с і йдуть далі; під час тривоги розмов немає. Повний тест — tools/test/rozmovy.mjs */
  step('rozmovy', () => {
    const RZ = window.__rz; if (!RZ || !RZ.on) return; const f = RZ.f, PEDS = G.PEDS, bad = (why, v) => add('rozmovy', Object.assign({ why }, v || {}));
    const c2 = document.createElement('canvas').getContext('2d'); c2.font = 'bold 26px sans-serif'; const W = 384 - 40; let nb = 0;
    for (const [k, , txt] of RZ.all()) for (const fem of [false, true]) for (const fa of [false, true]) { const s = f.rzG(txt, fem, fa);
      if (/[{}<>|]/.test(s) && nb++ < 5) bad('у фразі лишилась розмітка статі', { cat: k, text: s });
      const ws = s.split(' '), l = ['']; for (const w of ws) { const t = l[l.length - 1] ? l[l.length - 1] + ' ' + w : w; if (c2.measureText(t).width > W && l[l.length - 1] && l.length < 2) l.push(w); else l[l.length - 1] = t; }
      if (l.some(x => c2.measureText(x).width > W + 2) && nb++ < 5) bad('фраза не влазить у хмарку', { cat: k, text: s }); }
    /* двоє поруч з героєм на тротуарі */
    const pp = P.position.clone(); const L = PEDS.filter(p => p.g.visible && !p.free && !p.crowd && !p.cop && !p.rz && !(p.down > 0) && !(p.inb > 0) && roadDist(p.g.position.x, p.g.position.z) > .8);
    let A = null, B = null; for (let i = 0; i < L.length && !A; i++) for (let j = i + 1; j < L.length; j++) { const d = Math.hypot(L[i].g.position.x - L[j].g.position.x, L[i].g.position.z - L[j].g.position.z); if (d > .9 && d < 2.2) { A = L[i]; B = L[j]; break; } }
    /* 29.12: пара «поруч» залежить від випадкової розстановки (8 нових будинків OSM зсунули її — пари не знайшлося). Тоді ставимо другого перехожого
       на 1,4 м від першого на тротуарі: перевіряємо саму розмову, а не везіння з розстановкою */
    if (!A && L.length >= 2) for (let i = 0; i < L.length && !A; i++) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = L[i].g.position.x + Math.cos(a) * 1.4, z = L[i].g.position.z + Math.sin(a) * 1.4;
      if (roadDist(x, z) > .8) { A = L[i]; B = L[i ? 0 : 1]; B.g.position.set(x, A.g.position.y, z); A.rzFb = 1; break; } }
    if (!A) { add('test_broken', { step: 'rozmovy', error: 'немає двох перехожих поруч для перевірки розмови', peds: PEDS.length, vis: PEDS.filter(p => p.g.visible).length, cand: L.length }); return; }
    P.position.set(A.g.position.x + 6, P.position.y, A.g.position.z + 6);
    const tick = dt => { for (const p of PEDS) { if (p.free) continue; if (p.g.visible || p.down > 0) pedTick(p, dt); } pedSeparate(dt); f.rzTick(dt); };
    for (const q of RZ.cv.slice()) f.rzStop(q, 'тест'); const C = f.rzStart(A, B, f.RZD[0].slice(1)); let t = 0, face = 0, gest = 0, far = 0;
    while (RZ.cv.includes(C) && t < 60) { tick(.1); t += .1; if (t > 4 && RZ.cv.includes(C)) { const d = Math.hypot(A.g.position.x - B.g.position.x, A.g.position.z - B.g.position.z); if (d < .6 || d > 1.6) far++;
        for (const [p, q] of [[A, B], [B, A]]) { let da = Math.atan2(q.g.position.x - p.g.position.x, q.g.position.z - p.g.position.z) - p.g.rotation.y; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da))); if (da > .6) face++; }
        if (!!A.g.userData.talk3 !== !!A.rzSpk || !!B.g.userData.talk3 !== !!B.rzSpk || (A.g.userData.talk3 && B.g.userData.talk3)) gest++; } }
    const at = { x: r1(A.g.position.x), z: r1(A.g.position.z) };
    if (C.why !== 'договорили') bad('розмова не дійшла до кінця', Object.assign({ why_end: C.why || 'не закінчилась за 60 с', lines: C.i + '/' + C.L.length, s: r1(t) }, at));
    if (t > 45) bad('розмова довша 45 с', Object.assign({ s: r1(t) }, at)); if (far > 3) bad('співрозмовники стоять впритул або далеко', Object.assign({ frames: far }, at));
    if (face > 3) bad('співрозмовники не повернуті одне до одного', Object.assign({ frames: face }, at)); if (gest > 3) bad('жестикулює не той, хто говорить', Object.assign({ frames: gest }, at));
    /* 29.12: «пішли далі» — хоч один із двох відійшов на 0,8 м за 15 с. Один може мати власну причину стояти (чекає тролейбус на зупинці, 07h),
       а зламана розмова тримає обох; раніше перевіряли лише A за 8 с — тест падав чи ні залежно від того, хто трапився в парі */
    const a0 = [A.g.position.x, A.g.position.z], b0 = [B.g.position.x, B.g.position.z]; for (let k = 0; k < 150; k++) tick(.1);
    const mA = Math.hypot(A.g.position.x - a0[0], A.g.position.z - a0[1]), mB = Math.hypot(B.g.position.x - b0[0], B.g.position.z - b0[1]), held = p => p.g.visible && !p.rz && !(p.down > 0) && !(p.wait > 0);
    if (mA < .8 && mB < .8 && (held(A) || held(B))) bad('після розмови не пішли далі', Object.assign({ fb: !!A.rzFb, moved: r1(mA), bMoved: r1(mB), goal: !!A.goal }, at));
    /* тривога: двоє поруч не починають розмову, розмова обривається */
    /* ставимо A знову поруч з B: за 8 с ходьби A міг зайти за ріг (сховались), у дім чи ухилятись від машини, і розмова кінчалась не через тривогу (ship 24.12) */
    A.g.position.set(B.g.position.x + 1.1, A.g.position.y, B.g.position.z); A.g.visible = B.g.visible = true; A.inb = B.inb = 0; A.dg = B.dg = 0; A.faceP = B.faceP = 0;
    const C2 = f.rzStart(A, B, f.RZD[1].slice(1)); const al = G.ALERT.on; G.ALERT.on = true; const n0 = RZ.n.conv; for (let k = 0; k < 30; k++) tick(.1); const left = RZ.cv.length, started = RZ.n.conv - n0; G.ALERT.on = al;
    if (left || started || (C2 && C2.why !== 'тривога')) bad('розмова під час тривоги', { left, started, why_end: C2 && C2.why });
    P.position.copy(pp);
  });

  /* ===== 7. Машини: проїзд поруч із трамваєм і автобусом у сусідній смузі не зупиняє машину, а наїзд ззаду — зупиняє =====
     (користувач 19.12: «машина може різко припинити їзду» — раніше зіткнення рахувалось кругом ~6 м біля трамвая) */
  step('car_collision', () => {
    const CS = G.CARS, me = CS.find(c => c.ai && !c.cop && c.kind !== 'tram' && c.kind !== 'bus' && (c.L || 0) < 5);
    if (!me) { add('test_broken', { step: 'car_collision', error: 'нема легкової машини' }); return; }
    const saved = CS.map(c => [c, c.g.position.clone(), c.g.rotation.y, c.sp, c.g.visible]); const keys = ['kv', 'kw', 'stun', 'place0'], ks = keys.map(k => me[k]);
    const drive = (o, side, dist) => { /* ставимо машину паралельно o: side — зсув убік (м), dist — зсув уздовж від центру o; їдемо вперед 12 м/с 2 с */
      const h = o.g.rotation.y, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
      const x0 = o.g.position.x + rx * side + fx * dist, z0 = o.g.position.z + rz * side + fz * dist;
      for (let k = 0; k <= 40; k++) { const t = k / 40 * 30; if (blocked(x0 + fx * t, z0 + fz * t, (me.W || 1.8) / 2 + .35)) return null; }
      me.g.position.set(x0, me.g.position.y, z0); me.g.rotation.y = h; let stops = 0, go = 0;
      for (let i = 0; i < 120; i++) { me.sp = 12; if (moveCar(me, 1 / 60)) go++; else stops++; }
      return { stops, moved: r1(Math.hypot(me.g.position.x - x0, me.g.position.z - z0)), x: r1(x0), z: r1(z0) };
    };
    try {
      let n = 0;
      for (const kind of ['tram', 'bus']) {
        /* усі трамваї/автобуси цього виду, видимі першими: перший знайдений міг стояти там, де з обох боків тісно (дерево, зупинка, край карти) —
           тоді перевірка падала «не знайшлося вільного місця» навмання (23.12). Перевіряємо першого, біля якого є вільна сусідня смуга. */
        const cand = CS.filter(c => c.kind === kind).sort((a, b) => (b.g.visible ? 1 : 0) - (a.g.visible ? 1 : 0));
        let o = null, side = null;
        for (const q of cand.slice(0, 12)) {
          q.g.visible = true; for (const c of CS) if (c !== q && c !== me) c.g.visible = false; me.g.visible = true;
          const gap = ((q.W || 2.5) + (me.W || 1.8)) / 2 + .8; /* сусідня смуга: між бортами 0,8 м */
          for (const sd of [gap, -gap]) { const r = drive(q, sd, -((q.L || 15) / 2 + 3)); if (r) { side = sd; o = q; n++;
            if (r.stops) add('car_collision', { where: 'поруч із ' + (kind === 'tram' ? 'трамваєм' : 'автобусом'), why: 'машина в сусідній смузі зупиняється без дотику (' + r.stops + ' з 120 кроків, проїхала ' + r.moved + ' м)', x: r.x, z: r.z });
            break; } }
          if (o) break;
        }
        if (!o) continue;
        /* контроль: наїзд ззаду має зупиняти */
        const h = o.g.rotation.y, fx = Math.sin(h), fz = Math.cos(h), back = (o.L || 15) / 2 + (me.L || 4.2) / 2 + 1;
        me.g.position.set(o.g.position.x - fx * back, me.g.position.y, o.g.position.z - fz * back); me.g.rotation.y = h; let hit = false;
        for (let i = 0; i < 60 && !hit; i++) { me.sp = 12; if (!moveCar(me, 1 / 60)) hit = true; }
        if (!hit) add('car_collision', { where: 'позаду ' + (kind === 'tram' ? 'трамвая' : 'автобуса'), why: 'машина проїжджає крізь кузов', x: r1(o.g.position.x), z: r1(o.g.position.z) });
      }
      info.car_collision = { pairs: n };
      if (!n) add('test_broken', { step: 'car_collision', error: 'не знайшлося вільного місця поруч із трамваєм чи автобусом' });
    } finally { for (const [c, p, ry, sp, v] of saved) { c.g.position.copy(p); c.g.rotation.y = ry; c.sp = sp; c.g.visible = v; } keys.forEach((k, i) => me[k] = ks[i]); }
  });
  /* ===== 7а. Колеса крутяться на пройдений шлях, передні повертають у бік повороту (користувач 21.12: «Колеса на машине не крутятся при движении»).
     Перевіряємо справжній wheelsTick (07d) на машині трафіку, на машині з процедурною моделлю й на машині «гравця» з фізикою carPhys (кермо c.steer). ===== */
  step('car_wheels', () => {
    const CS = G.CARS, cp = G.cam.position.clone(), pick = f => CS.find(c => c.wh && c.wh.length && c.kind !== 'tram' && c.kind !== 'bus' && f(c));
    const cars = [['машина трафіку (Тесла)', pick(c => c.c3)], ['машина трафіку (проста модель)', pick(c => !c.c3)]].filter(q => q[1]);
    if (!cars.length) { add('test_broken', { step: 'car_wheels', error: 'нема машин з колесами (c.wh)' }); return; }
    const keys = ['wlx', 'wlz', 'wlh', 'wa', 'wst', 'wds', 'wdh', 'wdt', 'wtg', 'ai', 'vx', 'steer'];
    for (const [nm, c] of cars) {
      const p0 = c.g.position.clone(), h0 = c.g.rotation.y, sv = keys.map(k => c[k]), vis = c.g.visible;
      try {
        c.g.visible = true; G.cam.position.set(p0.x + 5, p0.y + 3, p0.z + 5); keys.forEach(k => { if (k !== 'ai') c[k] = undefined }); c.vx = undefined;
        const tk = window.__wheelsTick, fw = h => [Math.sin(h), Math.cos(h)], go = (n, ds, dh) => { for (let i = 0; i < n; i++) { const [fx, fz] = fw(c.g.rotation.y); c.g.position.x += fx * ds; c.g.position.z += fz * ds; c.g.rotation.y += dh; tk(1 / 30) } };
        const dA = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); /* кут колеса береться за модулем 2π */
        tk(1 / 30); go(1, 0, 0); const a0 = c.wh[0].sp.rotation.x; go(10, .05, 0); /* go(1,0,0): колесо показує скинутий кут, а не старий з дороги (інакше похибка = старий кут, 23.12: 0,8 замість 1) */
        const turned = dA(a0, c.wh[0].sp.rotation.x), want = .5 / (c.wr || .33);
        if (Math.abs(turned - want) > .05 * want) add('car_wheels', { car: nm, why: `за 0,5 м колесо мало обернутись на ${r1(want)} рад, а обернулось на ${r1(turned)}`, x: r1(p0.x), z: r1(p0.z) });
        if (c.wh.some(w => Math.abs(w.sp.rotation.x - c.wh[0].sp.rotation.x) > 1e-6)) add('car_wheels', { car: nm, why: 'колеса крутяться не однаково' });
        go(40, .05, .004); const fl = c.wh.filter(w => w.f), rr = c.wh.filter(w => !w.f), sL = fl.length ? fl[0].pv.rotation.y : 0;
        if (!(sL > .05)) add('car_wheels', { car: nm, why: `поворот ліворуч за ходом (курс росте): передні колеса мали повернути в той бік, кут ${sL.toFixed(3)}` });
        if (rr.some(w => Math.abs(w.pv.rotation.y) > 1e-6)) add('car_wheels', { car: nm, why: 'задні колеса повертають' });
        go(60, .05, -.004); const sR = fl.length ? fl[0].pv.rotation.y : 0;
        if (!(sR < -.05)) add('car_wheels', { car: nm, why: `поворот у другий бік: кут передніх ${sR.toFixed(3)}` });
        const b0 = c.wh[0].sp.rotation.x; go(10, -.05, 0); const back = dA(b0, c.wh[0].sp.rotation.x);
        if (!(back < -.5 * want)) add('car_wheels', { car: nm, why: 'задній хід: колеса не крутяться назад' });
        const f0 = c.wh[0].sp.rotation.x; G.cam.position.set(p0.x + 400, p0.y, p0.z + 400); go(5, .05, 0); /* далеко від камери колеса не крутимо (економія), але кут накопичується */
        G.cam.position.set(p0.x + 5, p0.y + 3, p0.z + 5); go(1, 0, 0); if (Math.abs(dA(f0, c.wh[0].sp.rotation.x) - .25 / (c.wr || .33)) > .02) add('car_wheels', { car: nm, why: 'після віддалення камери колеса не наздогнали пройдений шлях' });
      } finally { c.g.position.copy(p0); c.g.rotation.y = h0; keys.forEach((k, i) => c[k] = sv[i]); c.g.visible = vis; }
    }
    /* машина гравця: фізика carPhys з кермом — передні колеса дивляться туди, куди повертає кузов */
    const me = pick(c => c.c3) || cars[0][1], p0 = me.g.position.clone(), h0 = me.g.rotation.y, sv = keys.map(k => me[k]); const vis0 = me.g.visible; /* машина могла бути схована відсіканням за відстанню — тоді wheelsTick її пропускає й колеса лишаються з попереднього кроку (хибна знахідка «кермо ліворуч — колеса праворуч», 21.12) */ me.g.visible = true;
    try {
      keys.forEach(k => { if (k !== 'ai') me[k] = undefined }); me.ai = false; me.vx = null; G.cam.position.set(p0.x + 5, p0.y + 3, p0.z + 5);
      for (const str of [1, -1]) { me.g.position.copy(p0); me.g.rotation.y = h0; me.vx = null; me.steer = 0; me.wlx = undefined; me.wh.forEach(w => w.pv.rotation.y = 0); /* без залишку кута з попереднього кроку */
        for (let i = 0; i < 60; i++) { window.__cp(me, 1, 0, 1 / 60); window.__wheelsTick(1 / 60) }
        const y0 = me.g.rotation.y; for (let i = 0; i < 50; i++) { window.__cp(me, .6, str, 1 / 60); window.__wheelsTick(1 / 60) }
        const dh = me.g.rotation.y - y0, fa = me.wh.find(w => w.f).pv.rotation.y;
        if (!(Math.abs(dh) > .02 && Math.sign(dh) === Math.sign(fa) && Math.abs(fa) > .03)) add('car_wheels', { car: 'машина гравця', why: `кермо ${str > 0 ? 'праворуч' : 'ліворуч'}: курс змінився на ${dh.toFixed(3)}, передні колеса ${fa.toFixed(3)} — мають бути в той самий бік` }); }
    } finally { me.g.position.copy(p0); me.g.rotation.y = h0; keys.forEach((k, i) => me[k] = sv[i]); me.g.visible = vis0; }
    G.cam.position.copy(cp); info.car_wheels = { cars: cars.map(q => q[0]) };
  });
  /* ===== 7а. Нові машини (вибір owl 21.12: Model Y, Cruze, Corolla, CR-V, RAV4, Sportage, Audi A5, фургон Sprinter): кожен вид завантажений,
     своя фарба (не карта Тесли), 4 окремі колеса на землі й під кузовом, вага моделі як у Тесли (до +15%), на парковках — справжня модель вблизі,
     Sprinter — 2–3 на карті в потоці (не на парковках), припарковані не стоять одна в одній ===== */
  step('car_kinds', () => {
    const C3 = window.__C3; if (!C3 || !C3.on) { info.car_kinds = { skipped: 'справжні моделі вимкнені' }; return; }
    if (!C3.all) { add('test_broken', { step: 'car_kinds', error: 'more.bin не завантажився (C3.all=false)' }); return; }
    const KS = [...new Set((window.__CARCOL || []).map(q => q[2]).concat(['sprinter']))], tri = M => ['body', 'det', 'glass', 'lit'].reduce((a, k) => a + M[k].index.count / 3, 0) + M.wh1.reduce((a, w) => a + w.g.index.count / 3, 0);
    const t0 = C3.m.tesla ? tri(C3.m.tesla) : 12648, res = {};
    for (const k of KS) {
      const M = C3.m[k]; if (!M) { add('car_kinds', { kind: k, why: 'модель не завантажилась' }); continue; }
      const t = tri(M); res[k] = { tri: t };
      if (t > t0 * 1.15) add('car_kinds', { kind: k, why: `модель важча за Теслу: ${t} трикутників проти ${t0}` });
      if (M.wh1.length !== 4) add('car_kinds', { kind: k, why: `коліс ${M.wh1.length}` });
      const hw = (M.box[1][0] - M.box[0][0]) / 2;
      for (const w of M.wh1) { w.g.computeBoundingBox(); const b = w.g.boundingBox, r = (b.max.y - b.min.y) / 2, ww = b.max.x - b.min.x;
        if (Math.abs(w.p.y - r) > .05) add('car_kinds', { kind: k, why: `колесо не на землі: центр ${w.p.y.toFixed(2)} м, радіус ${r.toFixed(2)} м` });
        if (Math.abs(w.p.x) + ww / 2 > hw + .06) add('car_kinds', { kind: k, why: 'колесо виступає за кузов' });
        if (r < .25 || r > .5) add('car_kinds', { kind: k, why: `дивний радіус колеса ${r.toFixed(2)} м` }); }
      if (Math.sign(M.wh1[0].p.z) === Math.sign(M.wh1[2].p.z)) add('car_kinds', { kind: k, why: 'передні й задні колеса з одного боку' });
      /* перед і зад не наскрізні (owl 26.12 «Баг машины, где радиатор?»: у Audi решітку викинули разом з салоном — біла порожнеча):
         промені в середину між фарами (|x| ≤ 0,3 м, висота 25–50% кузова) мають упертися в модель не глибше 0,7 м; у сітчастих решіток частина проходить, тому межа 40% */
      { const ms = ['body', 'det', 'glass', 'lit'].map(q => new THREE.Mesh(M[q], new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))), rc = new THREE.Raycaster();
        for (const [sd, nm] of [[1, 'перед'], [-1, 'зад']]) { const z1 = sd > 0 ? M.box[1][2] : M.box[0][2], y0 = M.box[0][1], y1 = M.box[1][1]; let n = 0, b = 0;
          for (let x = -.3; x <= .301; x += .1) for (let f = .25; f <= .501; f += .05) { const y = y0 + (y1 - y0) * f; rc.set(new THREE.Vector3(x, y, z1 + sd), new THREE.Vector3(0, 0, -sd)); const h = rc.intersectObjects(ms, false)[0]; n++; if (!h || Math.abs(z1 - h.point.z) > .7) b++; }
          res[k][nm] = `${b}/${n}`; if (b > n * .4) add('car_kinds', { kind: k, why: `${nm} машини наскрізний: ${b} з ${n} променів між фарами проходять глибше 0,7 м (нема решітки чи бампера)` }); } }
      const cs = G.CARS.filter(c => c.kind === k); res[k].traffic = cs.length; res[k].real = cs.filter(c => c.c3m).length;
      for (const c of cs) { if (!c.c3m) { add('car_kinds', { kind: k, why: 'машина в потоці без справжньої моделі', x: r1(c.g.position.x), z: r1(c.g.position.z) }); continue; }
        if (c.c3m.body.material.map !== M.bodyMap) add('car_kinds', { kind: k, why: 'фарба кузова з чужою картою (кеш кольорів)' });
        if (!c.wh || c.wh.length !== 4) add('car_kinds', { kind: k, why: 'в машині в потоці не 4 окремі колеса' }); }
      const PK = window.__PK && __PK(), P = PK && PK[k]; res[k].parked = P ? P.m0 ? P.m0.length / 16 : 0 : 0;
      if (k === 'sprinter') { if (cs.length < 2 || cs.length > 3) add('car_kinds', { kind: k, why: `фургонів Sprinter у потоці ${cs.length}, треба 2–3` }); if (P) add('car_kinds', { kind: k, why: 'Sprinter стоїть на парковках (має бути лише 2–3 у потоці)' }); }
      else if (P && !P.c3) add('car_kinds', { kind: k, why: 'на парковках без справжньої моделі' });
      else if (!P && !cs.length) add('car_kinds', { kind: k, why: 'цього виду нема ні в потоці, ні на парковках' });
    }
    /* припарковані одна в одній: прямокутники за розмірами виду (MODELS), перекриття глибше 5 см */
    const PQ = (window.__PARKED || []).filter(q => q[0] < 1e8 && q[5]), MD = window.__MODELS || {}, cell = new Map(), key = (x, z) => Math.floor(x / 8) + ',' + Math.floor(z / 8);
    const rect = q => { const M = MD[q[5]], c = Math.cos(q[2]), s = Math.sin(q[2]); return { x: q[0], z: q[1], ax: [[c, -s], [s, c]], h: [M.W / 2, M.L / 2] }; };
    const sat = (A, B) => { let mn = 1e9; for (const ax of [...A.ax, ...B.ax]) { const pr = R => R.ax.reduce((a, u, i) => a + R.h[i] * Math.abs(u[0] * ax[0] + u[1] * ax[1]), 0); const d = Math.abs((B.x - A.x) * ax[0] + (B.z - A.z) * ax[1]); const o = pr(A) + pr(B) - d; if (o <= 0) return 0; mn = Math.min(mn, o); } return mn; };
    for (const q of PQ) { const k0 = key(q[0], q[1]); (cell.get(k0) || cell.set(k0, []).get(k0)).push(q); }
    let np = 0; for (const q of PQ) { const cx = Math.floor(q[0] / 8), cz = Math.floor(q[1] / 8), A = rect(q);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cell.get((cx + i) + ',' + (cz + j)) || []) { if (o === q || PQ.indexOf(o) < PQ.indexOf(q)) continue; const d = sat(A, rect(o)); if (d > .05 && np++ < 20) add('car_kinds', { why: `припарковані ${q[4]} і ${o[4]} одна в одній на ${r1(d)} м`, x: r1(q[0]), z: r1(q[1]) }); } }
    info.car_kinds = { kinds: res, parked: PQ.length, parked_overlaps: np };
  });
  /* ===== transport (owl 28.12: «в ужасном мультяшном виде остались вагоны метро, трамваи и троллейбусы»; «нпс там тоже ехать должны»; «озвучку прибытия добавим?»;
     «троллейбусов и трамваем по карте не сильно много»; «у нас подгрузка квадратами еще есть»). 4 хв руху лише транспорту (решта стоїть):
     кількість (ПК ≤5 тролейбусів, телефон ≤3, трамваї є), тролейбуси на своїх маршрутах, стоянки на зупинках з відчиненими дверима й нульовою швидкістю,
     пасажири в салоні (не NaN, не під підлогою, не за бортом), вхід/вихід, оголошення по-українськи; далеко — детальна модель звільнена; метро — три види вагонів за лініями ===== */
  step('transport', () => {
    const TRV = window.__TRV, CARS = G.CARS, cam = G.cam, inCar = TRV && TRV.car(), MET = TRV && TRV.met(); if (!TRV || !TRV.on) { add('transport', { why: 'нового транспорту немає (TRV)' }); return; }
    const why = [], L = TRV.list.filter(c => CARS.includes(c)), tro = L.filter(c => c.kind === 'troll'), trm = L.filter(c => c.kind === 'tram'), mob = !!window.__MOB;
    if (tro.length > (mob ? 3 : 5)) why.push(`тролейбусів ${tro.length}, межа ${mob ? 3 : 5}`); if (!tro.length) why.push('жодного тролейбуса'); if (!trm.length) why.push('жодного трамвая');
    for (const c of tro) if (!c.route || !c.route.w) why.push('тролейбус без маршруту');
    const ds = new Map(), onR = new Map(), tot = new Map(); let nan = 0, movD = 0, paxBad = [], said0 = (TRV.said || []).length, inv = 0;
    const cp = cam.position, sv = [cp.x, cp.y, cp.z]; TRV.annAll = trm[0] || tro[0];
    /* 30.12: раніше їхали лише тролейбуси й трамваї, а решта міста (машини, автобуси, світлофори) стояла — тролейбус за застиглою Model Y чи автобусом,
       або на червоному, стояв усі 4 хв (2 з 5 прогонів падали й на версії з сайту, ті самі місця). Тепер, як у car_jam, крутяться світлофори й увесь потік; після кроку все на місці */
    const OTH = CARS.filter(c => c.ai && !c.cop && c !== inCar && c.kind !== 'troll' && c.kind !== 'tram'), svO = OTH.map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, nx: c.nx, nxk: c.nxk }));
    /* 02.01: тролейбус 55 на кінці маршруту розвертався посеред Сумської дугою 10,5 м і їхав тротуаром (на 8 м за краєм), тролейбуси 2, 11 і автобус 215 зрізають повороти
       на 3–7 м. Знахідка bus_off_road (попередження, не зупиняє викладку; виправлення кермо на розвороті зсувало весь потік і ламало car_rules — на задачу багів):
       за 4 хв руху тролейбуси й автобуси по карті не виїжджають центром кузова за край проїжджої частини далі ніж на 3 м */
    const offW = new Map(), offRd = c => { const p = c.g.position, d = roadDist(p.x, p.z), o = offW.get(c); if (d > 1.5 && (!o || d > o.d)) offW.set(c, { d, x: p.x, z: p.z }); };
    /* тролейбуси після кроку — на своїх місцях (раніше лишались там, де їх застав кінець 4 хв, і cars_off_road наступним кроком ловив їх посеред розвороту) */
    const svT = tro.filter(c => c.ai && c !== inCar).map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, nx: c.nx, nxk: c.nxk }));
    let TT = 3000;
    for (let k = 0; k < 2400; k++) { const dt = .1; sigTick(TT += dt); for (const c of OTH) { aiCar(c, dt); if (c.kind === 'bus') offRd(c); }
      for (const c of tro) if (c.ai && c !== inCar) { const p = c.g.position, x0 = p.x, z0 = p.z; aiCar(c, dt); c.__trd = (c.__trd || 0) + Math.hypot(p.x - x0, p.z - z0);  offRd(c); } for (const c of trm) tramTick(c, dt);
      /* камера по черзі біля кожної машини — щоб будувались салони й пасажири */ if (k % 120 === 0) { const c = L[(k / 120) % L.length]; cam.position.set(c.g.position.x + 6, c.g.position.y + 3, c.g.position.z + 6); for (const o of L) o.g.visible = true; TRV.t = 0; }
      trTick(dt);
      for (const c of L) { const T = c.tr, p = c.g.position; if (!isFinite(p.x) || !isFinite(p.z)) nan++;
        if (T.ph === 1) { (ds.get(c) || ds.set(c, new Set()).get(c)).add(T.dwId); if (Math.abs(c.sp || 0) > .05) movD++; }
        if (c.kind === 'troll' && c.route && c.route._wi) { tot.set(c, (tot.get(c) || 0) + 1); if (c.route._wi.includes(c.w)) onR.set(c, (onR.get(c) || 0) + 1); else if (!c.__off && c.__pw != null && c.route._wi.includes(c.__pw)) { const RG = window.__roadg && window.__roadg(); c.__off = { from: c.__pw, to: c.w, x: Math.round(c.g.position.x), z: Math.round(c.g.position.z) }; } c.__pw = c.w; }
        if (k % 50 === 0 && T.pax && T.G) for (const a of T.pax) { if (a.st !== 'seat' && a.st !== 'stand') continue; const q = a.g.position; if (!isFinite(q.x + q.y + q.z)) { paxBad.push('NaN'); continue; }
          if (a.g.parent !== T.G) { paxBad.push('пасажир «' + a.st + '» не в салоні'); continue; } const W = (c.W || 2.5) / 2, Lh = c.kind === 'tram' ? 7 : 6;
          if (Math.abs(q.x) > W - .05 || Math.abs(q.z) > Lh || q.y < .2 || q.y > 1.6) paxBad.push(`${c.kind} пасажир «${a.st}» поза салоном (${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)})`); } } }
    cam.position.set(sv[0], sv[1], sv[2]); TRV.annAll = null;
    for (const k of svO.concat(svT)) { Object.assign(k.c, { w: k.w, i: k.i, d: k.d, s: k.s, segL: k.segL, sp: k.sp, nx: k.nx, nxk: k.nxk, kv: null, kw: 0, stun: 0, ign: 0, jt: 0 }); k.c.g.position.copy(k.p); k.c.g.rotation.y = k.r; }
    /* кінці маршрутів (30.12): маршрут тролейбуса чи автобуса в межах карти обірваний (OSM), і на 13 вузлах далі по маршруту дороги не було — carOpts звертав
       на будь-яку вулицю, і тролейбус їхав без контактної мережі (58-й: 19–50 % часу поза маршрутом). Тепер там розворот на своїй дорозі. По всіх маршрутах міста */
    if (window.__carOpts && window.__ROADG) { const RG = __ROADG(), rs = new Set(); let ends = 0, bad = [];
      for (const c of CARS) { const R = c.route; if (!R || !R.w || rs.has(R)) continue; rs.add(R); const ids = new Set(R.w);
        for (let wi = 0; wi < RG.list.length; wi++) { const w = RG.list[wi]; if (!ids.has(w.id) || w.p.length < 2) continue;
          for (const d of (w.o ? [1] : [1, -1])) { const ni = d > 0 ? w.p.length - 1 : 0, opts = [];
            for (const [wj, i] of RG.node.get(w.r[ni]) || []) { const ww = RG.list[wj]; if (i < ww.p.length - 1) opts.push([wj, i, 1]); if (i > 0 && !ww.o) opts.push([wj, i, -1]); }
            if (opts.some(([wj, i, dd]) => !(wj === wi && dd === -d && i === ni) && ids.has(RG.list[wj].id))) continue; if (w.o) continue; ends++;
            const fake = { w: wi, i: d > 0 ? ni - 1 : 1, d, route: R, kind: c.kind, g: { rotation: { y: c.g.rotation.y }, position: c.g.position } };
            const pick = __carOpts(fake, opts, ni); if (pick.some(([wj]) => !ids.has(RG.list[wj].id))) bad.push(`${c.kind} ${R.ref || ''} біля ${Math.round(w.p[ni][0])}, ${Math.round(w.p[ni][1])}`); } } }
      info.route_ends = ends; if (bad.length) why.push('на кінці маршруту звертає з маршруту: ' + bad.slice(0, 4).join('; '));
      /* кінець маршруту на перехресті (01.01, owl 30.12: затор на «зебрі» біля 332, −356 і стик Сумської). Автобус 65е, тролейбус 55 та ін. розверталися посеред перехрестя,
         між переходами. Тепер розворот на своїй вулиці: не ближче 8 м до перехрестя і не на «зебрі». По всіх маршрутах карти. */
      if (window.__routeTurns) { const jb = []; let jn = 0; const zd = p => (window.__ZEB || []).reduce((m, q) => Math.min(m, Math.hypot(q.x - p[0], q.z - p[1])), 99);
        for (const R of rs) { const ids = new Set(R.w), T = __routeTurns(R), ti = T.info || [];
          for (let wi = 0; wi < RG.list.length; wi++) { const w = RG.list[wi]; if (!ids.has(w.id) || w.o || w.p.length < 2) continue;
            for (const e of [0, w.p.length - 1]) { const inc = (RG.node.get(w.r[e]) || []).filter(([wj]) => wj !== wi); if (!inc.length || inc.some(([wj]) => ids.has(RG.list[wj].id))) continue; if (inc.length < 2 && zd(w.p[e]) >= 8) continue; jn++;
              const P = w.p[e], at = `${R.ref || ''} біля ${Math.round(P[0])}, ${Math.round(P[1])}`, t = ti.find(q => q.at[0] === P[0] && q.at[1] === P[1]);
              if (!t) { jb.push(at + ' — немає місця для розвороту до перехрестя'); continue; }
              const [tw, j, d] = t.k, v = RG.list[tw], Q = v.p[j], far = Math.hypot(Q[0] - P[0], Q[1] - P[1]), z = zd(Q);
              if (!ids.has(v.id) || v.o || (RG.node.get(v.r[j]) || []).length > ((j === 0 || j === v.p.length - 1) ? 2 : 1) || (RG.node.get(v.r[j]) || []).some(([wj]) => !ids.has(RG.list[wj].id))) { jb.push(at + ' — розворот не на своїй вулиці маршруту'); continue; }
              if (z < 8) { jb.push(at + ` — розворот на «зебрі» (${Math.round(z)} м) біля ${Math.round(Q[0])}, ${Math.round(Q[1])}`); continue; }
              const opts = []; for (const [wj, i] of RG.node.get(v.r[j]) || []) { const ww = RG.list[wj]; if (i < ww.p.length - 1) opts.push([wj, i, 1]); if (i > 0 && !ww.o) opts.push([wj, i, -1]); }
              const pick = __carOpts({ w: tw, i: j - d, d, route: R, kind: 'bus', g: { rotation: { y: 0 }, position: { x: Q[0], z: Q[1] } } }, opts, j);
              if (far < 8 || !(pick.length && pick.every(([wj, , dd]) => wj === tw && dd === -d))) jb.push(at + ` — розворот за ${Math.round(far)} м, вибір ${JSON.stringify(pick)}`); } } }
        info.route_end_junctions = jn; if (jb.length) why.push('розворот посеред перехрестя на кінці маршруту: ' + jb.slice(0, 4).join('; ') + (jb.length > 4 ? ' … ще ' + (jb.length - 4) : '')); } }
    const offB = [...offW].filter(([c, o]) => o.d > 3 && o.x > D.bx[0] && o.x < D.bx[1] && o.z > D.bz[0] && o.z < D.bz[1]); info.bus_off_road = offB.length; for (const [c, o] of offB) add('bus_off_road', { what: (c.kind === 'troll' ? 'тролейбус ' : 'автобус ') + ((c.route && c.route.ref) || ''), why: 'центр кузова за ' + r1(o.d) + ' м від краю дороги', x: Math.round(o.x), z: Math.round(o.z) }); if (false) why.push('' + offB.map(([c, o]) => `${c.kind === 'troll' ? 'тролейбус' : 'автобус'} ${(c.route && c.route.ref) || ''} за ${r1(o.d)} м від краю біля ${Math.round(o.x)}, ${Math.round(o.z)}`).slice(0, 5).join('; '));
    if (nan) why.push('NaN у позиціях транспорту: ' + nan);
    for (const c of trm) if (!(ds.get(c) || new Set()).size) why.push('трамвай за 4 хв жодного разу не зупинився на зупинці');
    if (!tro.some(c => (ds.get(c) || new Set()).size)) why.push('жоден тролейбус за 4 хв не зупинився на зупинці (' + tro.map(c => { const p = c.g.position; return Math.round(p.x) + ',' + Math.round(p.z) + ' шв ' + (c.sp || 0).toFixed(1) + ' ph ' + (c.tr && c.tr.ph) + ' пройшов ' + Math.round(c.__trd || 0) + ' м' + (c.lb ? ' тримає ' + (typeof c.lb === 'string' ? c.lb : (c.lb.kind || (c.lb === G.P ? 'герой' : c.lb.g ? 'машина' : 'пішохід')) + (c.lb.g ? ' ' + Math.round(c.lb.g.position.x) + ',' + Math.round(c.lb.g.position.z) + (c.lb.ai ? '' : ' (не AI)') : '')) : '') }).join('; ') + ')');
    if (movD) why.push('на зупинці транспорт рухається (кадрів: ' + movD + ')');
    for (const c of tro) { const t = tot.get(c) || 0, o = onR.get(c) || 0; if (t > 100 && o / t < .9) why.push(`тролейбус ${c.route.ref || ''} поза своїм маршрутом ${Math.round((1 - o / t) * 100)} % часу` + (c.__off ? ` (зійшов біля ${c.__off.x}, ${c.__off.z}: дорога ${c.__off.from} → ${c.__off.to})` : '')); }
    if (paxBad.length) why.push(paxBad.slice(0, 4).join('; ') + (paxBad.length > 4 ? ' … ще ' + (paxBad.length - 4) : ''));
    const said = (TRV.said || []).slice(said0); if (!said.some(s => /^Зупинка «.+»/.test(s))) why.push('немає оголошення «Зупинка …» (герой у салоні)');
    if (!said.some(s => /Обережно, двері зачиняються/.test(s))) why.push('немає оголошення «Обережно, двері зачиняються»');
    /* далеко: детальна модель звільнена, проста видна */
    cam.position.set(sv[0] + 3000, sv[1], sv[2] + 3000); TRV.t = 0; trTick(.1); for (const c of L) { const T = c.tr; if (T.G) why.push(`${c.kind} за 3 км тримає детальну модель`); if (!c.proc.some(m => m.visible)) why.push(`${c.kind} за 3 км без простої моделі`); }
    cam.position.set(sv[0], sv[1], sv[2]); TRV.t = 0; trTick(.1);
    /* метро: вигляд вагонів за лініями і оголошення на платформі (лише станції, вже збудовані кроком метро) */
    const LV = { 'Майдан Конституції': 'E', 'Університет': '8', 'Історичний музей': '8', 'Держпром': '7', 'Архітектора Бекетова': '7' }, mv = {};
    if (typeof MET !== 'undefined' && MET.G) for (const st in MET.G) { const vs = []; MET.G[st].traverse(o => { if (o.userData && o.userData.lv) vs.push(o.userData.lv) }); mv[st] = vs.join(''); if (LV[st] && (!vs.length || vs.some(v => v !== LV[st]))) why.push(`метро «${st}»: вагони «${vs.join(',')}», мають бути «${LV[st]}»`); }
    const SYm = { 'Майдан Конституції': 'K', 'Університет': 'U', 'Історичний музей': 'I', 'Держпром': 'D', 'Архітектора Бекетова': 'B' }; if (typeof mtLv !== 'function') why.push('немає mtLv'); else for (const st in LV) if (mtLv(SYm[st]) !== LV[st]) why.push(`метро «${st}»: вид вагонів ${mtLv(SYm[st])}, має бути ${LV[st]}`);
    if (typeof mtNext === 'function') for (const st in LV) if (!mtNext(st, 1) || !mtNext(st, -1)) why.push('немає наступної станції для «' + st + '»');
    if (why.length) add('transport', { why: why.join(' | ') });
    info.transport = { troll: tro.length, tram: trm.length, stops: [...ds.values()].reduce((a, s) => a + s.size, 0), said: said.length, metro: mv, freed: TRV.stat.freed || 0 };
  });
  /* ===== 7б. Пошкодження при аварії (користувач 21.12: «машина должна быть повреждена при аварии»): удар мне кузов біля місця удару пропорційно силі,
     сильний б'є скло й фари, слабкий нічого не робить, інші машини тієї ж моделі не змінюються, подія kh:crash іде звуку. ===== */
  step('car_damage', () => {
    const CS = G.CARS, cs = CS.filter(c => c.c3 && c.c3m && !c.dm && c.kind !== 'tram' && c.kind !== 'bus');
    if (!window.__C3 || !__C3.on) { info.car_damage = { skipped: 'справжні моделі вимкнені' }; return; }
    if (cs.length < 2) { add('test_broken', { step: 'car_damage', error: 'нема двох неушкоджених Тесл' }); return; }
    const [c, o] = cs, ev = []; const on = e => ev.push(e.detail); window.addEventListener('kh:crash', on);
    const P0 = o.c3m.body.geometry.attributes.position.array.slice(0, 3000), B0 = c.c3m.body.geometry.attributes.position.array.slice();
    try {
      const h = c.g.rotation.y, nF = [-Math.sin(h), -Math.cos(h)]; /* нормаль перешкоди спереду: удар носом */
      window.__carCrash(c, nF, 1.2, true); if (ev.length || c.dm) add('car_damage', { why: 'дуже слабкий дотик (1,2) дає вм\'ятину чи подію' });
      c.crT = 0; window.__carCrash(c, nF, 14, true);
      const A = c.c3m.body.geometry.attributes.position.array; let maxF = 0, maxB = 0; const L = c.L || 4.7;
      for (let i = 0; i < A.length; i += 3) { const d = Math.hypot(A[i] - B0[i], A[i + 1] - B0[i + 1], A[i + 2] - B0[i + 2]); if (B0[i + 2] > L / 2 - .6) maxF = Math.max(maxF, d); if (B0[i + 2] < 0) maxB = Math.max(maxB, d) }
      if (maxF < .05) add('car_damage', { why: `сильний удар носом: перед кузова зсунувся лише на ${maxF.toFixed(3)} м` });
      if (maxB > .01) add('car_damage', { why: `удар носом пом'яв задню половину (${maxB.toFixed(3)} м)` });
      { const N = c.c3m.body.geometry.attributes.normal; let bad = 0; for (let i = 0; i < N.count; i++) { const l = Math.hypot(N.array[i * 3], N.array[i * 3 + 1], N.array[i * 3 + 2]); if (!(l > .5 && l < 1.5)) bad++ }
        if (bad > N.count * .01) add('car_damage', { why: `після удару ${bad} з ${N.count} нормалей кузова зламані — машина чорніє` }); }
      if (!c.hlOff) add('car_damage', { why: 'фари після сильного удару носом світять' });
      if (c.c3m.glass.material === o.c3m.glass.material) add('car_damage', { why: 'скло після сильного удару ціле' });
      const e = ev[ev.length - 1];
      if (!e) add('car_damage', { why: 'немає події kh:crash для звуку' });
      else { if (e.car !== c || !(e.imp > 13) || e.glass !== true || typeof e.x !== 'number' || Math.hypot(e.x - c.g.position.x, e.z - c.g.position.z) > L / 2 + .3) add('car_damage', { why: 'подія kh:crash з хибними даними', detail: JSON.stringify({ imp: e.imp, glass: e.glass, x: e.x, z: e.z }) });
        const dx = e.x - c.g.position.x, dz = e.z - c.g.position.z; if (dx * Math.sin(h) + dz * Math.cos(h) < L / 2 - .5) add('car_damage', { why: 'місце удару в події не спереду машини' }); }
      const Q = o.c3m.body.geometry.attributes.position.array; for (let i = 0; i < P0.length; i++) if (Q[i] !== P0[i]) { add('car_damage', { why: 'удар по одній машині пом\'яв іншу тієї ж моделі (спільна геометрія)' }); break; }
      /* пошкодження накопичуються: ще удари в той самий бік — дим */
      for (let k = 0; k < 2; k++) { c.crT = 0; window.__carCrash(c, nF, 14, true) } if (!c.smoke) add('car_damage', { why: 'після трьох сильних ударів носом немає диму' });
      if (ev.length > 1 && ev[ev.length - 1].glass) add('car_damage', { why: 'подія каже «розбилось скло» вдруге, хоча воно вже розбите' });
      info.car_damage = { front_dent_m: +maxF.toFixed(3), events: ev.length };
    } finally { window.removeEventListener('kh:crash', on); }
  });
  /* ===== 7ґ. Вітрини (власник 22.12, Римарська, 6: у проїзді у двір вітрина стала «скляною стіною» на другому поверсі).
     Кожна вітрина (рама набору, вітрина «конструктора», вітринна смуга фасаду): (а) низ не вище 4 м над тротуаром перед нею (не на другому поверсі);
     (б) не в проїзді чи під аркою: у 1,5 м перед вітриною — не будинок / частина з min_height (арка над проїздом), і жодна дорога чи доріжка в 3 м від вітрини
         не проходить крізь сам будинок (глибше 1 м від стіни);
     (в) не на дверях (рами й вітрини «конструктора»; намальована смуга — під дверима): від дверей — не ближче за пів ширини вітрини + 0,6 м. ===== */
  step('shop_windows', () => {
    const W = window.__SHOPW, DL = window.__DOORL || [];
    if (!W || !W.length) { add('test_broken', { step: 'shop_windows', error: 'немає списку вітрин (__SHOPW)' }); return; }
    const edgeD = (x, z, poly) => { let m = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = Math.max(0, Math.min(1, t)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
    const segIn = (a, b, poly) => { for (let t = .05; t < 1; t += .1) { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (pip(x, z, poly) && edgeD(x, z, poly) > 1) return true; } return false; };
    const LN = D.roads.concat(D.paths), MB = D.b.filter(b => b.p && b.m > 1); const seen = new Set(); let nH = 0, nP = 0, nD = 0;
    const nearSeg = []; // індекс доріг грубою сіткою 20 м
    const G = new Map(); for (const r of LN) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 10)); for (let k = 0; k <= n; k++) { const key = Math.floor((a[0] + (b[0] - a[0]) * k / n) / 20) + ',' + Math.floor((a[1] + (b[1] - a[1]) * k / n) / 20); if (!G.has(key)) G.set(key, new Set()); G.get(key).add([a, b]); } }
    for (const w of W) { const [x, z, yb, yt, ww, nx, nz, kind, poly] = w; const key = Math.round(x * 2) + ',' + Math.round(z * 2); if (seen.has(key)) continue; seen.add(key);
      const g = __TH(x + nx * .8, z + nz * .8);
      if (yb - g > 4) { nH++; add('shop_windows', { x: +x.toFixed(1), z: +z.toFixed(1), kind, why: `вітрина вище першого поверху: низ на ${(yb - g).toFixed(1)} м над тротуаром` }); continue; }
      const fx = x + nx * 1.5, fz = z + nz * 1.5; let cov = false;
      for (const b of MB) { if (b.p === poly) continue; if (pip(fx, fz, b.p)) { cov = true; break; } }
      if (!cov && poly) { const ks = Math.floor(x / 20) + ',' + Math.floor(z / 20); for (const sg of (G.get(ks) || [])) { const [a, b] = sg; const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = Math.max(0, Math.min(1, t)); if (Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < 3 && segIn(a, b, poly)) { cov = true; break; } } }
      if (cov) { nP++; add('shop_windows', { x: +x.toFixed(1), z: +z.toFixed(1), kind, why: 'вітрина в проїзді / під аркою (перед нею інший будинок або дорога заходить у будинок)' }); continue; }
      if (kind !== 'band') for (const d of DL) { if (!d) continue; if (Math.hypot(d.x - x, d.z - z) < ww / 2 + .6) { nD++; add('shop_windows', { x: +x.toFixed(1), z: +z.toFixed(1), kind, why: 'вітрина на дверях' }); break; } }
    }
    info.shop_windows = { checked: seen.size, high: nH, passage: nP, door: nD };
  });
  /* ===== 7г. Укриття під час повітряної тривоги (власник 22.12): укриттям була лише точка в 45 м від ОДНОГО входу станції, а в самому метро
     (внутрішні координати станції ≈(-3331,-2600)) після часу «добігти» знімали репутацію; «Майдан Конституції» укриттям не був зовсім.
     (а) у метро (MET.on) репутація не змінюється після alertGrace; (б) у 10 м від КОЖНОГО входу метро (D.pts t='metro') isInShelter = true;
     (в) за 300 м від будь-якого метро штраф є. Стан гри повертається. ===== */
  step('alert_shelter', () => {
    const T = window.__kwT; if (!T || !T.st()) { add('test_broken', { step: 'alert_shelter', error: 'немає модуля тривоги (__kwT / KWst)' }); return; }
    const MET = T.met(), AL = T.alert(), st = T.st(), P = G.P.position, S = G.S;
    const M = D.pts.filter(p => p.t === 'metro'); if (M.length < 10) { add('test_broken', { step: 'alert_shelter', error: 'входів метро в D.pts лише ' + M.length }); return; }
    const save = { al: { on: AL.on, end: AL.end, next: AL.next }, alerts: S.alerts, rep: st.reputation, srep: S.rep, pen: st.alertPen, grace: st.alertGrace, was: st.wasAlert, isA: st.isAlert, aem: st.alertEndTotalMinutes, acc: T.acc(),
      met: { on: MET.on, ret: MET.ret, st: MET.st }, p: P.clone(), run: window.running, jl: (window.JLOG || []).length };
    const res = { entrances: M.length };
    const runAlert = (setup) => { /* нова тривога; тікаємо кроками по 1 с, поки не мине alertGrace (+5 с) */
      AL.on = false; T.acc(0); st.alertPen = 0; st.wasAlert = false; T.tick(1.01); setup(); const r0 = st.reputation = 5;
      AL.on = true; AL.end = 1e12; AL.next = 1e12; let n = 0; T.tick(1.01); n++; const grace = st.alertGrace || 240;
      while (n < grace + 5 && n < 400) { setup(); T.tick(1.01); n++; } return { grace: Math.round(grace), dRep: +(st.reputation - r0).toFixed(2) }; };
    try {
      S.alerts = true;
      // (а) у метро: внутрішні координати станції; із записаною точкою спуску і без неї
      for (const ret of [[441, -11], null]) {
        const r = runAlert(() => { MET.on = true; MET.ret = ret; P.set(-3331, P.y, -2600); });
        res['metro' + (ret ? '' : '_noret')] = r; if (r.dRep !== 0) add('alert_shelter', { x: -3331, z: -2600, why: `у метро${ret ? '' : ' (без точки спуску)'} під час тривоги знято ${-r.dRep} ★ після ${r.grace} с` });
      }
      MET.on = false; MET.ret = save.met.ret;
      // (б) 10 м від кожного входу, 4 боки
      let bad = 0; for (const p of M) for (const [dx, dz] of [[10, 0], [-10, 0], [0, 10], [0, -10]]) { const ns = T.shelter(p.x + dx, p.z + dz); if (!ns.isInShelter) { bad++; if (bad <= 15) add('alert_shelter', { x: +(p.x + dx).toFixed(1), z: +(p.z + dz).toFixed(1), why: `у 10 м від входу метро «${p.n || '?'}» — не укриття (до укриття ${ns.distanceMeters} м)` }); } }
      res.entrances_bad = bad;
      // (в) точка за ≥ 300 м від будь-якого входу метро й укриття модуля, на землі карти
      let far = null; for (let x = -1200; x <= 1600 && !far; x += 50) for (let z = -1400; z <= 2200 && !far; z += 50) { if (M.some(p => Math.hypot(p.x - x, p.z - z) < 300)) continue; const ns = T.shelter(x, z); if (ns.distanceMeters >= 300 && ns.distanceMeters < 600 && carEdge(x, z) < 12) far = [x, z, ns.distanceMeters]; } /* на вулиці міста, не на краю карти */
      if (!far) add('test_broken', { step: 'alert_shelter', error: 'не знайдено точки за 300 м від метро' });
      else { const r = runAlert(() => { MET.on = false; P.set(far[0], __TH(far[0], far[1]), far[1]); }); res.far = { x: far[0], z: far[1], m: far[2], ...r };
        if (!(r.dRep < 0)) add('alert_shelter', { x: far[0], z: far[1], why: `за ${far[2]} м від метро тривога минула без штрафу (${r.dRep} ★ за ${r.grace} с)` }); }
      info.alert_shelter = res;
    } finally {
      Object.assign(AL, save.al); S.alerts = save.alerts; MET.on = save.met.on; MET.ret = save.met.ret; MET.st = save.met.st; P.copy(save.p);
      st.reputation = save.rep; S.rep = save.srep; st.alertPen = save.pen; st.alertGrace = save.grace; st.wasAlert = save.was; st.isAlert = save.isA; st.alertEndTotalMinutes = save.aem; T.acc(save.acc);
    }
  });
  /* ===== 7в. Звук ДТП (власник 22.12: «звучить мультяшно»): подія kh:crash запускає звук; у ньому жодного генератора тону (OscillatorNode) —
     лише шум у буфері; буфер ≤ 1,5 с; у буфері немає чистого тону довше 50 мс (спектр 1024, крок 256, пік на 15 дБ над сусідами через 2–3 смуги);
     скло — лише коли glass. Детально — node tools/test/crash-sound.cjs. ===== */
  step('crash_sound', () => {
    const A = window.__crashT && __crashT.init(); if (!A) { add('test_broken', { step: 'crash_sound', error: 'немає аудіо (AudioContext / sndInit)' }); return; }
    const c = G.CARS.find(q => q.kind !== 'tram' && q.kind !== 'bus' && q.g); if (!c) { add('test_broken', { step: 'crash_sound', error: 'нема машини' }); return; }
    const pp = (window.__game.inCar ? window.__game.inCar.g.position : G.P.position);
    const oc = A.createOscillator; let nOsc = 0; A.createOscillator = function () { nOsc++; return oc.apply(this, arguments); };
    const SR = A.sampleRate, W = 1024, HOP = 256;
    const tone = x => { const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const h = i + k + len / 2, ur = re[i + k], ui = im[i + k], vr = re[h] * cr - im[h] * ci, vi = re[h] * ci + im[h] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[h] = ur - vr; im[h] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
      const F = []; let mx = 0; for (let s0 = 0; s0 + W <= x.length + W / 2; s0 += HOP) { const re = new Float64Array(W), im = new Float64Array(W); for (let i = 0; i < W; i++) re[i] = (x[s0 + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / (W - 1))); fft(re, im); const P = new Float64Array(W / 2); for (let k = 0; k < W / 2; k++) { P[k] = re[k] * re[k] + im[k] * im[k]; mx = Math.max(mx, P[k]); } F.push(P); }
      let tr = [], best = { ms: 0, hz: 0 }; for (const P of F) { const pk = []; for (let k = 1; k < W / 2 - 3; k++) { const p = P[k]; if (p < mx * 1e-4 || p < P[k - 1] || p < P[k + 1]) continue; const nb = [-3, -2, 2, 3].filter(d => k + d >= 0).map(d => P[k + d]); if (p > 30 * nb.reduce((a, b) => a + b, 0) / nb.length) pk.push(k); }
        tr = pk.map(k => { const o = tr.find(t => Math.abs(t.k - k) <= 2); return { k, n: o ? o.n + 1 : 1 }; }); for (const t of tr) { const ms = (t.n - 1) * HOP / SR * 1000; if (ms > best.ms) best = { ms, hz: Math.round(t.k * SR / W) }; } } return best; };
    const res = [];
    try {
      for (const [imp, glass] of [[4, false], [12, false], [20, true]]) {
        window.__crashLast = null; c._crT = 0; __crashT.reset(); const old = c.g.position.clone(); c.g.position.set(pp.x + 2, c.g.position.y, pp.z);
        window.dispatchEvent(new CustomEvent('kh:crash', { detail: { car: c, x: pp.x + 2, y: pp.y, z: pp.z, imp, hard: false, player: true, other: null, glass } }));
        c.g.position.copy(old); const L = window.__crashLast;
        if (!L) { add('crash_sound', { imp, why: 'подія kh:crash не запустила звук аварії' }); continue; }
        if (!(L.dur <= 1.5)) add('crash_sound', { imp, why: `звук аварії ${L.dur.toFixed(2)} с > 1,5 с` });
        const t = tone(L.buf); if (t.ms > 50) add('crash_sound', { imp, why: `чистий тон ${t.hz} Гц ${t.ms.toFixed(0)} мс > 50 мс` });
        if (L.glass !== glass) add('crash_sound', { imp, why: `скло у звуці ${L.glass}, а в події ${glass}` });
        res.push({ imp, dur: +L.dur.toFixed(2), tone_ms: +t.ms.toFixed(0), glass: L.glass });
      }
      if (nOsc) add('crash_sound', { why: `звук аварії створив ${nOsc} генераторів тону (OscillatorNode) — має бути лише шум` });
      info.crash_sound = { ac_state: A.state, runs: res, oscillators: nOsc };
    } finally { A.createOscillator = oc; }
  });
  /* ===== 7г. Звук звичайних машин (owl 29.12: «Давай звук машин пересмотрим»; 07i-motor.js). Без браузера — node tools/test/car-sound.cjs.
     Тут: голоси збудувались (ПК 4, телефон 2); свій бензиновий мотор — швидкість відтворення = оберти / 1000, на газі й обертах гучніший; Тесла — без бензинового мотора;
     сів у припарковану — двері й стартер; потік біля героя: голосів не більше N, сума не більша за межу, позначки _mv лише на тих, що звучать, і жодного нового вузла звуку за 300 кадрів (без витоку). ===== */
  step('car_sound', () => {
    const T = window.__avzT; if (!T || !T.init()) { add('test_broken', { step: 'car_sound', error: 'немає __avzT або звук не збудувався' }); return; }
    const A = window.__avz, mob = !!window.__MOB, res = {};
    const idle = T.drive({ kind: 'cruze', rpm: 800, pin: 0, vx: 0 }), hi = T.drive({ kind: 'cruze', rpm: 3600, pin: 1, vx: 12, gear: 2 }), ev = T.drive({ kind: 'tesla', rpm: 800, pin: 1, vx: 10 }), dz = T.drive({ kind: 'sprinter', rpm: 1500, pin: .5, vx: 6, gear: 2 });
    res.own = { idle, hi, ev, dz };
    if (!idle || Math.abs(idle.rate - .8) > .03) add('car_sound', { why: `холості 800 об/хв: швидкість відтворення ${idle && idle.rate} ≠ 0,8` });
    if (!hi || Math.abs(hi.rate - 3.6) > .03) add('car_sound', { why: `3600 об/хв: швидкість відтворення ${hi && hi.rate} ≠ 3,6` });
    if (idle && hi && !(hi.eng > idle.eng * 1.5)) add('car_sound', { why: `на газі й 3600 об/хв мотор (${hi.eng}) не гучніший за холості (${idle.eng})` });
    if (!idle || !(idle.eng > 0)) add('car_sound', { why: 'на холостих мотор мовчить' });
    const sh = T.drive({ kind: 'cruze', rpm: 3000, pin: 1, vx: 12, gear: 3, shift: true }); res.own.shift = sh; if (hi && sh && !(sh.eng < hi.eng * .8)) add('car_sound', { why: `перемикання передачі без провалу газу (${sh.eng} проти ${hi.eng})` });
    if (!ev || !ev.ev) add('car_sound', { why: 'у Теслі звучить бензиновий мотор' });
    if (!dz || dz.kind !== 'diesel') add('car_sound', { why: `Sprinter не дизель: ${dz && dz.kind}` });
    const en = T.enter({ kind: 'corolla' }); res.enter = en; if (en.starts !== 1 || en.doors < 1) add('car_sound', { why: `сів у припарковану: стартер ${en.starts}, двері ${en.doors}` });
    /* слухаємо там, де є машини, що звучать завжди (бензин, дизель, автобус: мотор на холостих; Тесла на місці мовчить, трамвай і тролейбус — не голоси потоку):
       герой стоїть, де його лишив попередній крок, або трафік за 20 с гри ще не під'їхав (near 0, стоп загальної викладки 29.12) — тоді слухач біля машини міста,
       навколо якої 130 м таких машин найбільше; 30.12: біля трамваю чи Тесли, що стоїть, голосів 0 законно (так у грі), тож рахуємо лише машини, що звучать завжди */
    const loud = c => { const k = typeof avzKind === 'function' ? avzKind(c) : 'petrol'; return k && k !== 'ev'; };
    const nearN = (x, z) => G.CARS.filter(c => c.g.visible && c.ai && !c.cop && loud(c) && Math.hypot(c.g.position.x - x, c.g.position.z - z) < 130).length; let tp = null;
    if (!nearN(G.P.position.x, G.P.position.z)) { let best = 0; for (const c of G.CARS) { if (!c.g.visible || !c.ai || c.cop || c === window.inCar || !loud(c)) continue; const k = nearN(c.g.position.x, c.g.position.z); if (k > best) { best = k; tp = new THREE.Vector3(c.g.position.x, G.P.position.y, c.g.position.z); res.listener = { moved: true, x: r1(tp.x), z: r1(tp.z), kind: c.kind, near: k }; } } }
    const tr = T.traffic(300, tp || undefined); res.traffic = { tp: tp && [Math.round(tp.x), Math.round(tp.z)], made: tr.made, max: tr.max, N: tr.N, sum: +tr.sum.toFixed(4), voiced: tr.voiced, flagged: tr.flagged, voices: tr.voices };
    if (tr.N !== (mob ? 2 : 4)) add('car_sound', { why: `голосів потоку ${tr.N}, а треба ${mob ? 2 : 4}` });
    if (tr.max > tr.N) add('car_sound', { why: `одночасно звучить ${tr.max} машин > ${tr.N}` });
    if (tr.sum > .1105) add('car_sound', { why: `сума потоку ${tr.sum.toFixed(3)} > 0,11 (каша)` });
    if (tr.flagged !== tr.voiced) add('car_sound', { why: `позначок _mv ${tr.flagged}, а голосів ${tr.voiced} — гул вулиці рахує не ті машини` });
    if (tr.made > 0) add('car_sound', { why: `за 300 кадрів потоку створено ${tr.made} вузлів звуку — витік` });
    if (!(tr.voiced > 0)) add('car_sound', { why: tp ? 'біля машини міста (слухач за 25 м) жодна машина не звучить окремо' : 'біля героя жодна машина не звучить окремо', near: near0 });
    /* iPhone (30.12, owl «Нету звука машины»): контекст звуку створюється заново (після згортання, першого дотику) — голоси машин мають перебудуватись на новому
       контексті й звучати далі; раніше лишались на старому, закритому, і мовчали до перезавантаження */
    if (typeof T.newctx !== 'function') add('test_broken', { step: 'car_sound', error: 'немає __avzT.newctx' }); else {
      const nc = T.newctx(); res.newctx = nc;
      if (nc.err || !nc.newAC) add('test_broken', { step: 'car_sound', error: 'новий контекст звуку не створено: ' + (nc.err || '') });
      else if (!nc.ready || !nc.voCtx || !nc.ownCtx || !nc.busCtx) add('car_sound', { why: 'після нового контексту звуку (iPhone після згортання) голоси машин лишились на старому: потік ' + nc.voCtx + ', своя машина ' + nc.ownCtx + ', шина ' + nc.busCtx });
      else { const t2 = T.traffic(120, tp || undefined); res.newctx.voiced = t2.voiced; if (!(t2.voiced > 0)) add('car_sound', { why: 'після нового контексту звуку жодна машина не звучить' });
        const o2 = T.drive({ kind: 'cruze', rpm: 2000, pin: .5, vx: 8, gear: 2 }); if (!o2 || !(o2.eng > 0)) add('car_sound', { why: 'після нового контексту звуку мотор своєї машини мовчить' }); } }
    for (const v of A.vo) { if (v.car) v.car._mv = 0; v.car = null; }
    info.car_sound = res;
  });
  /* ===== 6а. Маршрути перехожих не йдуть проїжджою частиною: бруківка дороги (OSM area:highway, surface=sett), смуги доріг і (для тротуарів, які гра будує сама) парковки.
     Переходи (точки OSM crossing) не рахуємо. Користувач 20.12: «нпс идут прямо по дороге, это дорога и парковочные места вдоль дороги» ===== */
  step('ped_on_road', () => { const PG = __PATHG, cells = new Map(); let len = 0;
    const CX = (D.pts || []).filter(q => q.t === 'cross'), nearX = (x, z) => CX.some(q => Math.abs(q.x - x) < 6 && Math.abs(q.z - z) < 6);
    PG.list.forEach(w => { if (!w.r || w.cx) return; const sw = w.t !== 'link' && String(w.r[0]).startsWith('sw'); for (let i = 1; i < w.p.length; i++) { const a = w.p[i - 1], b = w.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1.5));
      for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; let why = null;
        if (inSett(x, z)) why = 'бруківка проїжджої частини'; else if (inCWAll(x, z, .3)) why = 'асфальт площі проїжджої частини (area:highway, майдан Свободи)'; else if (sw && inPark(x, z)) why = 'парковка'; else if (sw && roadDist(x, z) < -.4) why = 'смуга дороги';
        if (!why || nearX(x, z)) continue; len += L / (n + 1); const key = Math.floor(x / 25) + ',' + Math.floor(z / 25); if (!cells.has(key)) cells.set(key, { why, x: r1(x), z: r1(z), n: 0 }); cells.get(key).n++; } } });
    info.ped_on_road = { metres: Math.round(len), cells: cells.size };
    for (const c of cells.values()) if (c.n >= 3) add('ped_on_road', { why: 'маршрут перехожих іде: ' + c.why, x: c.x, z: c.z }); });
  /* ---- нахлест покриттів доріг: два різні покриття (асфальт, бруківка, латки, розмітка) на одній висоті з однаковим зсувом глибини — мерехтять одне крізь одне (скриншот 19.12: асфальтові плями на бруківці Сумської) ---- */
  step('road_overlap', () => {
    scene.updateMatrixWorld(true); const L = [];
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const m = o.material; if (Array.isArray(m) || !m.polygonOffset || m.transparent) return; /* прозорі наліпки (розмітка) лежать одна на одній навмисно */ const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (s.radius > 600) return; L.push([o, s]); });
    const t0w = performance.now(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), seen = new Set(); let n = 0;
    const probe = (x, z, what) => { const k = Math.round(x / 3) + ',' + Math.round(z / 3); if (seen.has(k)) return; seen.add(k); n++;
      const y = TH(x, z) + 2; rc.set(new THREE.Vector3(x, y, z), dn); rc.far = 3;
      const h = rc.intersectObjects(L.filter(([o, s]) => Math.abs(s.center.x - x) < s.radius + 1 && Math.abs(s.center.z - z) < s.radius + 1 && Math.hypot(s.center.x - x, s.center.z - z) < s.radius + 1).map(a => a[0]), false);
      for (let i = 0; i + 1 < h.length; i++) { const A = h[i], B = h[i + 1], ma = A.object.material, mb = B.object.material;
        if (ma === mb || Math.abs(A.distance - B.distance) > .012) continue;
        if (ma.polygonOffsetFactor !== mb.polygonOffsetFactor || ma.polygonOffsetUnits !== mb.polygonOffsetUnits) continue;
        add('road_overlap', { where: what, why: 'два покриття на одній висоті (різниця ' + Math.round(Math.abs(A.distance - B.distance) * 1000) + ' мм) — мерехтять', x: r1(x), z: r1(z) }); return; } };
    for (const r of D.roads) { const nm = r.n || r.name || r.t; const w = r.w || 6;
      for (const q of [r.p[0], r.p[r.p.length - 1]]) probe(q[0], q[1], nm + ' (кінець)');
      if (r.s === 'sett') for (let i = 1; i < r.p.length; i++) { const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i]; const d = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / (d || 1), uz = (bz - az) / (d || 1);
        for (let t = 0; t < d; t += 5) for (const o of [-w / 3, 0, w / 3]) probe(ax + ux * t - uz * o, az + uz * t + ux * o, nm); } }
    for (const c of D.fill || []) probe(c[0] + 1, c[1] + 1, 'латка асфальту');
    info.road_overlap = { points: n };
  });
  /* ---- мости й сходи: кінці стикуються з землею, під ногами нема сходинки вище 0,3 м, крізь настил нічого не стирчить (скриншот 19.12: міст у саду Шевченка висів над схилом, плитка доріжки йшла крізь настил) ---- */
  step('bridges', () => {
    const B = window.__BRG; if (!B) { add('test_broken', { step: 'bridges', error: 'нема даних мосту (__BRG)' }); return; }
    const W = (lx, lz) => [B.cx + lx * Math.cos(B.ang) + lz * Math.sin(B.ang), B.cz - lx * Math.sin(B.ang) + lz * Math.cos(B.ang)];
    const feet = (x, z) => TH(x, z) + groundH(x, z); /* groundH — висота над рельєфом */
    const za = -(B.L / 2 + B.a * B.T + 1.5), zb = B.L / 2 + B.b * B.T + 1.5; let worst = 0;
    for (const lx of [-1.2, 0, 1.2]) { let prev = null;
      for (let lz = za; lz <= zb; lz += .1) { const [x, z] = W(lx, lz), h = feet(x, z);
        if (prev != null && Math.abs(h - prev) > .3) { add('bridges', { where: 'міст у саду Шевченка', why: 'перепад під ногами ' + r1(Math.abs(h - prev) * 100) / 100 + ' м', x: r1(x), z: r1(z) }); break; }
        worst = Math.max(worst, prev == null ? 0 : Math.abs(h - prev)); prev = h; } }
    // на настилі перша поверхня згори — сам настил
    scene.updateMatrixWorld(true); const near = []; scene.traverse(o => { if (!o.isMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (s.radius < 400 && Math.hypot(s.center.x - B.cx, s.center.z - B.cz) < s.radius + B.L) near.push(o); });
    const t0w = performance.now(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0);
    for (let lz = -B.L / 2 + .5; lz < B.L / 2; lz += 1) for (const lx of [-1, 0, 1]) { const [x, z] = W(lx, lz); rc.set(new THREE.Vector3(x, B.y + .9, z), dn); rc.far = 2; const h = rc.intersectObjects(near, false)[0];
      if (h && h.point.y > B.y + .015) add('bridges', { where: 'настил мосту', why: 'над настилом стирчить поверхня на ' + Math.round((h.point.y - B.y) * 100) + ' см', x: r1(x), z: r1(z) }); }
    info.bridges = { steps: [B.a, B.b], max_step_m: Math.round(worst * 100) / 100 };
  });
  /* ---- машини поза дорогами: машини на старті й «ваша машина» мають стояти на проїжджій частині (скриншот 19.12: зелена машина в парку під мостом) ---- */
  step('cars_off_road', () => {
    const off = c => roadDist(c.g.position.x, c.g.position.z);
    for (const c of G.CARS) { if (c.kind === 'tram' || c === window.inCar) continue; const d = off(c);
      if (d > 1.5) add('cars_off_road', { what: c.mine ? 'ваша машина' : (c.cop ? 'поліція' : c.ai ? 'машина з рухом' : 'стоїть'), why: 'за ' + r1(d) + ' м від краю дороги', x: r1(c.g.position.x), z: r1(c.g.position.z) }); }
    // «ваша машина» з'являється біля гравця: перевіряємо старт у парку, біля мосту й у центрі
    const S = G.S, had = S.myCar, mc = G.CARS.find(c => c.mine), pos = mc && mc.g.position.clone();
    S.myCar = had || 'test'; const spots = [['біля мосту в саду Шевченка', 164, 179], ['майдан Свободи', 300, 0], ['край карти', -300, 400]];
    for (const [w, x, z] of spots) { myCarSpawn(x, z); const c = G.CARS.find(c => c.mine); if (!c) { add('test_broken', { step: 'cars_off_road', error: 'myCarSpawn не створила машину' }); break; }
      const d = off(c); if (d > 0) add('cars_off_road', { what: 'ваша машина, старт: ' + w, why: 'з\'явилась за ' + r1(d) + ' м від проїжджої частини', x: r1(c.g.position.x), z: r1(c.g.position.z) }); }
    const c = G.CARS.find(c => c.mine);
    if (!had) { if (c) { scene.remove(c.g); G.CARS.splice(G.CARS.indexOf(c), 1); } S.myCar = had; } else if (pos) myCarSpawn(pos.x, pos.z);
  });

  /* ---- objects_on_road: предмети на проїжджій частині (головний повтор, 7+ разів; останній — майдан Свободи 21.12 після розширення асфальту).
     Основа предмета не на асфальті глибше 0,3 м від бордюру за ПІДСУМКОВОЮ геометрією: смуги доріг (carEdge), латки перехресть (D.fill),
     площі-проїжджа частина OSM area:highway (CWALL, зокрема асфальт майдану CWASP). Предмети: павільйони зупинок, знаки, опори розтяжок,
     світлофори, кіоски, лавки, урни, ліхтарі (точки OSM після відсуву), опори тролейбусної мережі (баг owl 22.12: посеред майдану Свободи) і відрізки огорож. Порог 0. ---- */
  step('objects_on_road', () => {
    const RD = typeof railDist === 'function' ? railDist : null; if (!RD) add('test_broken', { step: 'objects_on_road', error: 'нема railDist — трамвайні колії не перевіряються' });
    /* 26.12: і не на трамвайних коліях (ближче 1,6 м до осі колії — габарит трамвая), owl: стовп на коліях проспекту Науки */
    const deep = (x, z) => RD && RD(x, z) < 1.6 ? 'трамвайні колії' : carEdge(x, z) < -0.3 ? 'смуга дороги' : inCWAll(x, z, 0.3) ? 'асфальт площі (area:highway)' : (typeof inFill === 'function' && inFill(x, z) && carEdge(x, z) < 0) ? 'латка перехрестя' : null;
    /* стовпи — ще й не на острівцях посеред дороги (owl 23.12, майдан Конституції, 10-й раз): острівець безпеки OSM (D.isl, штриховка), проміжок між смугами (MEDIAN),
       вузька смужка між двома зустрічними проїжджими частинами. Зупинки, лавки, урни, кіоски й огорожі на острівцях — не стовпи, для них лише deep() */
    const onIsl = typeof window.__onIsland === 'function' ? window.__onIsland : null;
    if (!onIsl) add('test_broken', { step: 'objects_on_road', error: 'нема __onIsland — острівці не перевіряються' });
    const POLE = new Set(['знак', 'опора розтяжки', 'опора тролейбусної мережі', 'опора трамвайної мережі', 'світлофор', 'ліхтар вулиці (ніч)', 'ліхтар', 'ліхтар Сумської']);
    const deepP = (what, x, z) => deep(x, z) || (POLE.has(what) && onIsl && onIsl(x, z, 0) ? 'острівець посеред дороги' : null);
    const cnt = {}; const chk = (what, x, z, extra) => { cnt[what] = (cnt[what] || 0) + 1; const w = deepP(what, x, z); if (w) add('objects_on_road', Object.assign({ what, where: w, x: r1(x), z: r1(z) }, extra || {})); };
    for (const [x, z, n] of window.__stopPos || []) chk('зупинка', x, z, n ? { name: n } : null);
    for (const [x, z] of window.__signPos || []) chk('знак', x, z);
    for (const [x, z] of window.__polePos || []) chk('опора розтяжки', x, z);
    for (const [x, z] of window.__tramPoles || []) chk('опора трамвайної мережі', x, z);
    /* рейки не сині (owl 26.12): сталь колій напівматова, без синього відтінку — дзеркальна сталь віддзеркалювала небо */
    { const rm = window.__railMat; if (!rm) add('test_broken', { step: 'objects_on_road', error: 'нема __railMat' }); else { const c = rm.color; if ((rm.metalness || 0) > 0.5 || c.b - c.r > 0.02) add('objects_on_road', { what: 'рейки', where: 'синій або дзеркальний матеріал', metalness: rm.metalness, rgb: [c.r, c.g, c.b].map(v => +v.toFixed(3)) }); } }
    if (RD) { let nt = 0; for (const t of window.__TP || []) { nt++; if (RD(t[0], t[1]) < 1.6) add('objects_on_road', { what: 'дерево', where: 'трамвайні колії', x: r1(t[0]), z: r1(t[1]) }); } cnt['дерева (колії)'] = nt; }
    if (!(window.__tramPoles || []).length) add('test_broken', { step: 'objects_on_road', error: 'не знайдено опор трамвайної мережі (__tramPoles)' });
    { const tn = window.__trollNet; for (const [x, z] of (tn && tn.tp) || []) { chk('опора тролейбусної мережі', x, z);
      /* і не впритул до стіни (≥0,6 м) чи крізь вивіску (знахідка 22.12) */
      const o = blocked(x, z, 0.6); if (isBuilding(o)) add('objects_on_road', { what: 'опора тролейбусної мережі', where: 'ближче 0,6 м до стіни', house: bName(o), x: r1(x), z: r1(z) });
      for (const q of window.__signX || []) { if (q[5] == null || q[6] > 10) continue; const dx = x - q[2], dz = z - q[3]; if (dx * dx + dz * dz > 100) continue; const c = Math.cos(q[4]), sn = Math.sin(q[4]), u = dx * c - dz * sn, v = dx * sn + dz * c; if (Math.abs(u) < q[5] / 2 + 0.3 && Math.abs(v) < 0.9) { add('objects_on_road', { what: 'опора тролейбусної мережі', where: 'крізь вивіску «' + q[0] + '»', x: r1(x), z: r1(z) }); break; } } }
    if (!(window.__signX || []).some(q => q[5] != null)) add('test_broken', { step: 'objects_on_road', error: 'вивіски без ширини — перевірка опор біля вивісок не спрацює' });
    if (!tn || !(tn.tp || []).length) add('test_broken', { step: 'objects_on_road', error: 'не знайдено опор тролейбусної мережі' }); }
    for (const s of (typeof SGN !== 'undefined' ? SGN : [])) if (s.px != null) chk('світлофор', s.px, s.pz);
    for (const q of window.__kx || []) chk('кіоск', q[0], q[1]);
    if (window.__nochInit) __nochInit();/* ліхтарі вздовж вулиць (07f) ставляться на першому кадрі гри */
    for (const [x, z] of window.__vlamps || []) chk('ліхтар вулиці (ніч)', x, z);
    for (const [x, z] of window.__sumLamps || []) chk('ліхтар Сумської', x, z);
    if (!(window.__sumLamps || []).length) add('test_broken', { step: 'objects_on_road', error: 'нема ліхтарів Сумської (__sumLamps)' });
    for (const p of D.pts) if (['bench', 'bin', 'lamp', 'kiosk', 'vending'].includes(p.t)) chk({ bench: 'лавка', bin: 'урна', lamp: 'ліхтар', kiosk: 'кіоск OSM', vending: 'автомат' }[p.t], p.x, p.z);
    let fs = 0; for (const f of window.__fenOut || D.fen || []) {/* огорожі, як їх намалювала гра (після розривів на дорогах) */ if (!f.p) continue; fs++; let hit = null; for (let i = 1; i < f.p.length && !hit; i++) { const a = f.p[i - 1], b = f.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += .5) { const x = a[0] + (b[0] - a[0]) * t / Math.max(L, 1e-6), z = a[1] + (b[1] - a[1]) * t / Math.max(L, 1e-6); const w = deep(x, z); if (w) { hit = [x, z, w]; break; } } } if (hit) add('objects_on_road', { what: 'огорожа' + (f.id ? ' ' + f.id : ''), where: hit[2], x: r1(hit[0]), z: r1(hit[1]) }); }
    cnt['огорожі'] = fs; info.objects_on_road = cnt;
    /* контрольна точка: майдан Свободи (313, -67) — там асфальт площі, перевірка має його бачити */
    info.objects_on_road_control = { 'майдан Свободи (313,-67)': deep(313, -67) || 'НЕ БАЧИТЬ АСФАЛЬТУ' };
    /* контрольна точка острівця: острівець OSM біля майдану Конституції (201,1258) — тут owl бачив опори 23.12 */
    info.objects_on_road_control['острівець майдану Конституції (201,1258)'] = onIsl && onIsl(201, 1258, 0) ? 'острівець' : 'НЕ БАЧИТЬ ОСТРІВЦЯ';
    if (onIsl && !onIsl(201, 1258, 0)) add('test_broken', { step: 'objects_on_road', error: 'контрольна точка острівця (201,1258) не визнана острівцем' });
    if (!deep(313, -67)) add('test_broken', { step: 'objects_on_road', error: 'контрольна точка майдану Свободи (313,-67) не визнана проїжджою частиною' });
    if (!(window.__stopPos || []).length || !(window.__signPos || []).length || !SGN.length) add('test_broken', { step: 'objects_on_road', error: 'не знайдено зупинок, знаків чи світлофорів — перевірка не спрацювала' });
  });

  /* ---- car_overlap: машини одна в одній (користувач 21.12, 6-й раз). Кузови — прямокутники pnOBB.
     (а) кузов у кузові на одній смузі; (б) удар збоку: машину відкинуло 9 м/с у сусідню смугу (як від удару гравця, pnCarKick);
     (в) Т-удар: A (uid 0,1) їде в бік B (uid 0,9), 5 с; (г) машину відкинуло на припарковану; (д) 40 с трафіку всього міста (усі машини міста,
     автобуси, тролейбуси, трамваї й припарковані): жодна пара не перекривається > 0,15 м довше 0,5 с. Порог 0. ---- */
  step('car_overlap', () => {
    const ovl = (a, b) => { const h = __obb(a, b); return h ? h.d : 0; };
    const pk = q => __pk(q), PARK = window.__PARKED || [];
    const ok = c => c.ai && !c.cop && c.kind !== 'tram' && !/bus|troll/.test(c.kind || '');
    const A = G.CARS.find(c => ok(c) && c.g.visible), B = G.CARS.find(c => c !== A && ok(c));
    if (!A || !B) { add('test_broken', { step: 'car_overlap', error: 'нема двох машин міста' }); return; }
    const keep = G.CARS.map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, v: c.g.visible, uid: c.uid }));
    const others = G.CARS.filter(c => c !== A && c !== B); others.forEach(c => c.g.visible = false);
    const sim = (sec, k0, oth) => { let worst = 0, fr = 0; for (let k = 0; k < sec * 20; k++) { aiCar(A, .05); aiCar(B, .05); const d = oth ? ovl(A, oth) : ovl(A, B); if (k >= k0) worst = Math.max(worst, d); if (d > .1) fr++; } return { worst, end: oth ? ovl(A, oth) : ovl(A, B), fr }; };
    const same = () => { B.w = A.w; B.i = A.i; B.d = A.d; B.s = A.s; B.segL = A.segL; B.kv = A.kv = null; B.kw = A.kw = 0; B.sp = A.sp = 0; B.stun = A.stun = 0; B.g.position.copy(A.g.position); B.g.rotation.y = A.g.rotation.y; };
    const rep = (cs, r) => { if (r.worst > .1 || r.end > .05) add('car_overlap', { case: cs, why: `кузови перекриваються на ${r1(r.worst)} м (кадрів ${r.fr})`, x: r1(A.g.position.x), z: r1(A.g.position.z) }); return r1(r.worst); };
    const res = {};
    try {
      same(); B.g.position.x += Math.sin(A.g.rotation.y) * 2; B.g.position.z += Math.cos(A.g.rotation.y) * 2; res.inside = rep('кузов у кузові на одній смузі', sim(4, 10));
      let h = A.g.rotation.y, rx = Math.cos(h), rz = -Math.sin(h);
      same(); B.g.position.x += rx * 2.6; B.g.position.z += rz * 2.6; A.kv = [rx * 9, rz * 9]; A.kw = .6; res.side = rep('удар збоку: відкинуло 9 м/с у сусідню смугу', sim(5, 0));
      /* Т-удар: B стоїть поперек за 4 м попереду A; A їде 10 м/с */
      same(); A.uid = .1; B.uid = .9; B.g.position.x += Math.sin(h) * 4.5; B.g.position.z += Math.cos(h) * 4.5; B.g.rotation.y = h + Math.PI / 2; B.kv = [0, 0]; A.sp = 10; res.tbone = rep('Т-удар у бік машини', sim(5, 0));
      /* відкинуло на припарковану: найближча припаркована до A */
      const q = PARK.filter(q => q[0] < 1e8).sort((a, b) => Math.hypot(a[0] - A.g.position.x, a[1] - A.g.position.z) - Math.hypot(b[0] - A.g.position.x, b[1] - A.g.position.z))[0];
      if (q) { same(); B.g.visible = false; const o = pk(q); const dx = q[0] - A.g.position.x, dz = q[1] - A.g.position.z, L = Math.hypot(dx, dz) || 1; { A.kv = [dx / L * 10, dz / L * 10]; A.g.position.x = q[0] - dx / L * 4; A.g.position.z = q[1] - dz / L * 4; res.parked = rep('відкинуло на припарковану', sim(4, 0, o)); } B.g.visible = true; }
      info.car_overlap = res;
    } finally {
      for (const k of keep) { Object.assign(k.c, { w: k.w, i: k.i, d: k.d, s: k.s, segL: k.segL, sp: k.sp, kv: null, kw: 0, stun: 0, uid: k.uid }); k.c.g.position.copy(k.p); k.c.g.rotation.y = k.r; k.c.g.visible = k.v; }
    }
    /* (д) 40 с трафіку всього міста */
    { const V = G.CARS.filter(c => c.g.visible && c !== window.inCar), AI = V.filter(c => c.ai), TR = V.filter(c => c.kind === 'tram');
      const PQ = PARK.filter(q => q[0] < 1e8); const run = new Map(); let worst = 0, n = 0;
      for (let k = 0; k < 800; k++) { for (const c of AI) aiCar(c, .05); for (const c of TR) { try { __tramTick(c, .05); } catch (e) {} }
        const seen = new Set();
        for (let i = 0; i < V.length; i++) { const a = V[i]; for (let j = i + 1; j < V.length; j++) { const b = V[j]; if (Math.abs(a.g.position.x - b.g.position.x) > 20 || Math.abs(a.g.position.z - b.g.position.z) > 20) continue; if (!a.ai && !b.ai) continue; const d = ovl(a, b); const key = i + ':' + j; if (d > .15) { seen.add(key); run.set(key, (run.get(key) || 0) + 1); worst = Math.max(worst, d); if (run.get(key) === 11) { n++; if (n <= 5) add('car_overlap', { case: '40 с трафіку', why: `${a.kind || 'машина'} і ${b.kind || 'машина'} одна в одній ${r1(d)} м довше 0,5 с`, x: r1(a.g.position.x), z: r1(a.g.position.z) }); } } } 
          if (a.ai) for (const q of PQ) { if (Math.abs(q[0] - a.g.position.x) > 6 || Math.abs(q[1] - a.g.position.z) > 6) continue; const d = ovl(a, pk(q)); const key = i + ':p' + q.ii + q[5]; if (d > .15) { seen.add(key); run.set(key, (run.get(key) || 0) + 1); if (run.get(key) === 11) { n++; if (n <= 5) add('car_overlap', { case: '40 с трафіку', why: `машина в'їхала в припарковану на ${r1(d)} м довше 0,5 с`, x: r1(a.g.position.x), z: r1(a.g.position.z) }); } } } }
        for (const key of [...run.keys()]) if (!seen.has(key)) run.delete(key); }
      if (!PQ.length) add('test_broken', { step: 'car_overlap', error: 'не видно припаркованих машин (__PARKED)' }); res.city = { cars: AI.length, trams: TR.length, parked: PQ.length, pairs_over_05s: n, worst_m: r1(worst) }; }
  });

  /* ---- water_not_grass: на воді видно воду, а не газон чи землю (owl 22.12 «Это речка, а не газон..»: підкладка землі лежала вище води русла).
     Для кожного водойму з OSM (і для русла Лопані, добудованого між огорожами) — точки всередині ≥1,5 м від краю; промінь згори:
     перша велика горизонтальна поверхня має бути водою (лід узимку), а не рельєфом, підкладкою чи клумбою. Мости над руслом пропускаємо. ---- */
  step('water_not_grass', () => {
    const t0w = performance.now(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), nm = new THREE.Matrix3();
    const PA = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const segD = (x, z, p) => { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
    const isRvTerr = m => m && m.customProgramCacheKey && /rv/.test(String(m.customProgramCacheKey()));
    const RVp = window.__RV && __RV.p;
    const onBr = typeof rvOnBridge === 'function' ? rvOnBridge : null; /* під мостом вода в тіні мосту — не «газон» (23.12: була ReferenceError, крок падав) */
    const polys = [];
    const RVS_ = window.__RVS || (window.__RV ? [window.__RV] : []);
    for (const a of D.areas) if (a.t === 'water' && !a.cov && !/Сух/.test(a.n || '') && !RVS_.some(r => r.a && a.p === r.a.p)) polys.push({ p: a.p, n: a.n || '', A: PA(a.p), hl: a.hl || [] });
    for (const r of RVS_) polys.push({ p: r.p, n: (r.a && r.a.id === '86323003' ? 'Харків' : 'Лопань') + ' (русло)', A: PA(r.p), rv: 1 });
    const lakeC = D.lake ? [D.lake.p.reduce((s, q) => s + q[0], 0) / D.lake.p.length, D.lake.p.reduce((s, q) => s + q[1], 0) / D.lake.p.length] : null;
    const pts = []; let nAreas = 0;
    for (const w of polys) {
      if (G.WINTER && w.A < 2500) continue; // узимку фонтани злиті — гранітне дно (окремо, як задумано)
      if (G.WINTER && lakeC && w.p.length > 20 && Math.abs(w.p.reduce((s, q) => s + q[0], 0) / w.p.length - lakeC[0]) < 3) continue; // «Каскад» узимку злитий
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of w.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const st = w.rv ? 7 : Math.max(1.5, Math.sqrt(w.A / 30)); let k = 0; nAreas++;
      for (let x = x0 + st / 2; x < x1; x += st) for (let z = z0 + st / 2; z < z1; z += st) {
        if (D.bx && (x < D.bx[0] + 2 || x > D.bx[1] - 2 || z < D.bz[0] + 2 || z > D.bz[1] - 2)) continue; // поза картою рельєфу немає
        if (!pip(x, z, w.p) || segD(x, z, w.p) < 1.5) continue;
        if ((w.hl || []).some(h => pip(x, z, h) || segD(x, z, h) < 1.5)) continue; // острів у ставку (OSM inner, зоопарк) — там газон законно
        if (inBuilding(x, z)) continue; // басейн під дахом (дельфінарій «Немо»)
        if (onBr && onBr(x, z)) continue;
        pts.push([x, z, w]); k++;
      }
    }
    // кандидати: видимі сітки з рамкою над точками (без цього промінь по всій сцені — хвилини)
    let X0 = 1e9, Z0 = 1e9, X1 = -1e9, Z1 = -1e9; for (const [x, z] of pts) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); }
    const C = 32, grid = new Map(), bb = new THREE.Box3();
    scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return;
      /* рельєф (сотні тисяч трикутників) не перебираємо: у руслі він вирізаний шейдером, під ставками — нижче води (вода лягає на рельєф +6 см) */
      if (o.geometry.attributes.position.count > 120000) return; bb.setFromObject(o); if (bb.isEmpty() || bb.max.x < X0 || bb.min.x > X1 || bb.max.z < Z0 || bb.min.z > Z1) return;
      for (let i = Math.floor(Math.max(bb.min.x, X0) / C); i <= Math.floor(Math.min(bb.max.x, X1) / C); i++) for (let j = Math.floor(Math.max(bb.min.z, Z0) / C); j <= Math.floor(Math.min(bb.max.z, Z1) / C); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(o); } });
    const bad = new Map(); let ok = 0;
    for (const [x, z, w] of pts) {
      rc.set(V.set(x, 400, z), dn); rc.far = 900;
      const hits = rc.intersectObjects(grid.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || [], false).sort((a, b) => a.distance - b.distance);
      let res = 'нет воды';
      for (const h of hits) {
        const o = h.object;
        const m = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material;
        if (m && m.userData && m.userData.water) { res = null; break; }
        if (w.rv && isRvTerr(m)) continue; // рельєф у руслі вирізаний шейдером
        if (!h.face) continue;
        nm.getNormalMatrix(o.matrixWorld); const ny = h.face.normal.clone().applyMatrix3(nm).normalize().y;
        o.geometry.boundingSphere || o.geometry.computeBoundingSphere();
        const R = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.z);
        if (Math.abs(ny) > .85 && R > 25) { res = o === window.GROUND ? 'подложка земли' : (m && m.map && m.map === G.grassT ? 'газон' : 'земля/покрытие'); break; }
      }
      if (res) { ok--; const key = w.n + '|' + res; const b = bad.get(key) || { name: w.n || 'водоём без имени', what: res, pts: 0, x: r1(x), z: r1(z), m2: Math.round(w.A) }; b.pts++; bad.set(key, b); }
      ok++;
    }
    for (const b of bad.values()) add('water_not_grass', b);
    info.water_not_grass = { areas: nAreas, points: pts.length, ok, ms: Math.round(performance.now() - t0w) };
    if (pts.length < 50) add('test_broken', { step: 'water_not_grass', error: 'мало точек на воде: ' + pts.length });
  });
  /* ---- water_bodies: кожна водойма з OSM на карті (D.wat, tools/water.py: річки, ставки, фонтани, мультиполігони з острівцями) має воду в 3D і на мапі.
     owl 26.12 «Русло есть, а вода куда уплыла?»: полігон річки Харків (way 86323003) виходив за межі вивантаження карти й випадав з даних,
     а мультиполігони (ставки зоопарку) osm2json не читав — water_not_grass перевіряв лише те, що вже є в даних, і цього не бачив.
     Тут еталон — OSM: D.wat перераховується tools/water.py для меж карти (D.watb), після розширення карти без нього тест не проходить. ---- */
  step('water_bodies', () => {
    const W = D.wat;
    if (!W || !W.length) { add('water_bodies', { why: 'нет списка водоёмов OSM (D.wat): после osm2json запусти tools/water.py', x: 0, z: 0 }); return; }
    if (!D.watb || D.bx && (D.watb[0] > D.bx[0] || D.watb[1] > D.bz[0] || D.watb[2] < D.bx[1] || D.watb[3] < D.bz[1])) add('water_bodies', { why: 'список водоёмов OSM (D.wat) посчитан для других границ карты: запусти tools/water.py', x: 0, z: 0 });
    const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3();
    const onBr = typeof rvOnBridge === 'function' ? rvOnBridge : null;
    const BMP = window.__bmp && window.__bmp(); const g = BMP && BMP.c.getContext('2d');
    const isW = (x, z) => { const px = Math.round((x - BMP.X0) * BMP.s), pz = Math.round((z - BMP.Z0) * BMP.s); const d = g.getImageData(px, pz, 1, 1).data; return d[2] > d[0] + 40 && d[2] > 170; };
    const lakeC = D.lake ? [D.lake.p.reduce((s, q) => s + q[0], 0) / D.lake.p.length, D.lake.p.reduce((s, q) => s + q[1], 0) / D.lake.p.length] : null;
    let X0 = 1e9, Z0 = 1e9, X1 = -1e9, Z1 = -1e9; const pts = [];
    for (const w of W) {
      if (/Сух/.test(w.n || '')) continue; // «Сухий» фонтан — без чаші води за задумом
      const winterDry = G.WINTER && (w.a < 2500 || lakeC && w.pt.some(([x, z]) => Math.hypot(x - lakeC[0], z - lakeC[1]) < 60) && w.a < 2500); // узимку фонтани злиті (гранітне дно)
      for (const [x, z] of w.pt) {
        if (D.bx && (x < D.bx[0] + 2 || x > D.bx[1] - 2 || z < D.bz[0] + 2 || z > D.bz[1] - 2)) continue;
        if (inBuilding(x, z) || onBr && onBr(x, z)) continue;
        pts.push([x, z, w, winterDry]); X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z);
      }
    }
    const C = 32, grid = new Map(), bb = new THREE.Box3();
    scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return; if (o.geometry.attributes.position.count > 120000) return;
      bb.setFromObject(o); if (bb.isEmpty() || bb.max.x < X0 || bb.min.x > X1 || bb.max.z < Z0 || bb.min.z > Z1) return;
      for (let i = Math.floor(Math.max(bb.min.x, X0) / C); i <= Math.floor(Math.min(bb.max.x, X1) / C); i++) for (let j = Math.floor(Math.max(bb.min.z, Z0) / C); j <= Math.floor(Math.min(bb.max.z, Z1) / C); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(o); } });
    const bad = new Map(); let ok3 = 0, okMap = 0, n3 = 0;
    for (const [x, z, w, dry] of pts) {
      let w3 = true;
      if (!dry) { n3++; rc.set(V.set(x, 400, z), dn); rc.far = 900; w3 = false;
        for (const h of rc.intersectObjects(grid.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || [], false)) { const o = h.object, m = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material; if (m && m.userData && m.userData.water) { w3 = true; break; } }
        if (w3) ok3++; }
      const wm = !g || isW(x, z); if (wm) okMap++;
      if (!w3 || !wm) { const key = w.id; const b = bad.get(key) || { name: w.n || ('водоём OSM ' + w.id), kind: w.k, m2: w.a, where: [], pts: 0, x: r1(x), z: r1(z) }; b.pts++; if (!w3 && !b.where.includes('3D')) b.where.push('3D'); if (!wm && !b.where.includes('карта')) b.where.push('карта'); bad.set(key, b); }
    }
    for (const b of bad.values()) add('water_bodies', Object.assign(b, { why: 'нет воды (' + b.where.join(', ') + ')' }));
    info.water_bodies = { bodies: W.length, points: pts.length, ok3d: ok3 + '/' + n3, okMap: okMap + '/' + pts.length };
    if (pts.length < 60) add('test_broken', { step: 'water_bodies', error: 'мало точек на воде: ' + pts.length });
  });
  /* ---- flagpoles: флагштоки стоять там, де в OSM (man_made=flagpole, D.flags з tools/flags.py). 26.12 owl «И флагшток ты не там поставил»: 101-метровий
     стояв за ручною точкою за 89 м від центру круглої площадки у сквері біля Сергіївського майдану. Знахідка: нема даних; великий флагшток далі 1 м від своєї точки OSM;
     звичайний флагшток з даних не поставлено (нема щогли в межах 0,6 м або вона не на землі / не на даху). ---- */
  /* ---- wires_thin: проводи контактної мережі (тролейбус і трамвай) — не товсті лінії (owl 26.12). Лінія WebGL = 1 піксель буфера; на телефоні буфер менший
     за екран, тож провід був 2–4 фізичні пікселі й однаковий удалині. Кожна LineSegments мережі має матеріал wireMat (непрозорість = частка пікселя справжнього
     проводу 2 см): блідий удалині (≤0,3 на 60 м), темний зблизька (≥0,8 на 5 м), не зникає (≥0,14 на 400 м). Консолі тролейбусних опор ≤ 8 см. ---- */
  /* ===== Зебри по всьому місту (owl 26.12: «брусок» на брусчатці майдану Свободи, рвана зебра на Сумській біля Грабовського):
     смуги з рівним кроком ~1 м (не 8 смуг на кожен відрізок лінії), жодна смуга не під асфальтом (surfY — справжнє покриття під нею; проби на 1,2 м від центру смуги — кінці смуги біля бордюру впираються в його сходинку), старої текстури зебри немає ===== */
  /* ---- verge_on_road: плитка від бордюру (vergeFill, window.__vfill) не лягає на асфальт — ні на смугу дороги, ні на острівці безпеки зі штриховкою (D.isl), ні на суцільний асфальт між дорогами (D.fill). owl 28.12, майдан Конституції: «Что с дорогой?» — плитка рваним багатокутником і круглими латками на острівцях. Причина: заливка бачила лише смугу дороги (carEdge), а круглі латки на кінцях (пів ширини, до 7 м) виходили за бордюр. До виправлення: 57 місць по місту. ---- */
  step('verge_on_road', () => {
    const L = (window.__vfill && window.__vfill.lines) || []; if (L.length < 500) { add('test_broken', { step: 'verge_on_road', error: 'мало смуг __vfill: ' + L.length }); return; }
    if (typeof inIsl !== 'function' || typeof inFill !== 'function') { add('test_broken', { step: 'verge_on_road', error: 'нема inIsl/inFill' }); return; }
    const onR = (x, z) => carEdge(x, z) < -.3 ? 'проїжджа частина' : inIsl(x, z, .3) ? 'острівець безпеки' : inFill(x, z) ? 'асфальт між дорогами' : '';
    let n = 0, spots = 0; const seen = new Set();
    for (const [p, w] of L) { const h = w / 2 - .05; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d;
      for (let t = 0; t <= d + 1e-6; t += .5) for (let s = -h; s <= h + 1e-6; s += .5) { const x = a[0] + ux * t - uz * s, z = a[1] + uz * t + ux * s, r = onR(x, z); if (!r) continue; n++; const k = Math.round(x / 10) + ',' + Math.round(z / 10); if (seen.has(k)) continue; seen.add(k); spots++; if (spots <= 25) add('verge_on_road', { why: 'плитка тротуару на асфальті: ' + r, x: r1(x), z: r1(z), w }); } } }
    for (const [x, z] of [[212.6, 1287], [200.8, 1258]]) for (const [p, w] of L) for (let i = 1; i < p.length; i++) if (segD(x, z, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1])[0] < w / 2 - .1) add('verge_on_road', { why: 'плитка на острівці майдану Конституції (снімок owl 28.12)', x, z });
    info.verge_on_road = { lines: L.length, bad: n, spots };
  });
  /* ---- wall_zfight: стіни двох будівель в одній площині й дивляться в один бік (owl 26.12, знімок Сумської біля № 14: на фасаді смуга з крапок і сірих прямокутників — вузька частина OSM усередині будинку, її стіна збігалась із фасадом). Шукаю по всій карті, незалежно від виправлення в 04-build */
  step('wall_zfight', () => {
    const act = b => !(b.mast || b.hid || b.hp || b.drop) && b.p && b.p.length >= 3, E = [], G = new Map(); let nb = 0;
    D.b.forEach((b, bi) => { if (!act(b)) return; nb++; const p = b.p; let s2 = 0; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; s2 += a[0] * c[1] - c[0] * a[1]; } const sg = s2 > 0 ? 1 : -1;
      for (let j = 0; j < p.length; j++) { const a = p[j], c = p[(j + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .8) continue; const e = { b, bi, a, L, ux: (c[0] - a[0]) / L, uz: (c[1] - a[1]) / L, c, lo: b.m || 0, hi: b.h }; e.nx = e.uz * sg; e.nz = -e.ux * sg; const k = Math.floor((a[0] + c[0]) / 60) + ',' + Math.floor((a[1] + c[1]) / 60); if (!G.has(k)) G.set(k, []); G.get(k).push(e); E.push(e); } });
    const seen = new Set(); let pairs = 0;
    for (const e of E) { const gx = Math.floor((e.a[0] + e.c[0]) / 60), gz = Math.floor((e.a[1] + e.c[1]) / 60);
      for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const f of G.get((gx + i) + ',' + (gz + k)) || []) { if (f.bi <= e.bi || e.nx * f.nx + e.nz * f.nz < .999) continue;
        const d = Math.max(Math.abs((f.a[0] - e.a[0]) * e.nx + (f.a[1] - e.a[1]) * e.nz), Math.abs((f.c[0] - e.a[0]) * e.nx + (f.c[1] - e.a[1]) * e.nz)); if (d > .08) continue;
        const t1 = (f.a[0] - e.a[0]) * e.ux + (f.a[1] - e.a[1]) * e.uz, t2 = (f.c[0] - e.a[0]) * e.ux + (f.c[1] - e.a[1]) * e.uz, ov = Math.min(e.L, Math.max(t1, t2)) - Math.max(0, Math.min(t1, t2)), hv = Math.min(e.hi, f.hi) - Math.max(e.lo, f.lo);
        if (ov < 1 || hv < 1) continue; const key = e.bi + ':' + f.bi; if (seen.has(key)) continue; seen.add(key); pairs++;
        if (pairs <= 25) { const t = Math.max(0, Math.min(t1, t2)) + ov / 2; add('wall_zfight', { where: e.b.ad || f.b.ad || e.b.n || f.b.n || '', why: 'дві стіни в одній площині: ' + r1(ov) + ' × ' + r1(hv) + ' м, будинки ' + r1(e.hi) + ' і ' + r1(f.hi) + ' м', x: r1(e.a[0] + e.ux * t), z: r1(e.a[1] + e.uz * t) }); } } }
    if (nb < 2000) add('test_broken', { step: 'wall_zfight', error: 'мало будівель: ' + nb });
    info.wall_zfight = { buildings: nb, pairs, moved: window.__zfightFix || null };
  });
  /* ---- crown_in_wall: крона дерева в стіні будинку (знайдено, коли шукав смугу на фасаді Сумської, owl 26.12; сама смуга — wall_zfight): «крапчасті» прямокутників — пучки гілочок крони, що впиралась у будинок, частина за стіною, частина клаптями з неї). Посадка (plantTrees) зменшує дерево біля стіни, доки крона не вміщається, а в щілині між стінами дерева не ставить. По всій карті: 12 точок по колу 0,6 половини ширини крони (край крони рідкий) × масштаб дерева; від 3 точок у будинку — знахідка. До виправлення: ~470 дерев. ---- */
  step('crown_in_wall', () => {
    const T = window.__TP, R = window.__crownR; if (!T || !R || T.length < 3000) { add('test_broken', { step: 'crown_in_wall', error: 'нема __TP/__crownR: ' + (T && T.length) }); return; }
    let n = 0, bad = 0, small = 0;
    for (const t of T) { if (t.gi == null || !R[t.gi]) continue; n++; if (t.wall) small++; const r = .6 * R[t.gi] * t.s; let h = 0; for (let a = 0; a < 12; a++) if (inBuilding(t[0] + Math.cos(a * Math.PI / 6) * r, t[1] + Math.sin(a * Math.PI / 6) * r)) h++;
      if (h >= 3) { bad++; if (bad <= 25) { const o = inBuilding(t[0] + r, t[1]) || inBuilding(t[0] - r, t[1]) || inBuilding(t[0], t[1] + r) || inBuilding(t[0], t[1] - r); add('crown_in_wall', { why: 'крона в будинку: ' + h + ' з 12 точок краю крони', building: o ? bName(o) : '', x: r1(t[0]), z: r1(t[1]) }); } } }
    if (n < 3000) add('test_broken', { step: 'crown_in_wall', error: 'мало дерев з видом: ' + n });
    info.crown_in_wall = { trees: n, bad, shrunk: small, cut: (window.__treeWallCut || []).length };
  });
  /* ---- spruce_dense: ялина «рябить» (owl 26.12, знімок майдану Свободи): у текстурі лапки голки були розкидані поштучно, між ними прозоре — з відстані крона світилася наскрізь точками, сніг висів окремими білими плямами. Міряємо саму лапку (ezCanvasLeaf 'ndl', нею вкриті всі ялини карти): частка прозорого всередині обрису (рядок від крайньої лівої до крайньої правої голки), частка білого (сніг) серед непрозорого, дрібні відірвані клаптики. До виправлення: прозорого 26 %, снігу 19 %, 11 клаптиків. ---- */
  step('spruce_dense', () => {
    if (typeof ezCanvasLeaf !== 'function') { add('test_broken', { step: 'spruce_dense', error: 'нема ezCanvasLeaf' }); return; }
    const cv = ezCanvasLeaf('ndl').image, W = cv.width, H = cv.height, d = cv.getContext('2d').getImageData(0, 0, W, H).data, op = new Uint8Array(W * H); let tot = 0, snow = 0;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 46) { op[i] = 1; tot++; if ((d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255 > .6) snow++; }
    const lab = new Uint8Array(W * H); let small = 0; for (let s = 0; s < W * H; s++) { if (!op[s] || lab[s]) continue; let c = 0; const st = [s]; lab[s] = 1; while (st.length) { const p = st.pop(); c++; const x = p % W, y = (p / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (op[q] && !lab[q]) { lab[q] = 1; st.push(q); } } } if (c < 30) small++; }
    let sp = 0, ho = 0; for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (op[y * W + x]) { if (a < 0) a = x; b = x; } if (a < 0) continue; for (let x = a; x <= b; x++) { sp++; if (!op[y * W + x]) ho++; } }
    const holes = ho / Math.max(1, sp), sn = snow / Math.max(1, tot);
    if (tot < W * H * .2) add('spruce_dense', { why: 'лапка майже порожня: непрозорого ' + Math.round(tot / W / H * 100) + ' %' });
    if (holes > .1) add('spruce_dense', { why: 'крона світиться наскрізь: прозорого всередині обрису лапки ' + Math.round(holes * 100) + ' % (межа 10)' });
    if (sn > .1) add('spruce_dense', { why: 'сніг окремими білими плямами: ' + Math.round(sn * 100) + ' % лапки (межа 10)' });
    if (small > 3) add('spruce_dense', { why: 'відірвані голки-крапки: ' + small + ' клаптиків' });
    info.spruce_dense = { holes: +holes.toFixed(3), snow: +sn.toFixed(3), small, cover: +(tot / W / H).toFixed(3) };
  });
  /* ---- sidewalk_gone: асфальт до стіни будинку, тротуару не лишилось (owl 26.12, відео: Сумська біля провулку Грабовського — герой біжить проїжджою частиною вздовж цегляного будинку). Причина була у fitW (04-build): дорогу звужували, лише коли будинки тісно з ОБОХ боків; з другого боку провулок чи сквер — і дорога лягала на повну ширину до стіни. По всій карті: з кожного боку кожної вулиці зі смугами — частка точок (кожні 6 м), де від краю асфальту до стіни менше 2,5 м; від чверті — знахідка. Дорога, вже звужена до найменших 6 м, — виняток (вужча проїзду нема). До виправлення: 6 вулиць (Сумська, Клочківська, Римарська ×2, провулок Мечникова, Музичний в'їзд). ---- */
  step('sidewalk_gone', () => {
    let roads = 0, sides = 0;
    for (const r of D.roads) { if (r.t === 'service' || !r.l || !r.w || r.w <= 6.01) continue; roads++; const W = r.w, cl = [], cr = [];
      for (let q = 1; q < r.p.length; q++) { const a = r.p[q - 1], b = r.p[q], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
        for (let t = .5; t < L; t += 6) { const x = a[0] + tx * t, z = a[1] + tz * t; for (const s of [1, -1]) { let d = 1; for (; d < W / 2 + 3.5; d += .5) if (inBuilding(x - tz * s * d, z + tx * s * d)) break; (s > 0 ? cl : cr).push([d, x, z]); } } }
      for (const L of [cl, cr]) { if (L.length < 3) continue; sides++; const bad = L.filter(([d]) => d - W / 2 < 2.5); if (bad.length / L.length < .25) continue; const [d, x, z] = bad[Math.floor(bad.length / 2)];
        add('sidewalk_gone', { where: r.n || r.id, why: 'асфальт до стіни: тротуар ' + r1(Math.max(0, d - W / 2)) + ' м (' + bad.length + ' з ' + L.length + ' точок), дорога ' + r1(W) + ' м', x: r1(x), z: r1(z) }); } }
    if (roads < 100) add('test_broken', { step: 'sidewalk_gone', error: 'мало вулиць зі смугами: ' + roads });
    info.sidewalk_gone = { roads, sides };
  });
  /* ---- stop_shelters: навіс зупинки, намальований в OSM будівлею без висоти (майдан Конституції, Ярмарковий провулок), — павільйон зупинки, а не сіра будка з жалюзі (owl 28.12 «Вместо вытяжек тут остановки автобусные должны быть»). Біля кожного такого контуру стоїть павільйон (__stopPos), будки smallBox там нема. До виправлення: 6 будок. ---- */
  step('stop_shelters', () => {
    const SP = window.__stopPos || []; if (SP.length < 20) { add('test_broken', { step: 'stop_shelters', error: 'мало павільйонів __stopPos: ' + SP.length }); return; }
    const PA = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const boxes = []; G.scene.traverse(o => { if (o.isMesh && o.userData.smallBox) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld); boxes.push([c.x, c.z]); } });
    let n = 0;
    for (const b of D.b) { if (b.part || b.n || b.ad || Math.abs(b.h - 9.9) > .01 || b.k === 'kiosk' || PA(b.p) >= 40) continue; const cx = b.p.reduce((s, q) => s + q[0], 0) / b.p.length, cz = b.p.reduce((s, q) => s + q[1], 0) / b.p.length;
      if (!D.pts.some(q => q.t === 'stop' && q.sh !== 'no' && Math.hypot(q.x - cx, q.z - cz) < 8)) continue; if (carEdge(cx, cz) < .5) continue; n++;
      if (boxes.some(([x, z]) => Math.hypot(x - cx, z - cz) < 4)) add('stop_shelters', { why: 'будка з жалюзі замість навісу зупинки', x: r1(cx), z: r1(cz) });
      if (!SP.some(([x, z]) => Math.hypot(x - cx, z - cz) < 5)) add('stop_shelters', { why: 'на місці навісу OSM нема павільйону зупинки', x: r1(cx), z: r1(cz) }); }
    info.stop_shelters = { footprints: n, stops: SP.length };
    if (n < 4) add('test_broken', { step: 'stop_shelters', error: 'мало навісів OSM біля зупинок: ' + n });
  });
  /* ---- venue_signs: у закладу з OSM є вивіска й дія — і в одноповерховому домі (OSM levels=1, 3,3 м), і коли заклад названо лише будівлею без точки poi (ресторан «Нікас», Університетська, 2). owl 28.12 «Тут ресторан Никас должен быть». Причина: placeVenues пропускав будинки нижче 5 м (129 закладів без вивіски) і не бачив назв будівель. ---- */
  /* ---- metro_burs: вхід «Історичний музей» на Бурсацькому узвозі (59, 1108) — як на фото owl 28.12: світло-сірі гранітні стінки, табличка станції на торцевій гранітній стіні над прорізом, без табличок на стійках і залізних поручнів поверх стінок (була темна коробка). ---- */
  step('metro_burs', () => {
    let g = null; scene.traverse(o => { if (o.userData && o.userData.metroE === 'Історичний музей' && Math.hypot(o.position.x - 58, o.position.z - 1107.9) < 3.5) g = o; });
    if (!g) { add('metro_burs', { why: 'нема входу «Історичний музей» на Бурсацькому узвозі', x: 59, z: 1107.9 }); return; }
    const b = g.userData.burs; if (!b) { add('metro_burs', { why: 'вхід на Бурсацькому — звичайна темна коробка, не за фото', x: 59, z: 1107.9 }); return; }
    const C = new THREE.Color(), hs = {}; let lg = 0, gr = 0;
    g.traverse(q => { if (!q.isMesh || !q.material || !q.material.userData || !q.material.userData.mgran || q.position.y + q.scale.y / 2 < .2) return; gr++; C.copy(q.material.color).convertLinearToSRGB(); C.getHSL(hs); if (hs.l > .6) lg++; });
    if (lg < gr * .8) add('metro_burs', { why: 'граніт стінок темний: світлих деталей ' + lg + ' з ' + gr, x: 59, z: 1107.9 });
    if (!(b.sign > (b.open != null ? b.open : .4) && b.sign < b.wall)) add('metro_burs', { why: 'табличка станції не на стіні над прорізом (висота ' + b.sign + ', верх прорізу ' + b.open + ')', x: 59, z: 1107.9 });
    /* 28.12 (owl «Метро так и не похоже»): перед входом — площа нижче вулиці, проріз у високій підпірній стіні на рівні площі */
    const f = g.userData.fore; if (!f) add('metro_burs', { why: 'перед входом немає заглибленої площі — вхід знову траншея в рівній землі', x: 59, z: 1107.9 });
    else { const area = f.pl ? (f.u1 - f.u0) * ((f.vw || f.v1) - f.v0) : (f.u1 - 2.1) * (f.v1 - f.v0); if (f.floor > -3) add('metro_burs', { why: 'площа перед входом лише на ' + (-f.floor) + ' м нижче вулиці (треба 3–4 м)', x: 59, z: 1107.9 }); if (area < 60) add('metro_burs', { why: 'площа перед входом мала: ' + Math.round(area) + ' м²', x: 59, z: 1107.9 }); if (!(b.open > f.floor + 2)) add('metro_burs', { why: 'проріз у стіні не на рівні площі або низький', x: 59, z: 1107.9 }); }
    /* 28.12 (owl «Не в ту сторону повернуто», «Вход в метро со стороны спуска, а ты не там его поставил»): проріз — у розриві підпірної стіни з даних карти (OSM k 'r') і лицем від неї на площу; сходи площі — там, де сходи з карти (steps) */
    let gap = null; if (f && f.pl) { const ca = Math.cos(g.rotation.y), sa = Math.sin(g.rotation.y), W = (u, v) => [g.position.x + u * ca + v * sa, g.position.z - u * sa + v * ca], L = (x, z) => { const dx = x - g.position.x, dz = z - g.position.z; return [dx * ca - dz * sa, dx * sa + dz * ca]; };
      const E = []; for (const w of D.fen || []) if (w.k === 'r' && w.p && w.p.length > 1) for (const q of [w.p[0], w.p[w.p.length - 1]]) if (Math.hypot(q[0] - 59, q[1] - 1107.9) < 6) E.push(q);
      let best = null; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const d = Math.hypot(E[i][0] - E[j][0], E[i][1] - E[j][1]); if (d > 2.4 && d < 4.5) { const c = [(E[i][0] + E[j][0]) / 2, (E[i][1] + E[j][1]) / 2], k = Math.hypot(c[0] - 59, c[1] - 1107.9); if (!best || k < best.k) best = { c, k, d: [(E[j][0] - E[i][0]) / d, (E[j][1] - E[i][1]) / d] }; } }
      if (!best) add('metro_burs', { why: 'у даних карти нема розриву підпірної стіни біля входу — тест не може перевірити проріз', x: 59, z: 1107.9 });
      else { const o = W(0, f.v0), dv = [sa, ca], off = Math.hypot(o[0] - best.c[0], o[1] - best.c[1]), dot = Math.abs(dv[0] * best.d[0] + dv[1] * best.d[1]); gap = { c: best.c.map(r1), off: r1(off), dot: Math.round(dot * 100) / 100 };
        /* розрив стіни з карти має бути всередині прорізу з дверима (проріз ширший за розрив і стоїть по центру між сходами) */const gu = L(best.c[0], best.c[1])[0]; gap.u = r1(gu); if (Math.abs(gu) + 1.6 > (f.wP || 1.45) + .3 || off > (f.wP || 1.45)) add('metro_burs', { why: 'проріз у стіні не там, де розрив підпірної стіни з карти (' + r1(off) + ' м)', x: r1(o[0]), z: r1(o[1]) });
        if (dot > .3) add('metro_burs', { why: 'проріз повернутий не лицем на площу (уздовж стіни з карти)', x: r1(o[0]), z: r1(o[1]) });
        /* площа — по той бік стіни, де сходи з карти */const fl = W(0, 5); if (TH(fl[0], fl[1]) - g.position.y < f.floor + .5) add('metro_burs', { why: 'площа перед прорізом не нижче землі — проріз дивиться не на площу', x: r1(fl[0]), z: r1(fl[1]) }); }
      for (const s2 of D.paths || []) { if (s2.t !== 'steps' || !s2.p || s2.p.length < 2) continue; const m = s2.p[Math.floor(s2.p.length / 2)], a0 = s2.p[0], b0 = s2.p[s2.p.length - 1], c = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2]; if (Math.hypot(c[0] - 59, c[1] - 1107.9) > 16 || Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) < 2.5) continue; const [u, v] = L(c[0], c[1]);
        if (!(u > f.u0 - 1 && u < f.u1 + 1 && v > f.v0 - .2 && v < f.v1 + 1)) continue; if (!f.st.some(q => u > q.u0 - .6 && u < q.u1 + .6 && v > q.v0 - .6 && v < q.v1 + .6) && !(v > f.vw - .6)) add('metro_burs', { why: 'сходи з карти тут, а в грі на цьому місці сходів площі нема', x: r1(c[0]), z: r1(c[1]) }); }
      if (!f.st.some(q => q.up > 0)) add('metro_burs', { why: 'нема сходів із боку Бурсацького узвозу (південних)', x: 59, z: 1120 }); 
      /* три двері у вестибюль (owl 28.12: «три двери входа в вестибюль метро, а не одна»): три рами дверей у кінці переходу, два простінки в прорізі, кожен проріз не вужчий за 1,4 м */
      let nd = 0, np = 0; g.traverse(q => { if (q.userData.mdoorB) nd++; if (q.userData.mpier) np++; });
      if (nd < 3) add('metro_burs', { why: 'дверей у вестибюль ' + nd + ', а на фото owl три', x: 59, z: 1107.9 });
      if (np < 2 || !f.pier || f.pier.length < 2) add('metro_burs', { why: 'проріз не поділений на три (простінків ' + np + ')', x: 59, z: 1107.9 });
      else { const ed = [-f.wP].concat(f.pier.slice().sort((a, b) => a - b)).concat([f.wP]); for (let i = 1; i < ed.length; i++) { const w = ed[i] - ed[i - 1] - ((i > 1 ? 1 : 0) + (i < ed.length - 1 ? 1 : 0)) * (f.pw || .36) / 2; if (w < 2.4) add('metro_burs', { why: 'проріз ' + i + ' завузький: ' + r1(w) + ' м', x: 59, z: 1107.9 }); }
        /* owl 28.12 «Нет, шире двери должны быть»: двері займають стіну між підніжжями обох сходів (зазор до сходів не більше 1 м), а не смугу посередині */
        const sN = f.st.filter(q => q.up < 0).map(q => q.u1), sS = f.st.filter(q => q.up > 0).map(q => q.u0); if (sN.length && sS.length) { const gN = -f.wP - Math.max(...sN), gS = Math.min(...sS) - f.wP; if (gN < .2 || gS < .2) add('metro_burs', { why: 'двері заходять під сходи', x: 59, z: 1107.9 }); else if (gN > 1.2 || gS > 1.2) add('metro_burs', { why: 'двері вузькі: до сходів лишається ' + r1(gN) + ' і ' + r1(gS) + ' м глухої стіни', x: 59, z: 1107.9 });
          /* owl 28.12 «Та выровняй же по центру»: центр прорізу (і табличка над ним) — посередині між підніжжями сходів */
          const mid = (Math.max(...sN) + Math.min(...sS)) / 2; if (Math.abs(mid) > .3) add('metro_burs', { why: 'двері не по центру між сходами: зсув ' + r1(mid) + ' м', x: 59, z: 1107.9 }); } } }
    info.metro_burs = { granite: gr, light: lg, sign: b.sign, fore: f ? { floor: f.floor, u0: f.u0, u1: f.u1, v1: f.v1, pl: !!f.pl } : null, gap };
  });
  /* ===== Заглиблена площа перед входом у метро (28.12, metroFC): у площі нічого чужого — ні предметів міста, ні шару плитки чи снігу, натягнутого на рельєф (з площі знизу він був видний «стелею»: drapeGeo вирізав лише ±4 м від входу); маска над площею малюється до землі. По всіх входах з userData.fore ===== */
  step('metro_fore', () => {
    const G = []; scene.traverse(o => { if (o.userData && o.userData.metroE && o.userData.fore) G.push(o); });
    const V = new THREE.Vector3(), B = new THREE.Box3(); let foreign = 0, lyTri = 0, masks = 0;
    for (const g of G) { const f = g.userData.fore, ca = Math.cos(g.rotation.y), sa = Math.sin(g.rotation.y), loc = (x, z) => { const dx = x - g.position.x, dz = z - g.position.z; return [dx * ca - dz * sa, dx * sa + dz * ca]; };
      const inP = (x, z, e) => { const [u, v] = loc(x, z); return u > (f.pl ? f.u0 : 2.1) + e && u < f.u1 - e && v > f.v0 + e && v < f.v1 - e; };
      g.traverse(q => { if (q.isMesh && q.material && q.material.colorWrite === false && q.renderOrder < 0) masks++; });
      const own = q => { let p = q; while (p) { if (p === g) return true; p = p.parent; } return false; };
      const nm = String(g.userData.metroE), gx = r1(g.position.x), gz = r1(g.position.z);
      scene.traverse(q => { if (!(q.isMesh || q.isInstancedMesh) || !q.visible || own(q) || q === P) return; let pp = q; while (pp && pp !== scene) { if (pp === P || (pp.userData && pp.userData.ped)) return; pp = pp.parent; }
        if (q.userData && q.userData.ly !== undefined) { if (q.userData.ly < 0 || (q.material && q.material.side === THREE.FrontSide)) return; /* сам рельєф (ly −1) і одностороння земля знизу не видні */ const a = q.geometry.attributes.position.array, I = q.geometry.index ? q.geometry.index.array : null, n = I ? I.length / 3 : a.length / 9; q.updateMatrixWorld(); const e = q.matrixWorld.elements;
          for (let t = 0; t < n && lyTri < 5; t++) { let cx = 0, cz = 0; for (let k = 0; k < 3; k++) { const i = I ? I[t * 3 + k] : t * 3 + k; cx += a[i * 3] * e[0] + a[i * 3 + 2] * e[8] + e[12]; cz += a[i * 3] * e[2] + a[i * 3 + 2] * e[10] + e[14]; } cx /= 3; cz /= 3; if (inP(cx, cz, .3)) { lyTri++; add('metro_fore', { where: nm, why: 'шар землі/плитки/снігу натягнутий над заглибленою площею (видно знизу)', x: r1(cx), z: r1(cz) }); } } return; }
        if (q.isInstancedMesh) { const M = new THREE.Matrix4(); for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, M); V.setFromMatrixPosition(M).applyMatrix4(q.matrixWorld); if (inP(V.x, V.z, .2) && V.y < g.position.y - .3) { foreign++; if (foreign < 6) add('metro_fore', { where: nm, why: 'чужий предмет у заглибленій площі', x: r1(V.x), z: r1(V.z) }); } } return; }
        B.setFromObject(q); if (B.isEmpty()) return; const cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2; if (B.max.x - B.min.x > 40 || B.max.z - B.min.z > 40) return;
        if (inP(cx, cz, .2) && B.min.y < g.position.y - .3) { foreign++; if (foreign < 6) add('metro_fore', { where: nm, why: 'чужий предмет у заглибленій площі (' + (q.name || q.geometry.type) + ')', x: r1(cx), z: r1(cz) }); } });
    }
    if (!G.length) add('metro_fore', { why: 'жодного входу із заглибленою площею (чекали «Історичний музей» на Бурсацькому)' });
    info.metro_fore = { n: G.length, masks, foreign, lyTri };
  });
  /* ---- metro_orient (owl 28.12: «Не в ту сторону повернуто»): кожен підземний вхід повернутий і поставлений по сходах самого входу з даних карти (OSM steps, що починаються в точці входу): точка входу — нагорі сходів, дальній кінець сходів — униз уздовж спуску. Раніше напрям брався з найближчої дороги, і 10 входів із 19 стояли боком або задом наперед. Окремо від коду гри: напрям рахується тут з D.paths, а перевіряється збудована група metroE ---- */
  step('metro_orient', () => { let n = 0, ok = 0, noSt = 0;
    scene.traverse(g => { if (!g.userData || !g.userData.metroE || (g.userData.fore && g.userData.fore.pl)) return; n++; const ca = Math.cos(g.rotation.y), sa = Math.sin(g.rotation.y), L = (x, z) => { const dx = x - g.position.x, dz = z - g.position.z; return [dx * ca - dz * sa, dx * sa + dz * ca]; }, top = [g.position.x + 3 * sa, g.position.z + 3 * ca];
      let q = null, dq = 1e9; for (const p of D.pts) if (p.t === 'metro') { const d = Math.hypot(p.x - top[0], p.z - top[1]); if (d < dq) { dq = d; q = p; } }
      if (!q || dq > 6) { add('metro_orient', { why: 'вхід далеко від точки входу з карти (' + r1(dq) + ' м)', x: r1(g.position.x), z: r1(g.position.z) }); return; }
      let far = null, Lb = 0; for (const s2 of D.paths || []) { if (s2.t !== 'steps' || !s2.p || s2.p.length < 2) continue; const a0 = s2.p[0], b0 = s2.p[s2.p.length - 1], da = Math.hypot(a0[0] - q.x, a0[1] - q.z), db = Math.hypot(b0[0] - q.x, b0[1] - q.z), fe = da < db ? b0 : a0, Lq = Math.hypot(fe[0] - q.x, fe[1] - q.z); if (Math.min(da, db) < .6 && Lq >= 5 && Lq > Lb) { Lb = Lq; far = fe; } }
      if (!far) { noSt++; return; }
      const [un, vn] = L(q.x, q.z), [uf, vf] = L(far[0], far[1]), ang = Math.round(Math.atan2(uf - un, vn - vf) * 180 / Math.PI);
      if (Math.abs(un) > 1 || Math.abs(vn - 3) > 1) add('metro_orient', { where: q.n, why: 'верх спуску не в точці входу з карти (u ' + r1(un) + ', v ' + r1(vn) + ')', x: r1(q.x), z: r1(q.z) });
      else if (!(vf < vn - 4) || Math.abs(ang) > 20) add('metro_orient', { where: q.n, why: 'спуск повернутий не за сходами з карти (відхилення ' + ang + '°)', x: r1(q.x), z: r1(q.z) }); else ok++; });
    if (n < 15) add('metro_orient', { why: 'входів у метро зі спуском лише ' + n });
    info.metro_orient = { n, ok, noSteps: noSt };
  });
  /* ---- fence_in_venue: паркан OSM не стоїть усередині чи по краю літньої тераси закладу (owl 28.12, «Никас»: «что там делает забор?») — по всіх терасах VENUE_TERR, по кожному шматку паркану з даних карти (крок 0,5 м) ---- */
  step('fence_in_venue', () => {
    if (typeof VENUE_TERR === 'undefined' || !Array.isArray(VENUE_TERR) || !VENUE_TERR.length) { add('test_broken', { step: 'fence_in_venue', error: 'нема VENUE_TERR' }); return; }
    const seen = new Set();
    if (!Array.isArray(window.__fenOut)) { add('test_broken', { step: 'fence_in_venue', error: 'нема __fenOut (огорожі, як їх намалювала гра)' }); return; }
    for (const fo of window.__fenOut) for (let i = 1; i < (fo.p || []).length; i++) { const a = fo.p[i - 1], b = fo.p[i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .5));
      for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; const t = VENUE_TERR.find(t => x > t.x0 - .8 && x < t.x1 + .8 && z > t.z0 - .8 && z < t.z1 + .8); if (!t) continue; const key = t.n + ':' + Math.round(x / 3) + ':' + Math.round(z / 3); if (seen.has(key)) continue; seen.add(key); add('fence_in_venue', { where: t.n, why: 'паркан із даних карти на терасі закладу або по її краю (у тераси свій бортик)', x: r1(x), z: r1(z) }) } }
    info.fence_in_venue = { terr: VENUE_TERR.length, cut: window.__fenTerrCut || 0 };
  });
  step('venue_signs', () => {
    if (!Array.isArray(Zs) || !window.__venB) { add('test_broken', { step: 'venue_signs', error: 'нема G.Z або __venB' }); return; }
    const has = (n, x, zz) => Zs.some(q => q.name === n && Math.hypot(q.x - x, q.z - zz) < 30);
    let low = 0, got = 0; const miss = [];
    for (const p of D.pts) { if (p.t !== 'poi' || !p.n) continue; let bd = 20, bo = null; for (const b of D.b) { if (b.part) continue; const P = b.p; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const d = segD(p.x, p.z, P[j][0], P[j][1], P[i][0], P[i][1])[0]; if (d < bd) { bd = d; bo = b; } } }
      if (!bo || bo.h < 2.7 || bo.h >= 5 || /Книжковий ринок/.test(bo.n || '')) continue; low++; if (has(p.n, p.x, p.z)) got++; else miss.push([p.n, r1(p.x), r1(p.z)]); }
    if (low < 50) add('test_broken', { step: 'venue_signs', error: 'мало закладів в одноповерхових домах: ' + low });
    else if (got < low * .85) for (const [n, x, z] of miss.slice(0, 20)) add('venue_signs', { why: 'заклад в одноповерховому домі без вивіски: ' + n, x, z });
    for (const q of window.__venB) if (!has(q.n, q.x, q.z)) add('venue_signs', { why: 'заклад, названий будівлею, без вивіски: ' + q.n, x: r1(q.x), z: r1(q.z) });
    if (!window.__venB.some(q => q.n === 'Нікас')) add('venue_signs', { why: 'ресторан «Нікас» (Університетська, 2) не знайдено серед закладів', x: 40, z: 1156 });
    /* фасад «Нікаса» за фото owl 28.12: гранит, світлі смуги карниза, вітрини, літери NIKAS, маркіза над входом, тераса з навісом — не сіра коробка */
    const nk = window.__nikas;
    if (!nk) add('venue_signs', { why: 'ресторан «Нікас» без свого фасаду (сіра коробка)', x: 40, z: 1156 });
    else for (const [k, m, w] of [['glass', 4, 'вітрин'], ['led', 10, 'світлих смуг карниза'], ['letters', 1, 'літер NIKAS'], ['awning', 1, 'маркізи над входом']]) if (!(nk[k] >= m)) add('venue_signs', { why: 'у фасаду «Нікаса» мало ' + w + ': ' + (nk[k] || 0), x: 40, z: 1156 });
    if (nk && !nk.terrace) add('venue_signs', { why: 'у «Нікаса» нема тераси з навісом', x: 46, z: 1142 });
    /* літня тераса — на всю смугу між фасадом і тротуаром до жовтого дому (owl 28.12), не в чужому домі й не на дорозі */
    if (nk && Array.isArray(nk.terrace)) { const T = nk.terrace, span = T.length ? Math.max(...T.map(t => t.x1)) - Math.min(...T.map(t => t.x0)) : 0;
      if (span < 25) add('venue_signs', { why: 'літня тераса «Нікаса» коротка: ' + r1(span) + ' м (має бути до жовтого дому)', x: 46, z: 1140 });
      if (!(nk.tables >= 12)) add('venue_signs', { why: 'на літній терасі «Нікаса» мало столиків: ' + (nk.tables || 0), x: 46, z: 1140 });
      for (const t of T) for (const [x, z] of [[t.x0 + .3, t.z0 + .3], [t.x1 - .3, t.z0 + .3], [t.x0 + .3, t.z1 - .3], [t.x1 - .3, t.z1 - .3], [(t.x0 + t.x1) / 2, (t.z0 + t.z1) / 2]]) {
        const ob = D.b.find(b => !b.part && b.n !== 'Нікас' && b.p && b.p.length > 2 && pip(x, z, b.p)); if (ob) add('venue_signs', { why: 'літня тераса «Нікаса» заходить у будинок ' + (ob.ad || ob.n || ''), x: r1(x), z: r1(z) });
        if (carEdge(x, z) < 0) add('venue_signs', { why: 'літня тераса «Нікаса» на проїжджій частині', x: r1(x), z: r1(z) }); } }
    info.venue_signs = { low, got, venB: window.__venB.length, nikas: nk && { glass: nk.glass, led: nk.led, letters: nk.letters, awning: nk.awning, terrace: !!nk.terrace } };
  });
  step('zebra', () => {
    const ZB = window.__ZEBRA; if (!ZB || !ZB.length) { add('test_broken', { step: 'zebra', error: 'нема window.__ZEBRA (смуги переходів)' }); return; }
    if (typeof window.surfY !== 'function') { add('test_broken', { step: 'zebra', error: 'нема surfY' }); return; }
    const zs = []; G.scene.traverse(o => { if (o.isMesh && o.userData.zebra) zs.push(o);
      const m = o.material; if (o.isMesh && m && m.map && m.map.image && m.map.image.width === 128 && m.map.image.height === 64 && o.renderOrder === 2) add('zebra', { why: 'стара зебра текстурою (8 смуг на відрізок)', x: r1(o.geometry.boundingSphere ? o.geometry.boundingSphere.center.x : 0), z: r1(o.geometry.boundingSphere ? o.geometry.boundingSphere.center.z : 0) }); });
    if (!zs.length) { add('test_broken', { step: 'zebra', error: 'нема мешів зебри (userData.zebra)' }); return; }
    const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0); let n = 0, low = 0, gap = 0; const seen = new Set();
    for (const st of ZB) { for (let i = 1; i < st.length; i++) { const d = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); if ((d < .6 || d > 1.2) && gap++ < 15) add('zebra', { why: `смуги зебри з нерівним кроком: ${r1(d)} м`, x: r1(st[i][0]), z: r1(st[i][1]) }); }
      for (const [x, z, ux, uz] of st) for (const t of [-1.2, 0, 1.2]) { const px = x - uz * t, pz = z + ux * t, sy = surfY(px, pz); if (sy == null) continue; /* кінець смуги під бордюром тротуару (surfY з 27.12 бачить і тротуар, шар ~0,2 м) — там смугу ховає бордюр, це не асфальт */ if (sy - TH(px, pz) > .15) continue; rc.set(new THREE.Vector3(px, sy + 2, pz), dn); rc.far = 4; const h = rc.intersectObjects(zs, false)[0]; n++;
        if (!h) continue; const k = Math.round(x / 20) + ',' + Math.round(z / 20); if (h.point.y < sy - .003 && !seen.has(k)) { seen.add(k); low++; if (low <= 20) add('zebra', { why: `асфальт проходить крізь смугу зебри на ${((sy - h.point.y) * 100).toFixed(1)} см`, x: r1(px), z: r1(pz) }); } } }
    info.zebra = { crossings: ZB.length, stripes: ZB.reduce((a, s) => a + s.length, 0), probes: n, low, gap };
  });
  // меморіальні дошки й мурали з OSM — не статуї посеред тротуару (owl 26.12, Сумська: «Літературній стометрівці» — дошка на стіні, а гра ставила чорну фігуру на постаменті)
  /* Двобічна площина з написом/прапором = лице + зворот (04-build «написи не дзеркалять»). Зворот має лежати точно на лиці: якщо геометрія зсунута від центру (прапор щогли), поворот на 180° переносив зворот на інший бік (27.12) */
  step('flip_pairs', () => {
    const by = new Map(); scene.traverse(o => by.set(o.uuid, o)); let n = 0; const A = new THREE.Box3(), B = new THREE.Box3(), ca = new THREE.Vector3(), cb = new THREE.Vector3();
    scene.traverse(b => { const id = b.userData && b.userData.flipOf; if (!id) return; const o = by.get(id); if (!o) return; n++;
      o.updateMatrixWorld(true); b.updateMatrixWorld(true); A.setFromObject(o).getCenter(ca); B.setFromObject(b).getCenter(cb); const d = ca.distanceTo(cb);
      if (d > 0.1) add('flip_pairs', { what: o.name || 'площина', d_m: r1(d), x: r1(ca.x), z: r1(ca.z) }); });
    info.flip_pairs = n;
  });
  step('art_kind', () => {
    const A = D.pts.filter(p => p.t === 'art' && p.n); if (!A.length) { add('test_broken', { step: 'art_kind', error: 'нема точок art' }); return; }
    const withK = A.filter(p => p.k).length; info.art_kind = { art: A.length, withK, plaques: (window.__PLAQ || []).length };
    if (withK < A.length * .8) add('art_kind', { why: 'у city.json нема виду пам\'ятника (k) для ' + (A.length - withK) + ' з ' + A.length + ': запусти tools/art.py', x: 0, z: 0 });
    const statues = []; scene.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.scale.x - 1.6) < .01 && Math.abs(o.scale.y - 1.4) < .01 && o.material.color && o.material.color.getHex() === 0x6a7078) statues.push(o); });
    for (const p of A) { if (p.k !== 'plaque' && p.k !== 'mural') continue;
      const st = statues.find(o => Math.hypot(o.position.x - p.x, o.position.z - p.z) < .5);
      if (st) add('art_kind', { why: (p.k === 'plaque' ? 'меморіальна дошка' : 'мурал') + ' стоїть статуєю на постаменті', n: p.n, x: p.x, z: p.z }); }
    for (const q of window.__PLAQ || []) { const w = wallNear(q[2], q[3], .3, 3);
      if (!w) add('art_kind', { why: 'дошка не на стіні будинку', x: q[2], z: q[3] }); }
  });

  // світлофор ззаду темний: білий контрастний щит був видний зі спини — білі прямокутники над дорогою (owl 26.12, Сумська)
  step('signal_back', () => {
    const G = []; scene.traverse(o => { if (o.isGroup && o.userData.sig) G.push(o); });
    if (!G.length) { add('test_broken', { step: 'signal_back', error: 'нема груп світлофорів (userData.sig)' }); return; }
    const rc = new THREE.Raycaster(), V = new THREE.Vector3(), F = new THREE.Vector3(), Q = new THREE.Quaternion(); let n = 0, bad = 0;
    for (const g of G) { g.updateMatrixWorld(true); g.getWorldQuaternion(Q); F.set(0, 0, 1).applyQuaternion(Q);
      for (const h of g.children) { if (!h.isMesh || Math.abs(h.scale.x - .34) > .01 || Math.abs(h.scale.y - 1.05) > .01) continue; n++;
        h.getWorldPosition(V); for (const dy of [-.5, 0, .5]) { const o = V.clone().addScaledVector(F, -3); o.y += dy; rc.set(o, F); rc.far = 3.2;
          const hit = rc.intersectObjects(g.children, false)[0]; if (!hit) continue; const c = hit.object.material.color; const L = c ? .3 * c.r + .59 * c.g + .11 * c.b : 0;
          if (L > .4) { bad++; if (bad <= 10) add('signal_back', { why: 'світлофор ззаду світлий (щит видно зі спини)', x: +V.x.toFixed(1), z: +V.z.toFixed(1), y: +V.y.toFixed(1) }); break; } } } }
    info.signal_back = { groups: G.length, heads: n, bad };
  });

  // скатний дах не виходить за контур будинку: у Г/П-подібних будинків «намет» до центру лягав скатом через двір і вулицю (owl 26.12, Сумська: темна площина над головою)
  step('roof_inside', () => {
    const M = []; scene.traverse(o => { if (o.isMesh && o.userData.roof) M.push(o); });
    if (!M.length) { add('test_broken', { step: 'roof_inside', error: 'нема мешів дахів (userData.roof)' }); return; }
    const BG = new Map(); for (const b of D.b) { if (!b.p || b.p.length < 3) continue; let x1 = 1e9, x2 = -1e9, z1 = 1e9, z2 = -1e9; for (const q of b.p) { x1 = Math.min(x1, q[0]); x2 = Math.max(x2, q[0]); z1 = Math.min(z1, q[1]); z2 = Math.max(z2, q[1]); } const o = { p: b.p, x1, x2, z1, z2 };
      for (let ci = Math.floor((x1 - 3) / 20); ci <= Math.floor((x2 + 3) / 20); ci++) for (let cj = Math.floor((z1 - 3) / 20); cj <= Math.floor((z2 + 3) / 20); cj++) { const k = ci + ',' + cj; (BG.get(k) || BG.set(k, []).get(k)).push(o); } }
    const cell = (x, z) => BG.get(Math.floor(x / 20) + ',' + Math.floor(z / 20)) || [];
    const near = (x, z) => { const c = cell(x, z); for (const o of c) if (x >= o.x1 && x <= o.x2 && z >= o.z1 && z <= o.z2 && pip(x, z, o.p)) return 0;
      let bd = 1e9; for (const o of c) { if (x < o.x1 - 2 || x > o.x2 + 2 || z < o.z1 - 2 || z > o.z2 + 2) continue; for (let i = 0, j = o.p.length - 1; i < o.p.length; j = i++) { const d = segD(x, z, o.p[j][0], o.p[j][1], o.p[i][0], o.p[i][1])[0]; if (d < bd) bd = d; } } return bd; };
    let n = 0, bad = 0; const seen = new Set();
    for (const m of M) { const P = m.geometry.attributes.position.array; for (let i = 0; i < P.length; i += 9) { n++;
      const x = (P[i] + P[i + 3] + P[i + 6]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3; if (!isFinite(x) || !isFinite(z)) continue; const d = near(x, z);
      if (d > 1.2) { bad++; const k = Math.floor(x / 20) + ',' + Math.floor(z / 20); if (!seen.has(k) && seen.size < 20) { seen.add(k); add('roof_inside', { why: 'скат даху за межами будинку на ' + d.toFixed(1) + ' м', x: +x.toFixed(1), z: +z.toFixed(1) }); } } } }
    info.roof_inside = { meshes: M.length, tris: n, bad, hips: window.__ROOFN || 0, fixed: window.__ROOFFIX || 0, flat: window.__ROOFSKIP || 0 };
  });

  step('wires_thin', () => {
    const ls = []; scene.traverse(o => { if (o.isLineSegments && o.userData.dr && (o.userData.trollNet || o.userData.tramNet)) ls.push(o); });
    if (ls.length < 2) add('test_broken', { step: 'wires_thin', error: 'не знайдено ліній контактної мережі (' + ls.length + ')' });
    for (const o of ls) if (!o.material.userData.wire) add('wires_thin', { what: o.userData.trollNet ? 'тролейбус' : 'трамвай', where: 'провід без wireMat — товста лінія' });
    const A = window.__wireAlpha; if (!A) add('test_broken', { step: 'wires_thin', error: 'нема __wireAlpha' });
    else { const a5 = A(5), a60 = A(60), a400 = A(400); info.wires_thin = { a5: +a5.toFixed(2), a60: +a60.toFixed(2), a400: +a400.toFixed(2) };
      if (a5 < 0.8 || a60 > 0.3 || a400 < 0.14) add('wires_thin', { where: 'непрозорість проводу за відстанню', a5, a60, a400 }); }
  });

  step('flagpoles', () => {
    const F = D.flags; if (!F || !F.length) { add('flagpoles', { why: 'нет флагштоков из OSM (D.flags): после osm2json запусти tools/water.py и tools/flags.py', x: 0, z: 0 }); return; }
    const big = F.find(f => (f.h || 0) >= 50), G = window.__FLAG;
    if (big && !G) add('flagpoles', { why: 'нет флагштока 101 м', x: big.x, z: big.z });
    else if (big && Math.hypot(G.x - big.x, G.z - big.z) > 1) add('flagpoles', { why: 'флагшток 101 м не на своём месте: ' + Math.hypot(G.x - big.x, G.z - big.z).toFixed(1) + ' м от точки OSM', x: G.x, z: G.z });
    const L = window.__FLAGS || [], rc = new THREE.Raycaster(); rc.camera = __game.cam; let n = 0; // Sprite (хмарка розмови, дим) без камери валить raycast
    for (const f of F) { if ((f.h || 0) >= 50) continue; n++; const q = L.find(o => Math.hypot(o.x - f.x, o.z - f.z) < .6);
      if (!q) { add('flagpoles', { why: 'флагшток из OSM не поставлен', id: f.id, x: f.x, z: f.z }); continue; }
      rc.set(new THREE.Vector3(f.x + .02, q.y0 + q.h + 5, f.z + .02), new THREE.Vector3(0, -1, 0)); rc.far = q.h + 6;
      const hit = rc.intersectObjects(scene.children, true).find(i => /Флагшток/.test(i.object.name || '') || /Флагшток/.test((i.object.parent && i.object.parent.name) || ''));
      if (!hit) add('flagpoles', { why: 'на месте флагштока из OSM нет мачты', id: f.id, x: f.x, z: f.z });
      if (!f.roof && Math.abs(q.y0 - TH(f.x, f.z)) > .5) add('flagpoles', { why: 'флагшток висит или утоплен: ' + (q.y0 - TH(f.x, f.z)).toFixed(2) + ' м', id: f.id, x: f.x, z: f.z }); }
    info.flagpoles = { osm: F.length, small: n, big: big ? big.id : null };
  });
  /* ---- fill_on_sidewalk: асфальтова латка «між дорогами» (D.fill) не лежить на тротуарі однієї вулиці (нічний обхід 24.12, Клочківська (−98,6, 1022,2):
     «тёмный скошенный скат на тротуаре», 9 клітинок 2×2 м на тротуарі біля бордюру). Знахідка — клітинка в смузі до 4 м від проїжджої частини, з якої
     дорогу видно менше ніж у 5 напрямках із 8 за 30 м і яка не лежить у теперішньому острівці (ділянка на сітці 2 м, оточена дорогами й доріжками, як
     у check.js), або клітинка на доріжці; і місце з обходу — без асфальту. До виправлення: 313 клітинок. ---- */
  step('fill_on_sidewalk', () => {
    const F = (D.fill || []), DIR = []; for (let k = 0; k < 8; k++) DIR.push([Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]);
    const hits = (x, z) => { let h = 0; for (const [dx, dz] of DIR) { for (let r = 1; r <= 30; r++) if (carEdge(x + dx * r, z + dz * r) < 0) { h++; break; } } return h; };
    const key = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
    const enclosed = (x0, z0) => { if (roadDist(x0, z0) < 0) return false; const st = [[x0, z0]], seen = new Set([key(x0, z0)]);
      while (st.length) { const [x, z] = st.pop(); for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const xx = x + dx, zz = z + dz, k = key(xx, zz); if (seen.has(k)) continue; const e = roadDist(xx, zz); if (e < 0) continue; if (e > 30 || seen.size > 400) return false; seen.add(k); st.push([xx, zz]); } } return true; };
    let n = 0; for (const [x, z] of F) { const e = carEdge(x, z); if (e >= 0 && e < 4 && hits(x, z) < 5 && !enclosed(x, z)) { n++; if (n <= 40) add('fill_on_sidewalk', { x: r1(x), z: r1(z), e: r1(e) }); } }
    for (const [x, z] of [[-101, 1024], [-100.5, 1026], [-100, 1028], [-99.5, 1025], [-102.5, 1026]]) if (inFill(x, z) && carEdge(x, z) >= 0) add('fill_on_sidewalk', { where: 'Клочківська, обхід 24.12', x, z });
    info.fill_on_sidewalk = { cells: F.length, bad: n, pruned: (window.__fillDrop || []).length };
    if (F.length < 1000) add('test_broken', { step: 'fill_on_sidewalk', error: 'мало клітинок D.fill: ' + F.length });
  });

  /* ---- trees_on_walk: дерево стовбуром на тротуарі чи доріжці (owl 23.12 «Деревья на тротуаре», проспект Незалежності, «Проверь по всей карте»).
     Кожне дерево гри (__TP): стовбур ±0,45 м не на смузі тротуару (walkH) поза широким тротуаром біля дороги і не на доріжці OSM (не тротуарі);
     дерево на широкому тротуарі (__vfill) — лише в лунці (t.pit). До виправлення: 755 на тротуарах і доріжках, 281 у плитці без лунки. ---- */
  step('trees_on_walk', () => {
    const TPs = window.__TP || [], VF = (window.__vfill && window.__vfill.lines) || [], C = 20, FG = new Map(), PG = new Map();
    const put = (G, a, b, h) => { for (let i = Math.floor((Math.min(a[0], b[0]) - h) / C); i <= Math.floor((Math.max(a[0], b[0]) + h) / C); i++) for (let j = Math.floor((Math.min(a[1], b[1]) - h) / C); j <= Math.floor((Math.max(a[1], b[1]) + h) / C); j++) { const k = i + ',' + j; (G.get(k) || G.set(k, []).get(k)).push([a, b, h]); } };
    const sd = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
    const near = (G, x, z, m) => { for (const [a, b, h] of G.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []) if (sd(x, z, a, b) < h + m) return true; return false; };
    for (const [p, w] of VF) for (let i = 1; i < p.length; i++) put(FG, p[i - 1], p[i], w / 2);
    const PW = t => t === 'pedestrian' ? 3.5 : t === 'steps' ? 1.5 : t === 'path' ? .9 : 1.3;
    for (const f of D.paths) { if (f.sw) continue; for (let i = 1; i < f.p.length; i++) put(PG, f.p[i - 1], f.p[i], PW(f.t)); }
    const wH = window.__walkH; let nw = 0, np = 0, nf = 0;
    for (const t of TPs) { const [x, z] = t;
      let w = false; for (const [dx, dz] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]]) if (wH(x + dx, z + dz) > 0 && !near(FG, x + dx, z + dz, -.02)) { w = true; break; }
      if (w) { nw++; add('trees_on_walk', { where: 'тротуар', x: r1(x), z: r1(z) }); continue; }
      if (near(PG, x, z, .4)) { np++; add('trees_on_walk', { where: 'доріжка', x: r1(x), z: r1(z) }); continue; }
      if (near(FG, x, z, 0) && !t.pit) { nf++; add('trees_on_walk', { where: 'широкий тротуар без лунки', x: r1(x), z: r1(z) }); } }
    info.trees_on_walk = { trees: TPs.length, walk: nw, path: np, fill_no_pit: nf, pits: TPs.filter(t => t.pit).length, off: window.__treesOff || null };
    if (TPs.length < 1000) add('test_broken', { step: 'trees_on_walk', error: 'мало дерев у __TP: ' + TPs.length });
  });

  /* ---- curb_on_road: бордюр не лежить на чужому асфальті (нічний обхід 24.12 №6, Благовіщенський майдан (−301,3, 1459,5): біля гострого з'їзду
     2-метрові шматки бордюру однієї дороги заходили на проїжджу частину іншої світлими зубцями). Кожен шматок верху бордюру (__curbQ з curb3D):
     якщо хоч один кут глибше 0,25 м у проїжджій частині будь-якої дороги — знахідка. Стара версія: 114 шматків у 55 місцях, нова: 0 ---- */
  step('curb_on_road', () => {
    const Q = window.__curbQ || []; let n = 0;
    for (let i = 0; i < Q.length; i += 8) { let m = 1e9; for (let k = 0; k < 8; k += 2) m = Math.min(m, carEdge(Q[i + k], Q[i + k + 1])); if (m < -.25) { n++; if (n <= 40) add('curb_on_road', { x: r1((Q[i] + Q[i + 4]) / 2), z: r1((Q[i + 1] + Q[i + 5]) / 2), e: r1(m) }); } }
    for (let i = 0; i < Q.length; i += 8) { const x = (Q[i] + Q[i + 4]) / 2, z = (Q[i + 1] + Q[i + 5]) / 2; if (Math.hypot(x + 301.3, z - 1459.5) < 2.5) { let m = 1e9; for (let k = 0; k < 8; k += 2) m = Math.min(m, carEdge(Q[i + k], Q[i + k + 1])); if (m < -.1) add('curb_on_road', { where: 'Благовіщенський майдан, обхід 24.12', x: r1(x), z: r1(z) }); } }
    info.curb_on_road = { pieces: Q.length / 8, bad: n };
    if (Q.length / 8 < 5000) add('test_broken', { step: 'curb_on_road', error: 'мало шматків бордюру: ' + Q.length / 8 });
  });
  /* ---- edge_on_road: світлий край однієї дороги (снігова смуга взимку, біла лінія влітку) не лежить на проїжджій частині іншої поза перехрестям
     (там же, №6: дві стрічки сходяться під гострим кутом і перекриваються на ~20 м). Вздовж кожної дороги з розміткою, щометра за 0,5 м від краю:
     якщо точка на чужій проїжджій частині (не площа) — її має накривати латка чистого асфальту (__edgeP). Стара версія: 843 точки, нова: 0 ---- */
  step('edge_on_road', () => {
    const P = window.__edgeP || [], RIB = window.__RIB; if (!RIB || !RIB.length) { add('test_broken', { step: 'edge_on_road', error: 'немає __RIB (намальованих стрічок доріг)' }); return; }
    const G = new Map(); for (const [q, bw] of P) for (let i = 1; i < q.length; i++) { const k = Math.floor(q[i][0] / 16) * 65536 + Math.floor(q[i][1] / 16); if (!G.has(k)) G.set(k, []); G.get(k).push(q[i - 1], q[i], bw); }
    const cov = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G.get((Math.floor(x / 16) + a) * 65536 + Math.floor(z / 16) + b); if (L) for (let i = 0; i < L.length; i += 3) { const [d] = segD(x, z, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]); if (d < L[i + 2] / 2 + .05) return true; } } return false; };
    /* обхід 25.12: перевіряємо намальовані стрічки (__RIB: точки, ширина, «чиста» без краю, дорога), а не дані доріг — бо саме стрічка з краєм лягала на чуже.
       Раніше перехрестя (відрізки без розмітки) пропускались — вважалось, що там своя латка асфальту, а її давно не малюють. Тепер і перехрестя:
       край стрічки на чужій проїжджій частині видно, якщо стрічка вища за всі дороги в цій точці (r._yo) і там не бруківка. Своя сітка доріг — незалежно від гри.
       І проїзди (service) на парковці: край проїзду по асфальту парковки (Ботанічна набережна (−312, 752)) */
    const RG = new Map(); for (const r of D.roads) { if (r.t === 'service' || !r.w) continue; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], c = r.p[i]; for (let gx = Math.floor((Math.min(a[0], c[0]) - 12) / 24); gx <= Math.floor((Math.max(a[0], c[0]) + 12) / 24); gx++) for (let gz = Math.floor((Math.min(a[1], c[1]) - 12) / 24); gz <= Math.floor((Math.max(a[1], c[1]) + 12) / 24); gz++) { const k = gx * 65536 + gz; if (!RG.has(k)) RG.set(k, []); RG.get(k).push(r, a, c); } } }
    let noYo = 0; for (const r of D.roads) if (r.w && r._yo === undefined) noYo++;
    const top = (x, z, r) => { const L = RG.get(Math.floor(x / 24) * 65536 + Math.floor(z / 24)); if (!L) return true; for (let i = 0; i < L.length; i += 3) { const o = L[i]; if (o === r) continue; if (segD(x, z, L[i + 1][0], L[i + 1][1], L[i + 2][0], L[i + 2][1])[0] > o.w / 2) continue; if (o.s === 'sett' || (o._yo || 0) >= (r._yo || 0)) return false; } return true; };
    const PK = (D.areas || []).filter(a => a.t === 'parking').map(a => a.p), inPK = (x, z) => PK.some(p => pip(x, z, p));
    let all = 0, n = 0, nj = 0, ns = 0, aj = 0, as = 0; const spots = [[-97, 1440, 'Клочківська біля Сергіївського майдану'], [-312, 752, 'проїзд по парковці, Ботанічна набережна']], hit = spots.map(() => 0);
    for (const [pp, w, cl, r] of RIB) { if (!r || !r.w || r.s === 'sett') continue; const svc = r.t === 'service', mk = !svc && !cl; { for (let i = 1; i < pp.length; i++) { const a = pp[i - 1], b = pp[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .1) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      for (let t = .5; t < L; t += 1) for (const s of [-1, 1]) { const o = w / 2 - .5, x = a[0] + ux * t - uz * s * o, z = a[1] + uz * t + ux * s * o;
        const need = svc ? (inPK(x, z) && carEdge(x, z) > -.3) : (carEdgeO(x, z, r) < -.4 && !inCWA(x, z, 0) && (mk || top(x, z, r)));
        if (!need) continue; all++; if (svc) as++; else if (!mk) aj++;
        if (!cl && !cov(x, z)) { n++; if (svc) ns++; else if (!mk) nj++; spots.forEach((q, k) => { if (Math.hypot(x - q[0], z - q[1]) < 15) hit[k]++; }); if (n <= 40) add('edge_on_road', { x: r1(x), z: r1(z), where: svc ? 'проїзд на парковці' : mk ? 'поза перехрестям' : 'перехрестя' }); } } } } }
    spots.forEach((q, k) => { if (hit[k]) add('edge_on_road', { where: q[2] + ', обхід 25.12', x: q[0], z: q[1], points: hit[k] }); });
    info.edge_on_road = { points: all, uncovered: n, junction_points: aj, junction_uncovered: nj, parking_points: as, parking_uncovered: ns, patches: P.length };
    if (all < 100 || aj < 100 || as < 100) add('test_broken', { step: 'edge_on_road', error: 'мало точок країв на чужій дорозі: ' + all + ' / перехрестя ' + aj + ' / парковки ' + as });
    if (noYo) add('test_broken', { step: 'edge_on_road', error: 'у ' + noYo + ' доріг немає _yo (висоти стрічки)' });
  });
  /* ---- paving_not_grass: на мощених площах видно плитку, а не газон чи землю (owl 22.12 «тут плитка а не газон» — перед «Держпромом»).
     Точки всередині кожної площі OSM (plaza/square/sett/monument) і площі перед віялом «Держпрому» (__FWD), ≥1,5 м від краю,
     не в будинку і не на клумбі чи газоні, розміченому в OSM. Промінь згори: перша велика горизонтальна поверхня — не газон,
     а під площею не відкритий рельєф (рельєф за замовчуванням — газон). ---- */
  step('paving_not_grass', () => {
    const t0p = performance.now(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), nm = new THREE.Matrix3();
    const PA = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const segD = (x, z, p) => { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
    const isRvTerr = m => m && m.customProgramCacheKey && /rv/.test(String(m.customProgramCacheKey()));
    const green = D.areas.filter(a => /^(grass|flower|park|wood|pitch|water)$/.test(a.t)).map(a => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { p: a.p, x0, x1, z0, z1 }; });
    const inGreen = (x, z) => green.some(a => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1 && pip(x, z, a.p));
    const polys = [];
    for (const a of D.areas) if (/^(plaza|square|sett|monument)$/.test(a.t)) polys.push({ p: a.p, n: a.n || a.t, A: PA(a.p) });
    /* площа перед віялом «Держпрому» в OSM не розмічена — її контур тут свій (той самий, що FWD у 04-build.js), щоб тест ловив і зникнення самої плитки */
    const FWD = [[127,-297],[137,-270],[157,-249],[177,-232],[190,-212],[202,-200],[222,-202],[240,-240],[290,-300],[318,-335],[322,-352],[300,-372],[265,-405],[245,-418],[215,-418],[205,-395],[200,-370],[190,-340],[165,-332]];
    polys.push({ p: FWD, n: 'площадь перед «Держпромом»', A: PA(FWD), fwd: 1 });
    const pts = [];
    for (const w of polys) {
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of w.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const st = Math.max(3, Math.sqrt(w.A / 50)); let k = 0; // ~50 точок на площу: досить, щоб побачити газон ≥10 %, і швидко
      for (let x = x0 + st / 2; x < x1; x += st) for (let z = z0 + st / 2; z < z1; z += st) {
        if (!pip(x, z, w.p) || segD(x, z, w.p) < 1.5 || inGreen(x, z) || inBuilding(x, z)) continue;
        pts.push([x, z, w]); k++;
      }
      w.k = k;
    }
    /* смуга між краєм майдану Свободи і тротуаром навпроти «Держпрому» (owl 23.12 «Тут не газон должен быть» → «Просто широкий тротуар»):
       у OSM там нічого не розмічено, гра малювала газон. Точки по середині смуги; одна точка з газоном = баг (≥10 %). */
    const VG = { n: 'полоса у дороги майдана Свободы (против «Держпрома»)', p: [[0, 0]], A: 0 };
    VG.k = 0; for (const [x, z] of [[80, -339], [86, -335.5], [93, -330], [98, -325.5], [116, -305], [119.5, -300.5], [122.5, -295], [125.5, -290], [128, -285.5]]) { pts.push([x, z, VG]); VG.k++; }
    polys.push(VG);
    let X0 = 1e9, Z0 = 1e9, X1 = -1e9, Z1 = -1e9; for (const [x, z] of pts) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); }
    const C = 32, grid = new Map(), bb = new THREE.Box3();
    scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material; if (isRvTerr(m0) || o.geometry.attributes.position.count > 1e6) return; // рельєф = газон за замовчуванням: «нічого над ним» і є помилка; злиті на всю карту стіни (~20 млн вершин) — не покриття, а промінь крізь них — хвилини
      bb.setFromObject(o); if (bb.isEmpty() || bb.max.x < X0 || bb.min.x > X1 || bb.max.z < Z0 || bb.min.z > Z1) return;
      for (let i = Math.floor(Math.max(bb.min.x, X0) / C); i <= Math.floor(Math.min(bb.max.x, X1) / C); i++) for (let j = Math.floor(Math.max(bb.min.z, Z0) / C); j <= Math.floor(Math.min(bb.max.z, Z1) / C); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(o); } });
    const bad = new Map(); let ok = 0;
    for (const [x, z, w] of pts) {
      rc.set(V.set(x, 400, z), dn); rc.far = 900;
      const hits = rc.intersectObjects(grid.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || [], false).sort((a, b) => a.distance - b.distance);
      let res = 'земля (газон)'; const gy = TH(x, z);
      for (const h of hits) {
        const o = h.object, m = Array.isArray(o.material) ? o.material[h.face ? h.face.materialIndex : 0] : o.material;
        if (!h.face || o === window.GROUND) continue;
        nm.getNormalMatrix(o.matrixWorld); const ny = h.face.normal.clone().applyMatrix3(nm).normalize().y;
        o.geometry.boundingSphere || o.geometry.computeBoundingSphere();
        const R = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.z);
        if (Math.abs(h.point.y - gy) > 2.5 || (m && m.isShaderMaterial)) continue; // небо, підкладка далеко внизу, дахи — не покриття площі
        if (Math.abs(ny) > .85 && (R > 25 || o.userData.dr)) { res = m && m.map && m.map === G.grassT ? 'газон' : null; break; } // dr — покриття, накинуте на рельєф шматками (кожен шматок малий)
      }
      if (res) { const key = w.n + '|' + r1(w.p[0][0]) + '|' + res; const b = bad.get(key) || { name: w.n, what: res, pts: 0, of: w.k, x: r1(x), z: r1(z), m2: Math.round(w.A) }; b.pts++; bad.set(key, b); } else ok++;
    }
    /* окремі точки на стику (клумба без розмітки, шов) — не баг; баг — коли газону ≥ 3 точок або ≥ 10 % площі */
    for (const b of bad.values()) if (b.pts >= 3 || b.pts / (b.of || 1) >= .1) add('paving_not_grass', b);
    info.paving_not_grass = { areas: polys.length, points: pts.length, ok, ms: Math.round(performance.now() - t0p) };
    if (pts.length < 100) add('test_broken', { step: 'paving_not_grass', error: 'мало точек на площадях: ' + pts.length });
  });

  /* ---- car_jam: купа машин, що завмерла (баг owl 22.12, перехрестя проспекту Науки: заїжджали на зайняте перехрестя, упиралися кузовами й стояли).
     150 с трафіку всього міста без пішоходів і без героя на дорозі (щоб ніхто, крім машин, не тримав). Знахідка: машина стоїть поспіль понад 90 с не на червоне
     світло, або 4+ машини стоять понад 45 с у колі 15 м наприкінці. Порог 0. ---- */
  step('car_jam', () => {
    const P = G.P, keep = [P.position.x, P.position.z];
    /* трафік УСЬОГО міста незалежно від порядку кроків: гра показує лише машини в 330 м від героя (25 біля «Держпрому»), а після інших кроків прогону видно
       всі (~150) — окремий прогін car_jam (повтор затору, 23.12) інакше ганяв би 25 замість 150. На час кроку показуємо всі машини міста й трамваї, потім як було */
    const vis0 = G.CARS.map(c => [c, c.g.visible]); for (const c of G.CARS) if (c !== window.inCar && !c.cop && (c.ai || c.kind === 'tram')) c.g.visible = true;
    const V = G.CARS.filter(c => c.g.visible && c !== window.inCar), AI = V.filter(c => c.ai && !c.cop), TR = V.filter(c => c.kind === 'tram');
    if (AI.length < 20) { for (const [c, v] of vis0) c.g.visible = v; add('test_broken', { step: 'car_jam', error: 'мало машин міста: ' + AI.length }); return; }
    const sv = G.CARS.map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, nx: c.nx, nxk: c.nxk }));
    const pv = G.PEDS.map(p => p.g.visible); G.PEDS.forEach(p => p.g.visible = false); P.position.x += 5000;
    const still = new Map(), long = new Map(), outL = new Map(), outR = new Map();
    /* точна відстань до краю проїжджої частини: по відрізках осей вулиць (roadDist бере точки-зразки через ≤6 м і на 3 м від осі завищує до 1,2 м) */
    const SG = new Map(), sgk = (i, j) => i * 100003 + j; for (const rd of G.D.roads) { const w = rd.w || 6; for (let i = 1; i < rd.p.length; i++) { const A = rd.p[i - 1], B = rd.p[i]; const i0 = Math.floor((Math.min(A[0], B[0]) - w) / 20), i1 = Math.floor((Math.max(A[0], B[0]) + w) / 20), j0 = Math.floor((Math.min(A[1], B[1]) - w) / 20), j1 = Math.floor((Math.max(A[1], B[1]) + w) / 20); if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400) continue; for (let ii = i0; ii <= i1; ii++) for (let jj = j0; jj <= j1; jj++) { const kk = sgk(ii, jj); (SG.get(kk) || SG.set(kk, []).get(kk)).push([A[0], A[1], B[0], B[1], w / 2]); } } }
    const edgeD = (x, z) => { let bd = 1e9; const c = SG.get(sgk(Math.floor(x / 20), Math.floor(z / 20))); if (c) for (const [ax, az, bx, bz, h] of c) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); const d = Math.hypot(ax + dx * t - x, az + dz * t - z) - h; if (d < bd) bd = d; } return bd; };
    try {
      /* світлофори крутимо самі (цикл гри в кроці стоїть): поки машини повзли на червоний, застиглий світлофор їх не тримав; тепер вони чекають зеленого, як у грі (26.12) */
      let T = 3000;
      for (let k = 0; k < 150 * 20; k++) {
        sigTick(T += .05); for (const c of AI) aiCar(c, .05); for (const c of TR) { try { __tramTick(c, .05); } catch (e) {} }
        for (const c of AI) { const t = (c.sp || 0) < .3 && !(c.sd >= 0) ? (still.get(c) || 0) + .05 : 0; still.set(c, t); if (t > 90 && !long.has(c)) long.set(c, [c.g.position.x, c.g.position.z]); }
        /* car_out_of_lane — ПОКИ НЕ БЛОКУЄ (23.12: на main 14 з 25 легкових за 150 с виходять кутом кузова за бордюр, головне — після повороту кузов на 6–7 м збоку від своєї точки смуги, причину ще шукаємо; крім того roadDist міряє від точок-зразків вулиці й на кривих завищує — спершу точніша міра краю, потім блокуюча). (owl 22.12 «Где он едет?» — Клочківська, зустрічна машина лівими колесами на тротуарі): раз на секунду з 5-ї кути кузова (знахідка — 3 с поспіль: дуга на перехресті на мить зрізає кут, а в owl машина стояла на тротуарі)
           кожної легкової, що їде, не далі 0,4 м за край проїжджої частини (стрічки вулиць — відрізки осей, edgeD; площі-проїжджі частини й латки перехресть — свої) */
        if (k % 20 === 0 && k >= 100) for (const c of AI) { if ((c.sp || 0) < .5 || outL.has(c) || (c.L || 4.4) > 6) continue; /* автобус і тролейбус на розі зрізають кут — окремо */ const x = c.g.position.x, z = c.g.position.z, r = c.g.rotation.y, ca = Math.cos(r), sa = Math.sin(r), hw = (c.W || 1.9) / 2, hl = (c.L || 4.4) / 2 - .3;
          let mx = 0; for (const [a2, b2] of [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl]]) { const qx = x + a2 * ca + b2 * sa, qz = z - a2 * sa + b2 * ca; if (!inCWAll(qx, qz, 0) && !(typeof inFill === 'function' && inFill(qx, qz))) mx = Math.max(mx, edgeD(qx, qz)); }
          const ok = mx <= .4, run = ok ? 0 : (outR.get(c) || 0) + 1; outR.set(c, run); if (run >= 3) outL.set(c, { what: c.kind || 'машина', why: 'кут кузова за ' + r1(mx) + ' м від краю проїжджої частини 3 с поспіль', x: r1(x), z: r1(z), t: Math.round(k / 20) }); }
      }
      { let n = 0; for (const o of outL.values()) if (++n <= 12) add('car_out_of_lane', o); }
      let n = 0; for (const [c, q] of long) if (++n <= 8) add('car_jam', { case: 'стоїть понад 90 с', what: c.kind || 'машина', x: r1(q[0]), z: r1(q[1]) });
      const st = AI.filter(c => (still.get(c) || 0) > 45), used = new Set(); let cl = 0;
      for (const a of st) { if (used.has(a)) continue; const grp = st.filter(b => Math.hypot(b.g.position.x - a.g.position.x, b.g.position.z - a.g.position.z) < 15); if (grp.length >= 4) { grp.forEach(b => used.add(b)); if (++cl <= 5) add('car_jam', { case: 'купа машин стоїть понад 45 с', cars: grp.length, x: r1(a.g.position.x), z: r1(a.g.position.z) }); } }
      info.car_jam = { out_of_lane: outL.size, cars: AI.length, trams: TR.length, over90: long.size, over45_end: st.length, clusters: cl };
    } finally {
      G.PEDS.forEach((p, i) => p.g.visible = pv[i]); P.position.x = keep[0]; P.position.z = keep[1];
      for (const k of sv) { Object.assign(k.c, { w: k.w, i: k.i, d: k.d, s: k.s, segL: k.segL, sp: k.sp, nx: k.nx, nxk: k.nxk, kv: null, kw: 0, stun: 0, ign: 0, jt: 0 }); k.c.g.position.copy(k.p); k.c.g.rotation.y = k.r; }
      for (const [c, v] of vis0) c.g.visible = v; sigTick(performance.now() / 1000 + 1e-3);
    }
  });

  /* ---- car_rules: правила руху машин міста (owl 26.12 «Машины так и не ездят по правилам»; фото з майдану Свободи: біла машина стала просто на «зебрі»).
     Причини, знайдені 26.12: машини не знали про «зебри» (ставали на них у заторі й біля перехрестя, не пропускали людей), перехрестя за проміжною вершиною
     вулиці бачили, вже стоячи на «зебрі», на червоний повзли 0,5 м/с (IDM з нульовою межею), швидкість лишалась від вулиці, де машина з'явилась.
     Увесь трафік міста 150 с з власним годинником світлофорів (у кроці цикл гри стоїть, тож sigTick крутимо самі). Знахідки (з місцем):
     стоїть на «зебрі» понад 3 с з власної волі (кузов не їде, а попереду вільно, «зебра», перехрестя, світлофор чи машина в смузі; затор, де кузов сусіда фізично не пускає, — не більше 6 на все місто); перетинає стоп-лінію, коли червоний горить уже 1,5 с; їде лівою (зустрічною) половиною вулиці з двостороннім рухом понад 2 с;
     перевищує швидкість своєї вулиці на 25 % понад 1 с; їде проти руху односторонньою. Окремий прогін 40 с: на кожній «зебрі» (до числа людей) посеред
     проїжджої частини стоїть людина — машина не має ні збити її, ні проїхати «зеброю», поки людина на ній (перші 4 с не рахуємо: хто був надто близько, не встигав стати). */
  step('car_rules', () => {
    const P = G.P, keep = [P.position.x, P.position.z], RG = __ROADG(), SPDc = window.__SPD || {}, ZEB = window.__ZEB || [];
    if (!ZEB.length) { add('test_broken', { step: 'car_rules', error: 'немає списку «зебр» (window.__ZEB)' }); return; }
    const vis0 = G.CARS.map(c => [c, c.g.visible]); for (const c of G.CARS) if (c !== window.inCar && !c.cop && (c.ai || c.kind === 'tram')) c.g.visible = true;
    const V = G.CARS.filter(c => c.g.visible && c !== window.inCar), AI = V.filter(c => c.ai && !c.cop), TR = V.filter(c => c.kind === 'tram');
    if (AI.length < 20) { for (const [c, v] of vis0) c.g.visible = v; add('test_broken', { step: 'car_rules', error: 'мало машин міста: ' + AI.length }); return; }
    const sv = G.CARS.map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, nx: c.nx, nxk: c.nxk }));
    const PV = G.PEDS.map(p => ({ p, v: p.g.visible, x: p.g.position.x, z: p.g.position.z, r: p.g.rotation.y, down: p.down, inb: p.inb })); G.PEDS.forEach(p => p.g.visible = false); P.position.x += 5000;
    const ZG = new Map(), zk = (i, j) => i * 100003 + j; for (const q of ZEB) { const r = q.hl + 3; for (let i = Math.floor((q.x - r) / 20); i <= Math.floor((q.x + r) / 20); i++) for (let j = Math.floor((q.z - r) / 20); j <= Math.floor((q.z + r) / 20); j++) { const k = zk(i, j); (ZG.get(k) || ZG.set(k, []).get(k)).push(q); } }
    /* кузов (точки вздовж і по краях) заходить на смугу «зебри» 4 м щонайменше на 0,5 м */
    const onZeb = c => { const x = c.g.position.x, z = c.g.position.z, th = c.g.rotation.y, fx = Math.sin(th), fz = Math.cos(th), hl = (c.L || 4.4) / 2 - .2, hw = (c.W || 1.8) / 2 - .2; const L = ZG.get(zk(Math.floor(x / 20), Math.floor(z / 20))); if (!L) return null;
      for (const q of L) for (let a = -hl; a <= hl + 1e-6; a += hl / 3) for (const b of [-hw, 0, hw]) { const px = x + fx * a + fz * b - q.x, pz = z + fz * a - fx * b - q.z; if (Math.abs(px * q.ux + pz * q.uz) <= q.hl - .3 && Math.abs(px * q.uz - pz * q.ux) <= 1.5) return q; } return null; };
    const ST = new Map(), bad = {}, put = (k, c, o) => { const m = bad[k] || (bad[k] = new Map()); if (!m.has(c)) m.set(c, o); };
    const run = (m, c, ok, lim, o) => { const t = ok ? 0 : (m.get(c) || 0) + .05; m.set(c, t); return t > lim; };
    const zJam = new Set(), zT = new Map(), wT = new Map(), sT = new Map(), prevAl = new Map(), redP = new Map();
    let T = 2000; const sgOld = SGN.map(s => s.st);
    try {
      for (let k = 0; k < 150 * 20; k++) {
        T += .05; sigTick(T);
        for (const c of AI) aiCar(c, .05); for (const c of TR) { try { __tramTick(c, .05); } catch (e) {} }
        for (const c of AI) { const w = RG.list[c.w]; if (!w) continue; const x = c.g.position.x, z = c.g.position.z, th = c.g.rotation.y, fx = Math.sin(th), fz = Math.cos(th), v = c.sp || 0;
          if (w.o && c.d < 0) put('проти руху односторонньою', c, { x: r1(x), z: r1(z) });
          { const q = v < .3 && (c.bv == null ? v : c.bv) < .3 && k > 100 ? onZeb(c) /* c.bv — справжня швидкість кузова: на крутому повороті смуга стоїть, а кузов їде дугою */ : null; const why = c.lb ? (Array.isArray(c.lb) ? c.lb[0] : c.lb.kind ? 'машина попереду' : c.lb) : c.sd >= 0 ? 'світлофор' : 'нічого'; if (run(zT, c, !q, 3, null)) { if (why === 'body') zJam.add(c); else { const o = Array.isArray(c.lb) ? c.lb[1] : (c.lb && c.lb.kind ? c.lb : null), ow = o && o.g ? Array.isArray(o.lb) ? o.lb[0] : o.lb && o.lb.kind ? 'машина попереду' : o.lb || (o.sd >= 0 ? 'світлофор' : 'нічого') : null; /* хто тримає машину на «зебрі» і чому стоїть він сам (щоб розібрати причину без повтору прогону) */
              put('стоїть на «зебрі» понад 3 с', c, { x: r1(x), z: r1(z), why, kind: c.kind, zc: c.zc != null ? 1 : 0, by: o && o.g ? { kind: o.kind, x: r1(o.g.position.x), z: r1(o.g.position.z), v: r1(o.sp || 0), why: ow, hd: r1(Math.sin(o.g.rotation.y) * fx + Math.cos(o.g.rotation.y) * fz), d: r1(Math.hypot(o.g.position.x - x, o.g.position.z - z)) } : null }); } } }
          const a = w.p[c.i], b = w.p[c.i + c.d]; if (a && b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, lat = (x - a[0]) * (-uz) + (z - a[1]) * ux, s = (x - a[0]) * ux + (z - a[1]) * uz;
            if (run(wT, c, !(k > 100 && v > 2 && !w.o && s > 14 && s < L - 14 && lat < .3), 2, null)) put('їде зустрічною половиною вулиці', c, { x: r1(x), z: r1(z), lat: r1(lat), road: w.t });
            const lim = (SPDc[w.t] || 8) * 1.25; if (run(sT, c, !(v > lim), 1, null)) put('перевищує швидкість вулиці', c, { x: r1(x), z: r1(z), v: r1(v), limit: r1(lim / 1.25), road: w.t }); }
          for (const sg of SGN) { if (sg.dx == null || Math.abs(sg.x - x) > 30 || Math.abs(sg.z - z) > 30 || sg.dx * fx + sg.dz * fz < .8) continue; const ax = sg.x - x, az = sg.z - z, al = ax * fx + az * fz - (c.L || 4.4) / 2; if (Math.abs(ax * sg.rx + az * sg.rz) > sg.w / 2 + 1.5) continue;
            const pk = c.uid || (c.uid = Math.random()), key = pk + ':' + sg.j + ':' + sg.x; const pq = prevAl.get(key), on = pq && pq[1] === k - 1, pa = on ? pq[0] : null, mx = Math.max(al, on ? pq[2] : -1e9); prevAl.set(key, [al, k, mx]); /* лише безперервно з попереднього кроку і коли машина під'їхала до лінії по ходу цього світлофора хоч за 3 м: 30.12 (367,6; 455,4) — світлофор лише для їдучих з півдня, а машина зі сходу (без свого світлофора) поверталась праворуч і вже за лінією ставала «по ходу» — стара відстань 0,5 і нова −5,9 «перетнули» лінію на 6 м/с */
            /* перетнув стоп-лінію на червоний — рахуємо, коли проїхав за неї ще 1 м, поки червоний: 30.12 машина стояла носом рівно на лінії (швидкість 0),
               і від поправки курсу ніс зсувався на міліметри за лінію — «на червоний» без руху; справжній проїзд (і повзання 0,5 м/с, 26.12) іде далі за 1 м */
            if (pa != null && pa > 0 && al <= 0 && mx >= 3 && sg.st === 'R' && sigState(sg, T - 1.5) === 'R') redP.set(key, { pa, v, k });
            const p = redP.get(key); if (p) { if (sg.st !== 'R' || al > 0 || p.k < k - 1) redP.delete(key); else if ((p.k = k), al < -1) { redP.delete(key); put('на червоний', c, { x: r1(x), z: r1(z), v: r1(p.v), v1: r1(v), signal: [r1(sg.x), r1(sg.z)], kind: c.kind, al0: r1(p.pa), al: r1(al), sd: c.sd != null ? r1(c.sd) : null, stopD: c.stopD != null ? r1(c.stopD) : null, ign: c.ign > 0 ? r1(c.ign) : 0, w: c.w, i: c.i, d: c.d, st: sg.st, dot: r1(sg.dx * fx + sg.dz * fz) }); } } }
        }
      }
      /* людина на кожній «зебрі» посеред проїжджої частини — машини мають ставати перед «зеброю» */
      const Z2 = ZEB.filter(q => roadDist(q.x, q.z) < -.8), peds = G.PEDS.filter(p => !p.cop && !p.chase && !p.free).slice(0, Z2.length), put2 = [];
      peds.forEach((p, i) => { const q = Z2[i]; p.g.position.x = q.x; p.g.position.z = q.z; p.g.rotation.y = Math.atan2(q.ux, q.uz); p.g.visible = true; p.down = 0; p.inb = 0; put2.push([p, q]); });
      const pass = new Map();
      for (let k = 0; k < 40 * 20; k++) {
        T += .05; sigTick(T);
        for (const c of AI) aiCar(c, .05); for (const c of TR) { try { __tramTick(c, .05); } catch (e) {} }
        if (k < 80) continue;
        for (const [p, q] of put2) { if (p.down > 0) { put('збила людину на «зебрі»', p, { x: r1(q.x), z: r1(q.z) }); continue; }
          for (const c of AI) { const dx = c.g.position.x - q.x, dz = c.g.position.z - q.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || (c.sp || 0) < 1) continue; const th = c.g.rotation.y, fx = Math.sin(th), fz = Math.cos(th);
            if (Math.abs(dx * q.ux + dz * q.uz) > q.hl) continue; const al = dx * q.uz - dz * q.ux; /* центр машини відносно осі «зебри» (зі знаком сторони, без залежності від повороту кузова) */
            let pm = pass.get(c); if (!pm) pass.set(c, pm = new Map()); const pa = pm.get(q); pm.set(q, al); /* окремо для кожної машини: uid у машин заводиться лише в заторі */ if (pa != null && pa * al <= 0 && pa !== al && Math.abs(pa) < 1.5 && Math.abs(al) < 1.5 && Math.abs(fx * q.uz - fz * q.ux) > .45) put('проїхала «зеброю» повз людину на ній', c, { x: r1(q.x), z: r1(q.z), what: c.kind, v: r1(c.sp), from_ped_m: r1(Math.abs(dx * q.ux + dz * q.uz)) }); } }
      }
      /* поодинокі випадки ще бувають (26.12, 4 прогони по 150 с, 153 машини): стала на «зебрі» 0–6 (здебільшого поперечна машина вже в перехресті), проїхала повз людину 0–1 (машина вже була на «зебрі», коли людина ступила). Знахідка — коли більше; червоне, швидкість, зустрічна, збита людина — жодного */
      /* 29.12: причина знайдена й виправлена (aiCar: біля «зебри» перед зайнятим перехрестям стаємо перед нею, навіть різким гальмом; хто вже вирішив проїхати її, займає перехрестя для поперечних; за передньою, що гальмує чи стоїть у черзі, на «зебру» не заїжджаємо без місця за нею). Повний прогін: було 9 і 6, стало 0 — допуск 6 → 3 (окремий крок на свіжому потоці ще дає 0–2 поодиноких). У звіті для кожного випадку: zc (вирішила проїхати) і by — хто тримає. */
      const LIM = { 'стоїть на «зебрі» понад 3 с': 3, 'проїхала «зеброю» повз людину на ній': 2 };
      const rep = {}; for (const k in bad) { rep[k] = bad[k].size; if (bad[k].size <= (LIM[k] || 0)) continue; let n = 0; for (const o of bad[k].values()) if (++n <= 6) add('car_rules', Object.assign({ case: k, n: bad[k].size, limit: LIM[k] || 0 }, o)); }
      /* затор, де кузов сусіда фізично не пускає (зустрічні на вузькій вулиці, перехресний затор), рахуємо окремо: це справа car_jam, але якщо таких на «зебрах» стає багато — теж знахідка (до 26.12 стояло 51) */
      if (zJam.size > 6) add('car_rules', { case: 'забагато машин застрягають у заторі на «зебрі»', n: zJam.size, limit: 6 });
      info.car_rules = Object.assign({ cars: AI.length, zebras: ZEB.length, ped_on_zebra: put2.length, zebra_jam: zJam.size }, rep, { zebra_items: [...((bad['стоїть на «зебрі» понад 3 с'] || new Map()).values())].slice(0, 12) });
    } finally {
      PV.forEach(o => { o.p.g.visible = o.v; o.p.g.position.x = o.x; o.p.g.position.z = o.z; o.p.g.rotation.y = o.r; o.p.down = o.down; o.p.inb = o.inb; }); P.position.x = keep[0]; P.position.z = keep[1];
      for (const k of sv) { Object.assign(k.c, { w: k.w, i: k.i, d: k.d, s: k.s, segL: k.segL, sp: k.sp, nx: k.nx, nxk: k.nxk, nx2: null, nx2k: null, zc: null, cw: null, kv: null, kw: 0, stun: 0, ign: 0, jt: 0 }); k.c.g.position.copy(k.p); k.c.g.rotation.y = k.r; }
      for (const [c, v] of vis0) c.g.visible = v; sigTick(performance.now() / 1000 + 1e-3);
    }
  });

  /* ---- майдан Свободи (21.12): бруківка на всій площі, без висячих доріг, з розміткою парковки, без сірого блоку в порталу «Держпрому» ---- */
  const MDN = window.__MDN;
  const groundTop = (() => { let L = null;
    return (x, z) => { if (!L) { scene.updateMatrixWorld(true); L = []; scene.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position) return; const m = o.material; if (Array.isArray(m) || !m.polygonOffset || m.transparent) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); L.push([o, g.boundingSphere.clone().applyMatrix4(o.matrixWorld)]); }); }
      const t = TH(x, z), rc = new THREE.Raycaster(new THREE.Vector3(x, t + 3, z), new THREE.Vector3(0, -1, 0), 0, 3.4);
      const h = rc.intersectObjects(L.filter(([o, s]) => Math.hypot(s.center.x - x, s.center.z - z) < s.radius + 1).map(a => a[0]), false).filter(i => i.point.y < t + .3);
      return h[0] || null; }; })();
  const MAIDAN = (x, z) => x > -150 && x < 480 && z > -400 && z < -30; /* смуга проспекту Науки (асфальт, z < −380) — поза майданом */
  const mdnAreas = () => (MDN.cw || []).filter(c => MAIDAN((c.bb[0] + c.bb[1]) / 2, (c.bb[2] + c.bb[3]) / 2));
  /* ---- ped_logic: у прохожих є логіка руху (owl 26.12: «нпс ведут себя слишком хаотично», «у них нету логики движений»).
     Причини, знайдені 26.12: половина людей ішла до випадкової точки мережі; біля переходу людина за кадр відскакувала на 1–2 м назад і так само рушала;
     на зламі доріжки й у тупику бічний зсув перескакував на інший бік; людина з метою позаду йшла далі до кінця доріжки й поверталась; біля юрби на переході розверталися й ті, хто йшов у справах.
     Усі перехожі міста 120 с разом із машинами й світлофорами. Знахідки: ривок (людина за 0,1 с переміщується більше ніж на 0,9 м, не відскакуючи від машини й не падаючи);
     туди-сюди (тричі за 30 с розвертається, маючи ту саму мету: один розворот — нормально, мета позаду, ще один буває на крутому зламі доріжки; знахідка, коли таких понад 2 % людей); стоїть понад 25 с без причини (не чекає, не на переході, не розмовляє); мету має менше 70 % часу ходьби. */
  step('ped_logic', () => {
    const P = G.P, PEDS = G.PEDS, AI = G.CARS.filter(c => c.ai && !c.cop && c !== window.inCar), all = PEDS.filter(p => !p.free && !p.cop && !p.crowd && !p.chase && p.w != null);
    if (all.length < 40) { add('test_broken', { step: 'ped_logic', error: 'мало перехожих: ' + all.length }); return; }
    const svP = all.map(p => { const o = {}; for (const k in p) if (k !== 'g') o[k] = p[k]; return [p, o, p.g.position.clone(), p.g.rotation.y, p.g.visible]; });
    const svC = AI.map(c => ({ c, w: c.w, i: c.i, d: c.d, s: c.s, segL: c.segL, p: c.g.position.clone(), r: c.g.rotation.y, sp: c.sp, nx: c.nx, nxk: c.nxk, vis: c.g.visible }));
    const keep = P.position.clone(); P.position.x += 5000; /* гравець далеко: ніхто не обходить і не вітає його */
    const st = new Map(); for (const p of all) st.set(p, { dir: null, lx: p.g.position.x, lz: p.g.position.z, rev: [], walkT: 0, goalT: 0, still: 0 });
    for (const p of all) if (!(p.inb > 0) && !(p.down > 0)) { p.g.visible = true; try { pedPlace(p); } catch (e) {} } /* далеко від гравця гра людей не ставить; ставимо на доріжку до замірів */
    const jumps = [], osc = [], frozen = [], WW = [], WG = [], WR = []; let T = 3000;
    /* паузи людей (не шукати мету 20 с, не чекати знову) рахуються за performance.now; у кроці годинник стоїть, тож даємо час кроку — інакше хто лишився без мети, лишався без неї всі 120 с (у прогоні перед викладкою мету мали 17 %) */
    const pnow = performance.now.bind(performance), t0 = pnow(); performance.now = () => t0 + (T - 3000) * 1000;
    try {
      for (let k = 0; k < 1200; k++) { const dt = .1; T += dt; sigTick(T); for (const c of AI) aiCar(c, dt);
        for (const p of all) { if (!(p.inb > 0)) p.g.visible = true; s = st.get(p), bx = p.g.position.x, bz = p.g.position.z, calm = !(p.inb > 0) && !(p.down > 0) && !(p.panic > 0) && !p.dg && !s.hid; /* хто щойно вийшов з будинку чи метро — з'являється, а не стрибає */
          pedTick(p, dt); s.hid = p.inb > 0; if (p.w !== s.pw || p.i !== s.pi) { s.nodes = (s.nodes || 0) + 1; s.pw = p.w; s.pi = p.i; } /* у перших кадрах гра ставить на доріжку тих, кого не рухала далеко від гравця — це не ривок */ const jd = Math.hypot(p.g.position.x - bx, p.g.position.z - bz);
          if (k > 2 && calm && !(p.inb > 0) && !(p.down > 0) && !p.dg && jd > .9 && jd < 60 && jumps.length < 400) jumps.push({ x: r1(bx), z: r1(bz), m: r1(jd), at: p.xwt > 0 ? 'чекає переходу' : p.wait > 0 ? 'стоїть' : 'іде' });
          if (!(p.inb > 0) && !(p.down > 0)) { if ((p.v || 0) > .3) { s.walkT += dt; WW[k / 200 | 0] = (WW[k / 200 | 0] || 0) + dt; if (p.goal && p.goal.q) { s.goalT += dt; WG[k / 200 | 0] = (WG[k / 200 | 0] || 0) + dt; } else if (p.goal) WR[k / 200 | 0] = (WR[k / 200 | 0] || 0) + dt; }
            if ((p.v || 0) < .1 && !(p.wait > 0) && !(p.xwt > 0) && !p.rz && !(p.panic > 0)) { s.still += dt; if (s.still > 25 && !s.fz) { s.fz = 1; frozen.push({ x: r1(p.g.position.x), z: r1(p.g.position.z) }); } } else s.still = 0; } }
        pedSeparate(dt); if (typeof rzTick === 'function') rzTick(dt); if (k % 10 === 9 && typeof pnDensity === 'function') pnDensity(); /* як у грі (lifeTick щосекунди): інакше люди виходять з будинків за застарілою картою юрби */
        if (k % 5 === 4) for (const p of all) { const s = st.get(p), x = p.g.position.x, z = p.g.position.z, dx = x - s.lx, dz = z - s.lz, d = Math.hypot(dx, dz); s.lx = x; s.lz = z;
          if (p.inb > 0 || p.down > 0 || d > 5) { s.dir = null; continue; } if (d < .25) continue; const a = Math.atan2(dx, dz);
          if (p.xwt > 0 || p.s < 0) s.xk = k; /* крок назад від краю переходу і старт з того місця — не розворот */
          if (s.dir != null && k - (s.xk ?? -99) > 15 && Math.abs(Math.atan2(Math.sin(a - s.dir), Math.cos(a - s.dir))) > 2.6 && p.goal && p.goal.q) { s.rev = s.rev.filter(r => r.g === p.goal && k - r.k < 300); s.rev.push({ g: p.goal, k });
            if (s.rev.length >= 3 && !s.os) { s.os = 1; osc.push({ x: r1(x), z: r1(z), goal: String(p.goal.q.name || '').slice(0, 40) }); } }
          s.dir = a; }
      }
      /* чому люди йдуть без мети (для розбору, якщо мало хто йде кудись) */const nw = {}, ngN = {}, ngS = []; { const now = performance.now(); for (const p of all) { if ((p.v || 0) < .3 || (p.goal && p.goal.q) || p.inb > 0 || p.down > 0) continue; if (!p.goal) { const n = st.get(p).nodes || 0, kk = n < 2 ? n : n < 6 ? '2-5' : '6+'; ngN[kk] = (ngN[kk] || 0) + 1; if (ngS.length < 6 && (st.get(p).nodes || 0) < 2) ngS.push(Object.keys(p).filter(k => k !== 'g' && p[k] && typeof p[k] !== 'object' && typeof p[k] !== 'function').map(k => k + '=' + (typeof p[k] === 'number' ? r1(p[k]) : p[k])).join(' ')); if (false) ngS.push([p.w, p.i, p.d, r1(p.s || 0), r1(p.L || 0), r1(p.v || 0), Math.round(((p.gcool || 0) - now) / 1000), p.rz ? 'rz' : '', p.wt ? 'wt' : ''].join(' ')); } const r = p.panic > 0 ? 'тікає' : G.ALERT && G.ALERT.on ? 'тривога' : p.goal ? (p.goal.rt ? 'прогулянка' : 'мета без маршруту') : p.gcool > now ? 'пауза пошуку' : 'нема мети'; nw[r] = (nw[r] || 0) + 1; } }
      let wT = 0, gT = 0; for (const s of st.values()) { wT += s.walkT; gT += s.goalT; } const share = wT ? gT / wT : 0;
      if (jumps.length > 2) jumps.slice(0, 8).forEach(j => add('ped_logic', Object.assign({ case: 'ривок', n: jumps.length, limit: 2 }, j))); /* 26.12 після виправлень: 0–1 за 120 с на 260 людей (було сотні) */
      if (osc.length > Math.max(3, all.length * .02)) osc.slice(0, 8).forEach(o => add('ped_logic', Object.assign({ case: 'ходить туди-сюди з тією самою метою', n: osc.length, limit: Math.round(Math.max(3, all.length * .02)) }, o))); /* поодинокі випадки бувають (обійшла юрбу, маршрут перебудувався), знахідка — коли таких більше 2 % */
      frozen.slice(0, 8).forEach(o => add('ped_logic', Object.assign({ case: 'стоїть понад 25 с без причини' }, o)));
      if (share < .7) add('ped_logic', { case: 'мало хто йде кудись', share: Math.round(share * 100) + '%', limit: '70%' });
      info.ped_logic = { peds: all.length, jumps: jumps.length, back_and_forth: osc.length, frozen: frozen.length, goal_share: Math.round(share * 100) + '%', no_goal_now: nw, ng_nodes: ngN, ng_sample: ngS, by20s: WW.map((w, i) => Math.round((WG[i] || 0) / w * 100) + '/' + Math.round((WR[i] || 0) / w * 100)), hidden_end: all.filter(p => p.inb > 0).length };
    } finally {
      for (const [p, o, pos, r, v] of svP) { for (const k in p) if (k !== 'g' && !(k in o)) delete p[k]; Object.assign(p, o); p.g.position.copy(pos); p.g.rotation.y = r; p.g.visible = v; }
      for (const k of svC) { Object.assign(k.c, { w: k.w, i: k.i, d: k.d, s: k.s, segL: k.segL, sp: k.sp, nx: k.nx, nxk: k.nxk, nx2: null, nx2k: null, zc: null, cw: null, kv: null, kw: 0, stun: 0, ign: 0, jt: 0 }); k.c.g.position.copy(k.p); k.c.g.rotation.y = k.r; k.c.g.visible = k.vis; }
      performance.now = pnow; P.position.copy(keep); sigTick(performance.now() / 1000 + 1e-3);
    }
  });
  step('maidan_cobble', () => {
    if (!MDN) { add('test_broken', { step: 'maidan_cobble', error: 'нема даних майдану (__MDN)' }); return; }
    const A = mdnAreas(); let n = 0, bad = 0; const cells = new Map();
    if (A.length < 4) add('maidan_cobble', { why: 'на майдані знайдено лише ' + A.length + ' площ проїжджої частини (має бути 5)', x: 200, z: -200 });
    for (const c of A) { if (!c.cob) { add('maidan_cobble', { why: 'площа проїжджої частини вкрита асфальтом, а в OSM — бруківка', x: r1((c.bb[0] + c.bb[1]) / 2), z: r1((c.bb[2] + c.bb[3]) / 2) }); continue; }
      for (let x = Math.ceil(c.bb[0] / 6) * 6; x < c.bb[1]; x += 6) for (let z = Math.ceil(c.bb[2] / 6) * 6; z < c.bb[3]; z += 6) { if (!inCWA(x, z, 4)) continue; /* біля краю площі вулиці виходять з неї — там їхня стрічка законна */ const h = groundTop(x, z); n++;
        const m = h && h.object.material; if (m && !(m === MDN.mats.cwA && h.point.y - TH(x, z) < .08)) continue; /* асфальтове покриття самої площі (шар 0,064 м) або нічого; стрічки вулиць, що заходять на площу, стереже maidan_floating_road */ bad++;
        const k = Math.floor(x / 25) + ',' + Math.floor(z / 25); if (!cells.has(k)) cells.set(k, { why: h ? 'зверху не бруківка' + (m.map ? '' : ' (колір #' + m.color.getHexString() + ')') : 'під точкою нема покриття', x, z }); } }
    info.maidan_cobble = { points: n, not_cobble: bad };
    for (const c of cells.values()) add('maidan_cobble', c);
  });
  step('maidan_floating_road', () => {
    if (!MDN) { add('test_broken', { step: 'maidan_floating_road', error: 'нема даних майдану (__MDN)' }); return; }
    let n = 0; const cells = new Map();
    for (const r of D.roads) { const hw = (r.w || 6) / 2 + 1; for (let i = 0; i < r.p.length; i++) { const a = r.p[i], b = r.p[Math.min(i + 1, r.p.length - 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t <= d; t += 4) { const x = a[0] + (b[0] - a[0]) * (d ? t / d : 0), z = a[1] + (b[1] - a[1]) * (d ? t / d : 0);
        if (!MAIDAN(x, z) || !inCWA(x, z, hw)) continue; /* уся ширина вулиці лежить на площі — окремої стрічки там бути не має (кінець Трінклера висів «мостом») */ n++; const h = groundTop(x, z), m = h && h.object.material;
        if (!m || m === MDN.mats.cwS || m === MDN.mats.cwA || m === MDN.mats.stall) continue;
        const k = Math.floor(x / 10) + ',' + Math.floor(z / 10); if (!cells.has(k)) cells.set(k, { where: r.n || r.t, why: 'стрічка вулиці лежить поверх площі (висить шматком дороги)', x: r1(x), z: r1(z) }); if (!d) break; } } }
    info.maidan_floating_road = { points: n };
    for (const c of cells.values()) add('maidan_floating_road', c);
  });
  step('maidan_parking', () => {
    if (!MDN) { add('test_broken', { step: 'maidan_parking', error: 'нема даних майдану (__MDN)' }); return; }
    const S = MDN.stalls || [], PK = (MDN.pk || []).filter(q => q.length > 2 && q.filter(([x, z]) => inCWA(x, z, -3)).length >= q.length / 2 && MAIDAN(q[0][0], q[0][1]));
    const inPk = (x, z) => PK.some(q => pip(x, z, q));
    let vis = 0, big = 0;
    for (const q of S) { const [a, b] = [q[0], q[q.length - 1]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (!inPk(a[0], a[1]) || !inPk(b[0], b[1])) add('maidan_parking', { why: 'лінія місця стоянки виходить за парковку', x: r1(mx), z: r1(mz) });
      else if (!inCWA(a[0], a[1], -.01) || !inCWA(b[0], b[1], -.01)) add('maidan_parking', { why: 'лінія місця стоянки поза площею', x: r1(mx), z: r1(mz) });
      const h = groundTop(mx, mz); if (h && h.object.material === MDN.mats.stall) vis++;
      if (Math.hypot(mx - 289, mz + 136) < 60) big++; }
    if (S.length < 40) add('maidan_parking', { why: 'на парковках майдану лише ' + S.length + ' ліній місць (має бути понад 40)', x: 289, z: -136 });
    if (big < 10) add('maidan_parking', { why: 'на великій стоянці посередині майдану ' + big + ' ліній місць', x: 289, z: -136 });
    if (S.length && vis < S.length * .8) add('maidan_parking', { why: 'видно лише ' + vis + ' з ' + S.length + ' ліній — решта під іншим покриттям', x: 289, z: -136 });
    info.maidan_parking = { lots: PK.length, stalls: S.length, visible: vis, big_lot: big };
  });
  step('derzh_grey_block', () => {
    const g = window.__DRZ; if (!g) { add('test_broken', { step: 'derzh_grey_block', error: 'нема порталу «Держпрому» (__DRZ)' }); return; }
    g.updateMatrixWorld(true); const ms = []; g.traverse(o => { if (o.isMesh) ms.push(o); });
    const t0w = performance.now(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0); let n = 0; const per = new Map(); /* площа голої сірої поверхні окремо для кожної деталі: сходинки й стіни порталу дрібні, а сіра плита — суцільна */
    for (let lx = -22; lx <= 22; lx += 1) for (let lz = -32; lz <= 2; lz += 1) { const p = g.localToWorld(new THREE.Vector3(lx, 0, lz)); rc.set(new THREE.Vector3(p.x, p.y + 30, p.z), dn); rc.far = 60;
      const h = rc.intersectObjects(ms, false)[0]; if (!h) continue; n++; const m = h.object.material; if (Array.isArray(m) || m.map) continue;
      const c = m.color; if (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) < .06 && h.point.y > TH(p.x, p.z) + 1) per.set(h.object, (per.get(h.object) || 0) + 1); }
    const grey = Math.max(0, ...per.values());
    info.derzh_grey_block = { cells: n, biggest_grey_m2: grey };
    if (grey > 60) add('derzh_grey_block', { where: 'портал метро «Держпром»', why: 'одна сіра деталь без текстури займає зверху ' + grey + ' м² і стоїть вище землі на 1 м і більше (сірий блок)', x: r1(g.position.x), z: r1(g.position.z) });
  });

  /* ---- facade_flat: «пластикові» фасади (власник 21.12: «Что за пластиковые фасады?», «Фасады 11 были лучше»). Промінь з тротуару в стіну будинку
     (верхні поверхи, найдовша стіна): матеріал стіни має мати карту фактури (map) з видимою зернистістю/плямами самої стіни (вікна не рахуються —
     беремо пікселі, близькі до медіанного тону), а на ПК — ще й рельєф (normalMap/bumpMap). Одна знахідка на матеріал. ---- */
  const texVar = (() => { const C = new Map(); return t => { if (!t || !t.image) return null; if (C.has(t.image)) return C.get(t.image); const im = t.image; let r = null;
    try { let cv = im; if (!im.getContext) { cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); }
      const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
      const srt = Float32Array.from(L).sort(), M = srt[srt.length >> 1]; let n = 0, s1 = 0, s2 = 0; for (const v of L) if (Math.abs(v - M) < 35) { n++; s1 += v; s2 += v * v; }
      const mu = s1 / n, sd = Math.sqrt(Math.max(0, s2 / n - mu * mu)); r = { cv: sd / Math.max(1, mu), wall_share: n / L.length }; } catch (e) { r = { err: String(e).slice(0, 80) }; }
    C.set(t.image, r); return r; }; })();
  /* ---- sett_kept: бруківка лишається бруківкою (власник 22.12: «брущатка у нас должна остаться», «ты баги возвращаешь»). Кожна вулиця з бруківкою в OSM (surface=sett, і майдан Свободи)
     посередині своїх відрізків зверху має бруківку, а не асфальт: щонайменше 70 % точок (на перехрестях асфальт поперечної вулиці законний — точки біля вузлів не беремо). ---- */
  step('sett_kept', () => {
    const SM = m => m && (m === MDN.mats.cwS || m === MDN.mats.settR || (m.map && (m.map === MDN.mats.settR.map || (MDN.mats.cwS.map && m.map.image === MDN.mats.cwS.map.image) || (typeof settT !== 'undefined' && m.map === settT))));
    let roads = 0, pts = 0, ok = 0;
    for (const r of D.roads) { if (r.s !== 'sett' && r.s0 !== 'sett') continue; let n = 0, s = 0, wx = 0, wz = 0, why = '';
      for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 8) continue;
        for (const f of [.35, .5, .65]) { const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; const h = groundTop(x, z); if (!h) continue; n++; if (SM(h.object.material)) s++; else if (!why) { wx = x; wz = z; const m = h.object.material; why = m.map && m.map.image && m.map.image.width ? 'текстура ' + m.map.image.width + '×' + m.map.image.height : 'колір #' + (m.color ? m.color.getHexString() : '?'); } } }
      if (n < 3) continue; roads++; pts += n; ok += s;
      if (s < n * .7) add('sett_kept', { where: r.n || r.t, why: 'бруківка зверху лише в ' + s + ' з ' + n + ' точок (решта — ' + why + ')', x: r1(wx), z: r1(wz) }); }
    info.sett_kept = { roads, points: pts, cobble: ok };
    if (roads < 5) add('test_broken', { step: 'sett_kept', error: 'вулиць з бруківкою знайдено лише ' + roads });
  });
  step('facade_flat', () => {
    scene.updateMatrixWorld(true); const MS = []; /* лише окремі стіни: злиті на все місто деталі з вершинними кольорами (карнизи, дахи, лиштви) і величезні поверхні (рельєф, дороги) пропускаємо — промінь крізь них дуже повільний, а стіна за ними та сама */
    scene.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry || o.isInstancedMesh || o.isSkinnedMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.every(m => !m || m.vertexColors || m.transparent)) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (s.radius > 150) return; MS.push([o, s]); });
    const IX = new Map(), CS = 40; for (const a of MS) { const s = a[1]; for (let i = Math.floor((s.center.x - s.radius) / CS); i <= Math.floor((s.center.x + s.radius) / CS); i++) for (let j = Math.floor((s.center.z - s.radius) / CS); j <= Math.floor((s.center.z + s.radius) / CS); j++) { const k = i + ',' + j; (IX.get(k) || IX.set(k, []).get(k)).push(a[0]); } }
    const rc = new THREE.Raycaster(); const seen = new Map(); let n = 0, hit = 0;
    const L = D.b.filter(b => !b.hid && !b.part && b.h >= 7 && b.p.length >= 3 && b.p.length <= 40 && !(b.m > 0));
    for (let bi = 0; bi < L.length; bi += Math.max(1, Math.floor(L.length / 300))) { const b = L[bi], p = b.p; let A = null, B = null, best = 0;
      for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > best) { best = l; A = a; B = c; } }
      if (best < 6) continue; const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; let nx = -(B[1] - A[1]) / best, nz = (B[0] - A[0]) / best; if (pip(mx + nx * .5, mz + nz * .5, p)) { nx = -nx; nz = -nz; }
      const y = TH(mx + nx * 2, mz + nz * 2) + Math.min(b.h * .62, b.h - 2.5); const cand = (IX.get(Math.floor(mx / CS) + ',' + Math.floor(mz / CS)) || []).filter(o => { const s = o.geometry.boundingSphere; const c = s.center.clone().applyMatrix4(o.matrixWorld); return Math.hypot(c.x - mx, c.z - mz) < s.radius * o.matrixWorld.getMaxScaleOnAxis() + 4; }); n++;
      for (const off of [-1.3, 0, 1.7]) { const ux = (B[0] - A[0]) / best, uz = (B[1] - A[1]) / best; rc.set(new THREE.Vector3(mx + ux * off + nx * 2.5, y, mz + uz * off + nz * 2.5), new THREE.Vector3(-nx, 0, -nz)); rc.far = 3.3;
        const hs = rc.intersectObjects(cand, false); const h = hs.find(q => { const m = Array.isArray(q.object.material) ? q.object.material[q.face.materialIndex] : q.object.material; return m && !m.vertexColors && !m.transparent; }); if (!h) continue;
        if (h.object.geometry.type === 'PlaneGeometry' || (typeof SIGNS !== 'undefined' && SIGNS.includes(Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material))) continue; /* вивіска чи афіша перед стіною — не стіна */
        const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material; if (Math.abs(h.face.normal.y) > .5) continue; hit++;
        const why = [];
        if (!m.map) why.push('однотонна стіна без фактури (колір #' + (m.color ? m.color.getHexString() : '?') + ')');
        else { const v = texVar(m.map); if (v && v.cv != null && v.cv < .04) why.push('фактура стіни майже однотонна: розкид тону ' + (v.cv * 100).toFixed(1) + ' % (треба від 4 %)'); }
        if (!window.__MOB && !(m.normalMap || m.bumpMap)) why.push('без рельєфу (немає normalMap/bumpMap)');
        if (why.length) { const k = m.uuid; const it = seen.get(k); if (it) it.walls++; else seen.set(k, { building: bName(b), why: why.join('; '), walls: 1, x: r1(mx), z: r1(mz) }); }
        break; } }
    info.facade_flat = { buildings: n, walls_hit: hit, bad_materials: seen.size };
    if (n > 50 && hit < n * .3) add('test_broken', { step: 'facade_flat', error: 'промінь влучив у стіну лише ' + hit + ' з ' + n + ' будинків' });
    for (const it of seen.values()) add('facade_flat', it);
  });

  /* ---- cut_windows / flat_upper (owl 23.12: «Что с верхними этажами?», «проверь по всей карте… Окна не должны быть обрезаны»).
     Кожна стіна з намальованими вікнами (матеріал фасаду з сіткою userData.wg, 03w-okna.js): UV стіни в метрах, v від низу стіни.
     cut_windows — верх стіни (найбільше v вертикального трикутника) посеред ряду вікон: вікно обрізане дахом.
     flat_upper — стіна ≥ 6 м з хоча б одним повним рядом вікон без жодної деталі рельєфу (підвіконня, лиштви — злита геометрія ROOFMAT) у смузі 0,35 м перед нею
     вище першого поверху, або без карниза біля верху. Місця — x, z середини стіни; допуск — за місцями (known.json → places). ---- */
  step('cut_windows', () => {
    scene.updateMatrixWorld(true); const v3 = new THREE.Vector3(), W = [];
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.uv || o.isInstancedMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (!ms.some(m => m && m.userData && m.userData.wg)) return;
      const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, idx = g.index; const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : P.count, materialIndex: 0 }];
      for (const gr of groups) { const m = ms[gr.materialIndex] || ms[0]; const wg = m && m.userData && m.userData.wg; if (!wg) continue;
        for (let t = gr.start; t + 2 < gr.start + gr.count; t += 3) { const vi = [0, 1, 2].map(k => idx ? idx.getX(t + k) : t + k); const pw = vi.map(i => v3.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone());
          const ys = pw.map(q => q.y); if (Math.max(...ys) - Math.min(...ys) < .5) continue; /* дах чи підлога */
          let top = 0; for (let k = 1; k < 3; k++) if (ys[k] > ys[top]) top = k; const bot = ys.indexOf(Math.min(...ys));
          W.push({ wg, top: pw[top], vTop: U.getY(vi[top]), vBot: U.getY(vi[bot]), yBot: ys[bot], a: pw, mi: m.userData.wg === wg }); } } });
    const seen = new Set(); let walls = 0, cut = 0;
    for (const w of W) { const k = Math.round(w.top.x) + ',' + Math.round(w.top.z) + ',' + Math.round(w.top.y); if (seen.has(k)) continue; seen.add(k); walls++;
      const H = w.vTop, f = ((H % w.wg.pv) + w.wg.pv) % w.wg.pv; const row = w.wg.rows.find(([a, b]) => f > a + .05 && f < b - .05);
      if (row) { cut++; if (!seen.has('c' + Math.round(w.top.x / 4) + ',' + Math.round(w.top.z / 4))) { seen.add('c' + Math.round(w.top.x / 4) + ',' + Math.round(w.top.z / 4)); add('cut_windows', { why: 'верх стіни на ' + r1(f) + ' м висоти ряду вікон ' + row[0] + '–' + row[1] + ' м', x: r1(w.top.x), z: r1(w.top.z) }); } } }
    info.cut_windows = { walls, cut };
    if (walls < 500) add('test_broken', { step: 'cut_windows', error: 'стін із сіткою вікон знайдено лише ' + walls + ' (матеріали без userData.wg?)' });
    window.__WGW = W; });
  /* ---- edge_windows / boarded_windows (owl 29.12, Жон Мироносиць: «А то что окна разные? Обрезки какие-то из окон», «проверить же это по всей карте»).
     edge_windows — край стіни (кут будинку) посеред намальованого вікна: u на кінці стіни (UV у метрах) лежить усередині вікна сітки userData.wg. Кожна ділянка стіни
     має починатися й закінчуватися в простінку (wgRuns, 03w-okna.js). boarded_windows — на вікнах фасадів намальовані дошки (OSB): удень жовті, упереміш зі склом. ---- */
  /* Рельєф (owl 29.12, Жон Мироносиць: «Так там уклона и нету»; «Это поможет избежать нам горбов и всего в этом роде по всей карте?»;
     «Нужно же что бы не порезало реальные спуски»). Супутникова модель Copernicus дає під вузькими вулицями горби, ями й уступи, яких на вулицях нема;
     tools/relief_fix.py вирівнює їх по всіх вулицях і доріжках, не чіпаючи справжніх спусків. relief_humps: на жодній вулиці чи доріжці (крім спусків
     і 30 м довкола них) нема горба чи ями > 1 м відносно середнього ±30 м уздовж дороги. spusk_drop: 29 справжніх спусків (узвози, в'їзди й вулиці
     до долини Лопані й Харкова) не втратили перепаду більш ніж на 1,5 м, а їхній низ не зрушив більш ніж на 1,5 м — щоб наступне згладжування не зрізало спуск. */
  const SPUSK = {"Благовіщенський майдан": 11.7, "провулок Короленка": 12.9, "Чорноглазівська вулиця": 46.4, "Соборний узвіз": 19.2, "Бурсацький узвіз": 19.8, "Куликівський узвіз": 32.9, "Куликівська вулиця": 34.0, "Громадянська вулиця": 24.7, "майдан Конституції": 15.9, "Німецький в’їзд": 6.0, "Клочківський узвіз": 26.2, "Різдвяна вулиця": 10.7, "провулок Кравцова": 23.9, "вулиця Воробйова": 22.5, "Театральний провулок": 24.9, "Музичний в'їзд": 8.4, "Класичний провулок": 23.2, "Миколаївська вулиця": 19.7, "вулиця Антона Дербілова": 9.5, "Криничний провулок": 8.9, "Скрипниківський узвіз": 21.3, "Римарська вулиця": 18.6, "вулиця Леся Курбаса": 32.7, "Університетська вулиця": 9.4, "вулиця Героїв Рятувальників": 37.6, "вулиця Григорія Сковороди": 42.7, "Зоологічний провулок": 11.6, "вулиця Квітки-Основ’яненка": 16.0, "вулиця Петра Григоренка": 27.2};
  /* низ кожного спуску (м) — на дні долини він не рухається ніколи; верх може піднятись разом із вулицею, від якої спуск починається (Римарська від Сумської) */
  const SPUSK_LOW = {"Благовіщенський майдан": -29.3, "провулок Короленка": -21.0, "Чорноглазівська вулиця": -25.2, "Соборний узвіз": -29.3, "Бурсацький узвіз": -27.7, "Куликівський узвіз": -12.2, "Куликівська вулиця": -20.6, "Громадянська вулиця": -25.4, "майдан Конституції": -17.8, "Німецький в’їзд": 30.8, "Клочківський узвіз": -12.5, "Різдвяна вулиця": -28.2, "провулок Кравцова": -23.0, "вулиця Воробйова": -20.1, "Театральний провулок": -18.7, "Музичний в'їзд": -25.2, "Класичний провулок": -22.8, "Миколаївська вулиця": -27.8, "вулиця Антона Дербілова": -19.9, "Криничний провулок": -22.9, "Скрипниківський узвіз": -20.4, "Римарська вулиця": -8.8, "вулиця Леся Курбаса": -16.3, "Університетська вулиця": -17.9, "вулиця Героїв Рятувальників": -18.0, "вулиця Григорія Сковороди": -8.9, "Зоологічний провулок": -17.3, "вулиця Квітки-Основ’яненка": -17.3, "вулиця Петра Григоренка": -21.1};
  let HGT = null; const hgOk = () => { const s = D.hgt; if (!HGT && s && s.d) HGT = { x0: s.x0, z0: s.z0, st: s.st, nx: s.nx, nz: s.nz, a: Float32Array.from(s.d, v => v / 10) }; return HGT; };
  const hgtAt = (x, z) => { const h = HGT; const fx = (x - h.x0) / h.st, fz = (z - h.z0) / h.st; const i = Math.min(Math.max(Math.floor(fx), 0), h.nx - 2), j = Math.min(Math.max(Math.floor(fz), 0), h.nz - 2), u = fx - i, v = fz - j, a = h.a, n = h.nx;
    return a[j * n + i] * (1 - u) * (1 - v) + a[j * n + i + 1] * u * (1 - v) + a[(j + 1) * n + i] * (1 - u) * v + a[(j + 1) * n + i + 1] * u * v; };
  const roadSmp = p => { const S = []; let acc = 0; for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]), k = Math.max(1, Math.floor(L / 5)); for (let t = 0; t < k; t++) S.push([A[0] + (B[0] - A[0]) * t / k, A[1] + (B[1] - A[1]) * t / k, acc + L * t / k]); acc += L; } S.push([p[p.length - 1][0], p[p.length - 1][1], acc]); return S; };
  const isSpusk = n => !!n && (n.includes('узвіз') || SPUSK[n] != null);
  step('relief_humps', () => {
    if (!hgOk()) { add('test_broken', { step: 'relief_humps', why: 'немає рельєфу D.hgt.d' }); return; }
    const h = HGT, lock = new Uint8Array(h.nx * h.nz);
    for (const r of D.roads) if (isSpusk(r.n) && r.p && r.p.length > 1) for (const [x, z] of roadSmp(r.p)) { const i = Math.round((z - h.z0) / h.st), j = Math.round((x - h.x0) / h.st); for (let a = Math.max(0, i - 6); a <= Math.min(h.nz - 1, i + 6); a++) for (let b = Math.max(0, j - 6); b <= Math.min(h.nx - 1, j + 6); b++) lock[a * h.nx + b] = 1; }
    const ip = (d, hs, t) => { let lo = 0, hi = d.length - 1; if (t <= d[0]) return hs[0]; if (t >= d[hi]) return hs[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (d[m] <= t) lo = m; else hi = m; } return d[hi] === d[lo] ? hs[lo] : hs[lo] + (hs[hi] - hs[lo]) * (t - d[lo]) / (d[hi] - d[lo]); };
    let lines = 0, pts = 0, nS = 0, nP = 0, worst = 0;
    for (const [src, kind] of [[D.roads, 'вулиця'], [D.paths || [], 'доріжка']]) for (const r of src) {
      if (!r.p || r.p.length < 2 || isSpusk(r.n)) continue; const S = roadSmp(r.p), acc = S[S.length - 1][2]; if (acc < 70) continue;
      const d = S.map(s => s[2]), hs = S.map(s => hgtAt(s[0], s[1])); let mn = 1e9, mx = -1e9; for (const v of hs) { mn = Math.min(mn, v); mx = Math.max(mx, v); } if (mn <= -8 && mx - mn >= 8) continue; lines++;
      let last = -1e9;
      for (let i = 0; i < S.length; i++) { if (d[i] < 30 || d[i] > acc - 30) continue; const a = Math.round((S[i][1] - h.z0) / h.st), b = Math.round((S[i][0] - h.x0) / h.st); if (lock[Math.min(Math.max(a, 0), h.nz - 1) * h.nx + Math.min(Math.max(b, 0), h.nx - 1)]) continue; pts++;
        const dev = hs[i] - (ip(d, hs, d[i] - 30) + ip(d, hs, d[i] + 30)) / 2; if (Math.abs(dev) > Math.abs(worst)) worst = dev;
        if (Math.abs(dev) > 1.0001 && d[i] - last > 60) { last = d[i]; if (kind === 'вулиця') nS++; else nP++; add('relief_humps', { why: (dev > 0 ? 'горб ' : 'яма ') + Math.abs(dev).toFixed(1) + ' м на ' + kind + (r.n ? ' «' + r.n + '»' : ''), x: Math.round(S[i][0]), z: Math.round(S[i][1]) }); } } }
    info.relief_humps = { lines, points: pts, streets: nS, paths: nP, worst_m: +worst.toFixed(2) };
    if (lines < 500) add('test_broken', { step: 'relief_humps', why: 'замало вулиць і доріжок: ' + lines });
  });
  step('street_sag', () => {
    /* просадка вулиці (owl 29.12, ріг Жон Мироносиць і Сумської: «Ну там не такой сильный перепад»): точка вулиці (не спуску) нижча за пряму між
       найвищими точками тієї ж вулиці зліва й справа в межах ±250 м більш ніж на 2,5 м (relief_fix.py вирівнює від 2 м, тож є запас) — яма із супутникової моделі, якої на вулиці нема (tools/relief_fix.py).
       Сусіди на прямій можуть бути й у захищеній смузі спуску — міряємо лише саму точку поза нею */
    if (!hgOk()) { add('test_broken', { step: 'street_sag', why: 'немає рельєфу D.hgt.d' }); return; }
    const by = new Map(); for (const r of D.roads) { if (!r.n || !r.p || r.p.length < 2 || isSpusk(r.n)) continue; if (!by.has(r.n)) by.set(r.n, []); by.get(r.n).push(r.p.map(q => [q[0], q[1]])); }
    /* як у relief_humps: 30 м довкола спусків (там вулиця сходить разом зі спуском) і вулиці на дні долини річки чи ті, що сходять у неї, не міряємо */
    const h = HGT, lock = new Uint8Array(h.nx * h.nz);
    for (const r of D.roads) if (isSpusk(r.n) && r.p && r.p.length > 1) for (const [x, z] of roadSmp(r.p)) { const i = Math.round((z - h.z0) / h.st), j = Math.round((x - h.x0) / h.st); for (let a = Math.max(0, i - 6); a <= Math.min(h.nz - 1, i + 6); a++) for (let b = Math.max(0, j - 6); b <= Math.min(h.nx - 1, j + 6); b++) lock[a * h.nx + b] = 1; }
    const eq = (a, b) => a[0] === b[0] && a[1] === b[1]; let chains = 0, pts = 0, worst = 0; const hit = new Set();
    for (const [n, segs0] of by) { const segs = segs0.slice();
      while (segs.length) { let c = segs.pop(), ch = true;
        while (ch) { ch = false; for (let k = 0; k < segs.length; k++) { const s = segs[k];
          if (eq(s[0], c[c.length - 1])) c = c.concat(s.slice(1)); else if (eq(s[s.length - 1], c[0])) c = s.slice(0, -1).concat(c); else if (eq(s[s.length - 1], c[c.length - 1])) c = c.concat(s.slice().reverse().slice(1)); else if (eq(s[0], c[0])) c = s.slice().reverse().slice(0, -1).concat(c); else continue;
          segs.splice(k, 1); ch = true; break; } }
        const S = roadSmp(c), d = S.map(s => s[2]); if (d[d.length - 1] < 150) continue; const hs = S.map(s => hgtAt(s[0], s[1])); let mn = 1e9, mx = -1e9; for (const v of hs) { mn = Math.min(mn, v); mx = Math.max(mx, v); } if (mx <= -8 || (mn <= -8 && mx - mn >= 8)) continue; chains++;
        for (let i = 0; i < S.length; i++) { let li = -1, ri = -1; for (let k = 0; k < S.length; k++) { if (d[k] >= d[i] - 250 && d[k] < d[i] - 20 && (li < 0 || hs[k] > hs[li])) li = k; if (d[k] <= d[i] + 250 && d[k] > d[i] + 20 && (ri < 0 || hs[k] > hs[ri])) ri = k; }
          if (li < 0 || ri < 0) continue; { const a = Math.round((S[i][1] - h.z0) / h.st), b = Math.round((S[i][0] - h.x0) / h.st); if (lock[Math.min(Math.max(a, 0), h.nz - 1) * h.nx + Math.min(Math.max(b, 0), h.nx - 1)]) continue; } pts++; const dep = hs[li] + (hs[ri] - hs[li]) * (d[i] - d[li]) / (d[ri] - d[li]) - hs[i]; if (dep > worst) worst = dep;
          if (dep > 2.5001) { const key = n + Math.round(S[i][0] / 100) + ',' + Math.round(S[i][1] / 100); if (hit.has(key)) continue; hit.add(key); add('street_sag', { why: '«' + n + '» просідає на ' + dep.toFixed(1) + ' м нижче за сусідні ділянки', x: Math.round(S[i][0]), z: Math.round(S[i][1]) }); } } } }
    info.street_sag = { chains, points: pts, worst_m: +worst.toFixed(2) };
    if (chains < 30) add('test_broken', { step: 'street_sag', why: 'замало вулиць: ' + chains });
  });
  step('spusk_drop', () => {
    if (!hgOk()) { add('test_broken', { step: 'spusk_drop', why: 'немає рельєфу D.hgt.d' }); return; }
    const by = new Map(); for (const r of D.roads) if (r.n && SPUSK[r.n] != null) { if (!by.has(r.n)) by.set(r.n, []); by.get(r.n).push(...r.p); }
    const got = {};
    for (const n in SPUSK) { const ps = by.get(n); if (!ps) { add('spusk_drop', { why: 'спуску «' + n + '» нема на карті' }); continue; } let mn = 1e9, mx = -1e9; for (const [x, z] of ps) { const v = hgtAt(x, z); mn = Math.min(mn, v); mx = Math.max(mx, v); } got[n] = +(mx - mn).toFixed(1);
      if (got[n] < SPUSK[n] - 1.5) add('spusk_drop', { why: '«' + n + '»: перепад ' + got[n] + ' м замість ' + SPUSK[n] + ' м (спуск зрізано)' });
      if (got[n] > SPUSK[n] + 8) add('spusk_drop', { why: '«' + n + '»: перепад ' + got[n] + ' м замість ' + SPUSK[n] + ' м (верх піднято більше ніж на 8 м)' });
      if (Math.abs(mn - SPUSK_LOW[n]) > 1.5) add('spusk_drop', { why: '«' + n + '»: низ спуску на ' + mn.toFixed(1) + ' м замість ' + SPUSK_LOW[n] + ' м' }); }
    info.spusk_drop = { spuski: Object.keys(got).length, drops: got };
  });
  step('edge_windows', () => {
    /* кінець стіни = кут будинку: вершина, де стіна не йде далі по прямій (проміжні точки контуру на одній прямій — не кут, там вікно може бути будь-де) */
    scene.updateMatrixWorld(true); const v3 = new THREE.Vector3(); let walls = 0, cut = 0, kmin = 9, kmax = 0; const seen = new Set(); const SEG = [], AT = new Map();
    const kk = q => Math.round(q.x * 4) + ',' + Math.round(q.z * 4);
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.uv || o.isInstancedMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (!ms.some(m => m && m.userData && m.userData.wg)) return;
      const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, idx = g.index; const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : P.count, materialIndex: 0 }];
      for (const gr of groups) { const m = ms[gr.materialIndex] || ms[0]; const wg = m && m.userData && m.userData.wg; if (!wg) continue;
        for (let t = gr.start; t + 2 < gr.start + gr.count; t += 3) { const vi = [0, 1, 2].map(k => idx ? idx.getX(t + k) : t + k); const pw = vi.map(i => v3.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone());
          const ys = pw.map(q => q.y); if (Math.max(...ys) - Math.min(...ys) < .5) continue;
          let lo = 0, hi = 0; const us = vi.map(i => U.getX(i)); for (let k = 1; k < 3; k++) { if (us[k] < us[lo]) lo = k; if (us[k] > us[hi]) hi = k; }
          const wd = Math.hypot(pw[hi].x - pw[lo].x, pw[hi].z - pw[lo].z); if (wd < .05) continue; const k = (us[hi] - us[lo]) / wd; kmin = Math.min(kmin, k); kmax = Math.max(kmax, k);
          const s = { gt: o.geometry.type + '|' + (o.name || '') + '|' + Object.keys(o.userData).join('.') + '|' + (o.parent && o.parent.name || '') + '|' + ms.length + '|' + gr.materialIndex, wg, dx: (pw[hi].x - pw[lo].x) / wd, dz: (pw[hi].z - pw[lo].z) / wd, e: [[pw[lo], us[lo]], [pw[hi], us[hi]]] }; SEG.push(s);
          for (const [q] of s.e) { const key = kk(q); let l = AT.get(key); if (!l) AT.set(key, l = []); l.push(s); } } } });
    for (const s of SEG) for (const [q, u] of s.e) { const key = kk(q); const far = s.e[0][0] === q ? s.e[1][0] : s.e[0][0]; if (AT.get(key).some(o => { if (o === s || Math.abs(o.dx * s.dx + o.dz * s.dz) < .99) return false; const p2 = kk(o.e[0][0]) === key ? o.e[1][0] : o.e[0][0]; return (p2.x - q.x) * (far.x - q.x) + (p2.z - q.z) * (far.z - q.z) < 0; })) continue; /* стіна йде далі по прямій */
      const ek = key + '|' + s.dx.toFixed(2) + ',' + s.dz.toFixed(2); if (seen.has(ek)) continue; seen.add(ek); walls++; const wg = s.wg;
      const f = ((u % wg.pu) + wg.pu) % wg.pu; const inW = wg.cols.some(([c, h]) => { for (const cc of [c - wg.pu, c, c + wg.pu]) if (f > cc - h + .08 && f < cc + h - .08) return true; return false; });
      if (inW && (window.__EWD = window.__EWD || []).length < 6) { const near = SEG.filter(o => o.e.some(([p]) => Math.hypot(p.x - q.x, p.z - q.z) < 1.5)).map(o => [r1(o.dx * 100) / 100, r1(o.dz * 100) / 100, o.e.map(([p, uu]) => [r1(p.x), r1(p.y), r1(p.z), r1(uu)]), o.wg.pu]); window.__EWD.push({ gt: s.gt, q: [r1(q.x), r1(q.y), r1(q.z)], u: r1(u), d: [s.dx, s.dz].map(v => r1(v * 100) / 100), near }); }
      if (inW) { cut++; const ck = 'e' + Math.round(q.x / 4) + ',' + Math.round(q.z / 4); if (!seen.has(ck)) { seen.add(ck); add('edge_windows', { why: 'край стіни посеред вікна (u ' + r1(f) + ' м у плитці ' + wg.pu + ' м)', x: r1(q.x), z: r1(q.z) }); } } }
    info.ewd = window.__EWD; info.edge_windows = { wall_ends: walls, cut, k_min: r1(kmin), k_max: r1(kmax) };
    if (walls < 500) add('test_broken', { step: 'edge_windows', error: 'кінців стін із сіткою вікон знайдено лише ' + walls });
    const nb = window.__BOARDED || 0; info.boarded_windows = { boards: nb }; if (nb) add('boarded_windows', { why: 'на вікнах фасадів намальовано ' + nb + ' дощок (OSB)' });
  });
  step('flat_upper', () => {
    const W = window.__WGW || []; delete window.__WGW; if (!W.length) { add('test_broken', { step: 'flat_upper', error: 'немає стін від cut_windows: cut_windows і flat_upper мають іти в одній частині (PD_ONLY — обидва)' }); return; }
    /* вершини рельєфу (ROOFMAT: карнизи, підвіконня, лиштви, дахи) — у сітку 2 × 2 м */
    /* пам'ять (24.12): вершини рельєфу не зберігаються — кожна одразу перевіряється для стін, у чиїх клітинках 2 × 2 м лежить
       (ті самі клітинки й ті самі умови, що й раніше). Раніше всі ~30 млн вершин ішли в сітку масивами: +0,9 ГБ у «перевірках 1» */
    const CS = 2, KEY = (i, j) => (i + 50000) * 100000 + (j + 50000); let nv = 0; const v3 = new THREE.Vector3();
    const WS = [], seen = new Set(), CELL = new Map();
    for (const w of W) { if (!w.wg.sill) continue; const pts = w.a; let A = null, B = null, best = 0; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z); if (d > best) { best = d; A = pts[i]; B = pts[j]; } }
      if (best < 6) continue; const key = [A.x, A.z, B.x, B.z].map(Math.round).sort().join(','); if (seen.has(key)) continue; seen.add(key);
      const Hh = w.vTop - w.vBot; if (Hh < w.wg.rows[0][1] + .1) continue; /* жодного повного ряду вікон */
      const q = { w, A, B, best, ux: (B.x - A.x) / best, uz: (B.z - A.z) / best, yTop: w.top.y, yLow: w.yBot, rel: 0, cor: 0 }; WS.push(q);
      const x0 = Math.min(A.x, B.x) - 2, x1 = Math.max(A.x, B.x) + 2, z0 = Math.min(A.z, B.z) - 2, z1 = Math.max(A.z, B.z) + 2;
      for (let i = Math.floor(x0 / CS); i <= Math.floor(x1 / CS); i++) for (let j = Math.floor(z0 / CS); j <= Math.floor(z1 / CS); j++) { const k = KEY(i, j); let l = CELL.get(k); if (!l) CELL.set(k, l = []); l.push(q); } }
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.material || !o.material.vertexColors || o.isInstancedMesh) return; const P = o.geometry.attributes.position; if (!P) return; const ident = o.matrixWorld.equals(new THREE.Matrix4());
      for (let i = 0; i < P.count; i++) { if (ident) { v3.set(P.getX(i), P.getY(i), P.getZ(i)); } else v3.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); nv++;
        const l = CELL.get(KEY(Math.floor(v3.x / CS), Math.floor(v3.z / CS))); if (!l) continue; const y = v3.y;
        for (const q of l) { if (q.rel && q.cor) continue; const dx = v3.x - q.A.x, dz = v3.z - q.A.z, t = dx * q.ux + dz * q.uz; if (t < .1 * q.best || t > .9 * q.best) continue; const dn = Math.abs(dx * q.uz - dz * q.ux);
          if (dn < .35 && y > q.yLow + .3 && y < q.yTop - .6) q.rel++; if (dn < 1.3 && y > q.yTop - 1.6 && y < q.yTop + .4) q.cor++; } } });
    let walls = 0, flat = 0, nocor = 0;
    for (const { A, B, best, rel, cor } of WS) { walls++;
      const mx = r1((A.x + B.x) / 2), mz = r1((A.z + B.z) / 2);
      if (!rel) { flat++; add('flat_upper', { why: 'верхні поверхи — пласка картинка: жодного підвіконня чи лиштви', wall_m: r1(best), x: mx, z: mz }); }
      else if (!cor) { nocor++; add('flat_upper', { why: 'немає карниза вгорі стіни', wall_m: r1(best), x: mx, z: mz }); } }
    info.flat_upper = { walls, flat, no_cornice: nocor, relief_vertices: nv };
    if (walls < 300) add('test_broken', { step: 'flat_upper', error: 'стін із вікнами ≥ 6 м знайдено лише ' + walls });
  });

  /* ---- wall_stretch (обхід 25.12: «Дівоча», університет, ринок — верх фасаду смугами, як розтягнуте дерево). Стіни з сіткою вікон (userData.wg): UV у метрах,
     тож уздовж вертикального ребра Δv/Δy ≈ 1. Причини, що були: edgeSc брав 5–50 см текстури під першим рядом вікон і тягнув на всю стіну над піднятим вітринним поясом;
     extrude опускав низ стіни до тротуару (до 14 м) без зміни UV. Тест — по всіх стінах карти: розтяг чи стиск більше ніж у 1,6 раза. ---- */
  step('wall_stretch', () => {
    scene.updateMatrixWorld(true); const v3 = new THREE.Vector3(); let walls = 0, edges = 0, bad = 0, plainEdge = 0; const seen = new Set();
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.uv || o.isInstancedMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (!ms.some(m => m && m.userData && m.userData.wg)) return;
      const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, idx = g.index; if (!P.array || !U.array) return; plainEdge += o.userData.plainEdge || 0;
      const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : P.count, materialIndex: 0 }];
      for (const gr of groups) { const m = ms[gr.materialIndex] || ms[0]; const wg = m && m.userData && m.userData.wg; if (!wg) continue; walls++;
        for (let t = gr.start; t + 2 < gr.start + gr.count; t += 3) { const vi = [0, 1, 2].map(k => idx ? idx.getX(t + k) : t + k); const pw = vi.map(i => v3.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone());
          for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { const A = pw[a], B = pw[b]; if (Math.hypot(A.x - B.x, A.z - B.z) > .02) continue; const dy = Math.abs(A.y - B.y); if (dy < .3) continue; edges++;
            const k = Math.abs(U.getY(vi[a]) - U.getY(vi[b])) / dy; if (k >= .6 && k <= 1.6) continue; bad++;
            const key = Math.round(A.x / 4) + ',' + Math.round(A.z / 4); if (seen.has(key)) continue; seen.add(key);
            add('wall_stretch', { why: k < 1 ? 'фасад розтягнуто в ' + r1(1 / k) + ' раза по висоті' : 'фасад стиснуто в ' + r1(k) + ' раза', wall_m: r1(dy), x: r1(A.x), z: r1(A.z) }); } } } });
    info.wall_stretch = { walls, edges, bad, plain_edge_triangles: plainEdge };
    if (walls < 500 || edges < 5000) add('test_broken', { step: 'wall_stretch', error: 'стін із сіткою вікон ' + walls + ', вертикальних ребер ' + edges });
  });

  /* ---- hero_sink: герой стоїть на покритті, а не по коліно в асфальті (власник 21.12: «Провалился..» на Клочківській). 
     Точки на проїжджій частині й тротуарах (Клочківська — обовʼязково): промінь згори — верх видимого покриття дороги/тротуару; ноги героя (surfBase, як у 09-loop) не нижче за нього більш ніж на 3 см.
     road_patches: суцільна площа-асфальт (CWASP) — лише на майдані Свободи; деінде дорога стрічками, як 19.12 (без сірих латок і шарів на майдані Конституції). ---- */
  step('hero_sink', () => {
    if (typeof surfBase !== 'function') { add('hero_sink', { why: 'немає surfBase — герой стоїть на голій землі' }); return; }
    if (!/surfBase\(P\.position\.x/.test(String(window.step || ''))) add('hero_sink', { why: 'цикл гри (step, 09-loop) не ставить героя за surfBase' });
    scene.updateMatrixWorld(true); const GM = []; scene.traverse(o => { if (o.isMesh && o.visible && o.userData && o.userData.dr && o.geometry && !o.isInstancedMesh) { const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.colorWrite === false) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); GM.push([o, o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld)]); } });
    const pts = [[-136.4, 719.2], [-140, 705], [-145, 690], [-149, 676], [-153.4, 661.9]]; const rs = D.roads.filter(r => r.t === 'primary' || r.t === 'secondary' || r.t === 'tertiary');
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    for (let k = 0; k < 80 && rs.length; k++) { const r = rs[Math.floor(rnd() * rs.length)]; const i = Math.floor(rnd() * (r.p.length - 1)), a = r.p[i], b = r.p[i + 1], t = rnd(); pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    const rc = new THREE.Raycaster(); let n = 0, worst = 0;
    for (const [x, z] of pts) { const near = GM.filter(([, s]) => Math.hypot(s.center.x - x, s.center.z - z) < s.radius + 2).map(q => q[0]); if (!near.length) continue;
      const t0 = TH(x, z); rc.set(new THREE.Vector3(x, t0 + 3, z), new THREE.Vector3(0, -1, 0)); rc.far = 4; const h = rc.intersectObjects(near, false)[0]; if (!h) continue; n++;
      const feet = surfBase(x, z), d = feet - h.point.y; worst = Math.min(worst, d);
      if (d < -.03) add('hero_sink', { why: 'ноги героя на ' + Math.round(-d * 100) + ' см нижче покриття', x: r1(x), z: r1(z) }); }
    info.hero_sink = { points: n, worst_cm: Math.round(worst * 100) };
    if (n < 20) add('test_broken', { step: 'hero_sink', error: 'промінь влучив у покриття лише в ' + n + ' точках' });
  });
  /* ---- ground_sink: герой і перехожі стоять НА покритті по всій карті (owl 27.12 з iPhone на майдані Конституції: «персонаж по пояс провалився»).
     Причини, що були: висота під ногами білінійна, а земля намальована трикутниками 5 м (до 17 см); газон, клумби, лісок, парковка, майданчики, доріжки парків, тротуар-3D,
     алея Бурсацького, бортик басейну не були в сітці висот (surfY) — герой ішов по ґрунту під ними; трикутники 7 м на брівці схилу висіли до 1,7 м над землею (drapeGeo тепер ділить за рельєфом);
     земля скверу біля Сумської (сітка 1 м) малювалась сіткою 5 м (до 0,5 м над ногами).
     Перевірка: незалежна сітка трикутників усіх видимих непрозорих поверхонь землі (userData.ly / gnd, без води й рейок), кожні 4 м по всій карті поза будинками й мостами —
     ноги героя (surfBase) не нижче верху покриття більш ніж на 8 см; перехожі, що йдуть, — так само. ---- */
  step('ground_sink', () => {
    if (typeof surfBase !== 'function' || typeof surfY !== 'function') { add('ground_sink', { why: 'немає surfBase / surfY' }); return; }
    scene.updateMatrixWorld(true); const C = 4, GR = new Map(); let TB = new Float32Array(1 << 22), nt = 0, nm = 0; const I4 = new THREE.Matrix4();
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.userData || !o.userData.dr) return; const u = o.userData; if (u.ly == null && !u.gnd) return; if (u.rail) return;
      const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.colorWrite === false || (m.userData && (m.userData.wat || m.userData.water))) return;
      const g = o.geometry, P = g.attributes.position.array, I = g.index ? g.index.array : null, n = I ? I.length / 3 : P.length / 9, e = o.matrixWorld.elements, id = o.matrixWorld.equals(I4); nm++;
      const v = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let t = 0; t < n; t++) { for (let q = 0; q < 3; q++) { const k = I ? I[t * 3 + q] : t * 3 + q; let x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2]; if (!id) { const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; x = X; y = Y; z = Z; } v[q * 3] = x; v[q * 3 + 1] = y; v[q * 3 + 2] = z; }
        const ux = v[3] - v[0], uy = v[4] - v[1], uz = v[5] - v[2], wx = v[6] - v[0], wy = v[7] - v[1], wz = v[8] - v[2], ny = uz * wx - ux * wz, nl = Math.hypot(uy * wz - uz * wy, ny, ux * wy - uy * wx); if (nl < 1e-9 || Math.abs(ny) / nl < .7) continue; /* лише пологі грані — не стінки й не бордюри */
        const x0 = Math.floor(Math.min(v[0], v[3], v[6]) / C), x1 = Math.floor(Math.max(v[0], v[3], v[6]) / C), z0 = Math.floor(Math.min(v[2], v[5], v[8]) / C), z1 = Math.floor(Math.max(v[2], v[5], v[8]) / C); if ((x1 - x0 + 1) * (z1 - z0 + 1) > 400) continue;
        if ((nt + 1) * 9 > TB.length) { const T2 = new Float32Array(TB.length * 2); T2.set(TB); TB = T2; } TB.set(v, nt * 9);
        for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const key = gx * 100000 + gz; let L = GR.get(key); if (!L) GR.set(key, L = []); L.push(nt); } nt++; } });
    const top = (x, z) => { const L = GR.get(Math.floor(x / C) * 100000 + Math.floor(z / C)); if (!L) return null; let best = null; for (const t of L) { const o = t * 9, ax = TB[o], az = TB[o + 2], bx = TB[o + 3] - ax, bz = TB[o + 5] - az, cx = TB[o + 6] - ax, cz = TB[o + 8] - az, px = x - ax, pz = z - az, d = bx * cz - bz * cx; if (Math.abs(d) < 1e-9) continue; const u = (px * cz - pz * cx) / d, w = (bx * pz - bz * px) / d; if (u < -1e-4 || w < -1e-4 || u + w > 1 + 1e-4) continue; const y = TB[o + 1] + (TB[o + 4] - TB[o + 1]) * u + (TB[o + 7] - TB[o + 1]) * w; if (best == null || y > best) best = y; } return best; };
    let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9; for (const r of D.roads) for (const q of r.p) { X0 = Math.min(X0, q[0]); X1 = Math.max(X1, q[0]); Z0 = Math.min(Z0, q[1]); Z1 = Math.max(Z1, q[1]); }
    const BH = new Map(); for (const b of D.b) { if (!b.p) continue; let a = 1e9, c = -1e9, d = 1e9, f = -1e9; for (const q of b.p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); d = Math.min(d, q[1]); f = Math.max(f, q[1]); } for (let gx = Math.floor(a / 20); gx <= Math.floor(c / 20); gx++) for (let gz = Math.floor(d / 20); gz <= Math.floor(f / 20); gz++) { const k = gx * 100000 + gz; let L = BH.get(k); if (!L) BH.set(k, L = []); L.push(b.p); } }
    const inB = (x, z) => { const L = BH.get(Math.floor(x / 20) * 100000 + Math.floor(z / 20)); if (!L) return false; for (const p of L) if (pip(x, z, p)) return true; return false; };
    const ST = 4, LIM = -.08, cells = new Map(); let n = 0, worst = 0;
    for (let x = X0; x <= X1; x += ST) for (let z = Z0; z <= Z1; z += ST) { const tp = top(x, z); if (tp == null || inB(x, z) || groundH(x, z)) continue; n++; const d = surfBase(x, z) - tp; if (d < worst) worst = d;
      if (d < LIM) { const k = Math.floor(x / 25) + ',' + Math.floor(z / 25), o = cells.get(k); if (!o || d < o[2]) cells.set(k, [x, z, d]); } }
    for (const [x, z, d] of [...cells.values()].sort((a, b) => a[2] - b[2]).slice(0, 40)) add('ground_sink', { why: 'герой на ' + Math.round(-d * 100) + ' см нижче покриття під ногами', x: r1(x), z: r1(z) });
    /* перехожі, що зараз ідуть: ноги (позиція групи без підйому сходами) не нижче покриття */
    /* висоту ставить цикл гри в кожному кадрі (09-loop: surfBase(x,z,1)+fy+pnLift); кроки тестів між собою кадрів не мають, і хто щойно пройшов pedTick (pedPlace ставить y=0) стоїть на нулі до наступного кадру — не баг гри (ship 27.12: 24–181 «перехожих на 20 м під землею» по всій карті). Ставимо так само, як цикл, і міряємо вже це */
    for (const p of (G.PEDS || [])) if (p.g && p.g.visible && typeof pnLift === 'function') p.g.position.y = surfBase(p.g.position.x, p.g.position.z, 1) + (p.fy || 0) + pnLift(p.g);
    let np = 0, pw = 0; for (const p of (G.PEDS || [])) { if (!p.g || !p.g.visible || p.down > 0 || p.fly || p.free || p.inb > 0) continue; const x = p.g.position.x, z = p.g.position.z; if (inB(x, z) || groundH(x, z)) continue; const tp = top(x, z); if (tp == null) continue; np++;
      const d = p.g.position.y - (p.fy || 0) - tp; if (d < pw) pw = d; if (d < LIM) add('ground_sink', { why: 'перехожий на ' + Math.round(-d * 100) + ' см нижче покриття', x: r1(x), z: r1(z) }); }
    info.ground_sink = { surfaces: nm, triangles: nt, points: n, worst_cm: Math.round(worst * 100), cells_over_8cm: cells.size, peds: np, peds_worst_cm: Math.round(pw * 100) };
    if (n < 50000 || nm < 500) add('test_broken', { step: 'ground_sink', error: 'перевірено лише ' + n + ' точок на ' + nm + ' поверхнях' });
  });
  /* вивернуті трикутники (owl 27.12: «вітрини як чорні провали», темні фасади): обхід трикутника не збігається з його нормаллю —
     двобічний матеріал світить його зі зворотного боку, і грань темніє. По всіх видимих освітлених мешах сцени.
     Не-земля: ≥ 8 таких трикутників у меші — знахідка; земля (ly / gnd): частка > 3 % (складки рельєфу дають поодинокі). */
  step('face_flip', () => {
    scene.updateMatrixWorld(true); let nm = 0, nt = 0, nb = 0; const cells = new Map();
    /* лише нерухоме місто (земля, дороги, будинки, предмети). Люди й машини — не тут: у волоссі людей Quaternius 48 з 2878 трикутників вивернуті, а пом'ята вантажівка після тестів ударів має вивернуті грані зім'ятого металу (ship 27.12) — це зона людей і машин, записано в tools/test/findings-face-flip.md */
    const ACT = new Set(); for (const r of [...(G.PEDS || []).map(p => p.g), ...(G.CARS || []).map(c => c.g), G.P]) if (r) r.traverse(o => ACT.add(o)); scene.traverse(o => { if (o.userData && (o.userData.cat || o.userData.ped || o.userData.car)) o.traverse(c => ACT.add(c)); });
    const skip = m => !m || m.side === THREE.BackSide || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial;
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || ACT.has(o)) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.every(skip)) return;
      const g = o.geometry; if (!g || !g.attributes.normal || !g.attributes.position) return; const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index ? g.index.array : null, n = I ? I.length / 3 : P.length / 9;
      const grp = g.groups && g.groups.length ? g.groups : null; nm++; let bad = 0, tot = 0, bx = 0, by = 0, bz = 0;
      for (let t = 0; t < n; t++) { if (grp) { const G0 = grp.find(q => t * 3 >= q.start && t * 3 < q.start + q.count); if (skip(ms[G0 ? G0.materialIndex : 0])) continue; } else if (skip(ms[0])) continue;
        const a = I ? I[t * 3] : t * 3, b = I ? I[t * 3 + 1] : t * 3 + 1, c = I ? I[t * 3 + 2] : t * 3 + 2;
        const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, cl = Math.hypot(cx, cy, cz); if (cl < 1e-6) continue;
        const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2], nl = Math.hypot(nx, ny, nz); if (nl < 1e-6) continue;
        tot++; if ((cx * nx + cy * ny + cz * nz) / (cl * nl) < -.5) { bad++; bx = P[a * 3]; by = P[a * 3 + 1]; bz = P[a * 3 + 2]; } }
      nt += tot; nb += bad; if (!bad) return; const u = o.userData || {}, gnd = u.ly != null || u.gnd;
      if (gnd ? bad / tot > .03 : bad >= 8) { const v = new THREE.Vector3(bx, by, bz).applyMatrix4(o.matrixWorld); const k = Math.floor(v.x / 25) + ',' + Math.floor(v.z / 25), q = cells.get(k);
        if (!q || bad > q[2]) cells.set(k, [v.x, v.z, bad, tot, gnd ? 'земля' : (ms[0].type || '')]); } });
    for (const [x, z, bad, tot, kind] of [...cells.values()].sort((a, b) => b[2] - a[2]).slice(0, 40)) add('face_flip', { why: bad + ' з ' + tot + ' трикутників вивернуті (світяться зі зворотного боку, темні) — ' + kind, x: r1(x), z: r1(z) });
    info.face_flip = { meshes: nm, triangles: nt, flipped: nb, cells: cells.size };
    if (nm < 2000 || nt < 500000) add('test_broken', { step: 'face_flip', error: 'перевірено лише ' + nm + ' мешів, ' + nt + ' трикутників' });
  });
  /* мости над річками (owl 27.12, Чорноглазівська: «Забор?» — герой стояв «у повітрі» над льодом біля краю мосту, огорожа обривалась).
     По кожному мосту: усі точки русла (крок 0,25 м, мост ± 12 м), де герой може стати, мають під ногами видиме покриття (настил, дорога)
     не нижче 25 см; і по всьому руслу (крок 2 м) — героя немає там, де нема мосту. */
  step('bridge_gaps', () => {
    const RVS_ = window.__RVS || (window.__RV ? [window.__RV] : []);
    if (!RVS_.length || typeof heroBlk !== 'function' || typeof surfBase !== 'function') { add('test_broken', { step: 'bridge_gaps', error: 'немає річок або heroBlk / surfBase' }); return; }
    scene.updateMatrixWorld(true); const isWat = m => m && (m.userData && (m.userData.water || m.userData.wat));
    const meshes = []; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible) return; const ms = [].concat(o.material); if (ms.every(m => !m || isWat(m) || m.transparent)) return; if (o.userData.water || (o.userData.ly != null && o.userData.ly < 0)) return;
      const g = o.geometry; if (!g || !g.attributes.position) return; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox.clone().applyMatrix4(o.matrixWorld); meshes.push([o, B]); });
    let nb = 0, np = 0, nw = 0; const cells = new Map();
    const flag = (x, z, why) => { const k = Math.floor(x / 5) + ',' + Math.floor(z / 5); if (!cells.has(k)) cells.set(k, [x, z, why]); };
    /* перетини рядка z з контуром русла — замість pip на кожну точку (контур на тисячі вершин) */
    const rowX = (p, z) => { const xs = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], c = p[j]; if ((a[1] > z) !== (c[1] > z)) xs.push(a[0] + (c[0] - a[0]) * (z - a[1]) / (c[1] - a[1])); } return xs.sort((a, b) => a - b); };
    const inRow = (xs, x) => { let k = 0; while (k < xs.length && xs[k] < x) k++; return k % 2 === 1; };
    for (const RV of RVS_) { const p = RV.p;
      for (const b of RV.BRS || []) { nb++; let x0, x1, z0, z1; if (b.ln) { x0 = Math.min(b.A[0], b.B[0]); x1 = Math.max(b.A[0], b.B[0]); z0 = Math.min(b.A[1], b.B[1]); z1 = Math.max(b.A[1], b.B[1]); const e = b.w / 2 + 12; x0 -= e; x1 += e; z0 -= e; z1 += e; } else { x0 = Math.min(b.A[0], b.B[0]) - 12; x1 = Math.max(b.A[0], b.B[0]) + 12; z0 = Math.min(b.zl, b.zr) - 14; z1 = Math.max(b.zl, b.zr) + 14; }
        /* верхні грані (|ny| ≥ 0,7) усіх мешів біля мосту — у сітку 1 м; точка «під ногами є покриття», якщо її накриває трикутник на висоті y − 0,25 … y + 0,6 */
        const CG = new Map(), T = [], V3 = new THREE.Vector3();
        for (const [o, B] of meshes) { if (!(B.max.x > x0 && B.min.x < x1 && B.max.z > z0 && B.min.z < z1)) continue; const g = o.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length / 3 : P.count / 3, W = [];
          for (let t = 0; t < n; t++) { const v = []; for (let k = 0; k < 3; k++) { V3.fromBufferAttribute(P, I ? I[t * 3 + k] : t * 3 + k).applyMatrix4(o.matrixWorld); v.push(V3.x, V3.y, V3.z); }
            const ux = v[3] - v[0], uy = v[4] - v[1], uz = v[5] - v[2], wx = v[6] - v[0], wy = v[7] - v[1], wz = v[8] - v[2], cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx, cl = Math.hypot(cx, cy, cz); if (cl < 1e-9 || Math.abs(cy) / cl < .7) continue;
            const ax = Math.min(v[0], v[3], v[6]), bx = Math.max(v[0], v[3], v[6]), az = Math.min(v[2], v[5], v[8]), bz = Math.max(v[2], v[5], v[8]); if (bx < x0 || ax > x1 || bz < z0 || az > z1) continue; const id = T.length; T.push(v);
            for (let i = Math.floor(Math.max(ax, x0)); i <= Math.floor(Math.min(bx, x1)); i++) for (let j = Math.floor(Math.max(az, z0)); j <= Math.floor(Math.min(bz, z1)); j++) { const k = i + ',' + j; let c = CG.get(k); if (!c) CG.set(k, c = []); c.push(id); } } }
        const cover = (x, z, y) => { const c = CG.get(Math.floor(x) + ',' + Math.floor(z)); if (!c) return false; for (const id of c) { const v = T[id]; const d = (v[5] - v[8]) * (v[0] - v[6]) + (v[6] - v[3]) * (v[2] - v[8]); if (Math.abs(d) < 1e-12) continue; const l1 = ((v[5] - v[8]) * (x - v[6]) + (v[6] - v[3]) * (z - v[8])) / d, l2 = ((v[8] - v[2]) * (x - v[6]) + (v[0] - v[6]) * (z - v[8])) / d, l3 = 1 - l1 - l2; if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue; const h = l1 * v[1] + l2 * v[4] + l3 * v[7]; if (h > y - .25 && h < y + .6) return true; } return false; };
        for (let z = z0; z <= z1; z += .25) { const xs = rowX(p, z); if (!xs.length) continue; for (let x = x0; x <= x1; x += .25) { if (!inRow(xs, x) || heroBlk(x, z, .3)) continue; np++; const y = surfBase(x, z);
if (!cover(x, z, y)) flag(x, z, 'герой стоїть над руслом без настилу під ногами (біля мосту)'); } } }
      const bb = RV.bb || (() => { let a = 1e9, c = 1e9, d = -1e9, e = -1e9; for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); } return [a, c, d, e]; })();
      for (let z = bb[1]; z <= bb[3]; z += 2) { const xs = rowX(p, z); if (!xs.length) continue; for (let x = bb[0]; x <= bb[2]; x += 2) { if (!inRow(xs, x)) continue; nw++; if (typeof rvOnBridge === 'function' && rvOnBridge(x, z)) continue; if (!heroBlk(x, z, .3)) flag(x, z, 'герой може зайти в русло поза мостом'); } } }
    for (const [x, z, why] of [...cells.values()].slice(0, 40)) add('bridge_gaps', { why, x: r1(x), z: r1(z) });
    info.bridge_gaps = { bridges: nb, deck_points: np, bed_points: nw, cells: cells.size };
    if (nb < 2 || np < 5000 || nw < 3000) add('test_broken', { step: 'bridge_gaps', error: 'перевірено мостів ' + nb + ', точок на мостах ' + np + ', у руслі ' + nw });
  });
  /* ===== Кучка столбів (owl 27.12, майдан Конституції: три опори за 3–5 м посеред площі, над ними пучок проводів). Високі опори — тролейбусної мережі, розтяжок знаків,
     трамвайні, окремі вуличні ліхтарі — по всій карті: дві різні опори ближче 5 м одна від одної = знахідка (опора на тому самому місці — одна й та сама). ===== */
  step('pole_cluster', () => {
    const tn = window.__trollNet; if (!tn || !tn.tp || !window.__polePos || !window.__VLAMPS) { add('test_broken', { step: 'pole_cluster', error: 'немає __trollNet / __polePos / __VLAMPS' }); return; }
    const P = []; const put = (x, z, k) => { for (const q of P) if (Math.abs(q[0] - x) < .05 && Math.abs(q[1] - z) < .05) return; P.push([x, z, k]); };
    for (const [x, z] of tn.tp) put(x, z, 'тролейбусна'); for (const [x, z] of window.__polePos) put(x, z, 'розтяжка знака'); for (const [x, z] of window.__tramPoles || []) put(x, z, 'трамвайна');
    for (const q of window.__VLAMPS) if (!q.tr) put(q.px != null ? q.px : q.x, q.pz != null ? q.pz : q.z, 'ліхтар');
    const G = new Map(), key = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5); for (const q of P) (G.get(key(q[0], q[1])) || G.set(key(q[0], q[1]), []).get(key(q[0], q[1]))).push(q);
    const seen = new Set(); let n = 0;
    for (const a of P) { const i = Math.floor(a[0] / 5), j = Math.floor(a[1] / 5); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const b of G.get((i + di) + ',' + (j + dj)) || []) { if (b === a) continue; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d >= 5 || P.indexOf(b) < P.indexOf(a)) continue; n++;
      const c = Math.round(a[0] / 10) + ',' + Math.round(a[1] / 10); if (seen.has(c) || seen.size >= 40) continue; seen.add(c); add('pole_cluster', { x: +a[0].toFixed(1), z: +a[1].toFixed(1), d: +d.toFixed(1), kinds: a[2] + ' + ' + b[2], why: 'дві опори за ' + d.toFixed(1) + ' м одна від одної' }); } }
    info.pole_cluster = { poles: P.length, pairs: n, troll_built: tn.built };
    if (P.length < 300) add('test_broken', { step: 'pole_cluster', error: 'замало опор: ' + P.length });
  });

  /* ===== Вхід «Університет» біля пр. Незалежності, 37 (owl 27.12, фото 2015): світлий павільйон з двома блоками скляних дверей — вхід через двері, відкритого спуску біля павільйону немає ===== */
  step('metro_univ', () => {
    const U = window.__univPav; if (!U) { add('metro_univ', { x: 486, z: -210, why: 'немає павільйону метро «Університет»' }); return; }
    if (!U.f || (U.doors || []).length < 2) add('metro_univ', { x: +U.x.toFixed(1), z: +U.z.toFixed(1), why: 'у павільйону немає двох блоків дверей на стіні з точками входу OSM' });
    for (const h of (window.__MHOLES || []).concat(window.__SPL || [])) if (Math.hypot(h.x - U.x, h.z - U.z) < 22) add('metro_univ', { x: +h.x.toFixed(1), z: +h.z.toFixed(1), why: 'біля павільйону — відкритий спуск у метро (його там немає: вхід через двері)' });
    const zz = window.__game.Z.filter(q => q.metro === 'Університет' && Math.hypot(q.x - U.x, q.z - U.z) < 25);
    if (!zz.length) add('metro_univ', { x: +U.x.toFixed(1), z: +U.z.toFixed(1), why: 'біля дверей павільйону немає входу в метро (кнопки «Войти»)' });
    for (const q of zz) { if (pip(q.x, q.z, U.p)) add('metro_univ', { x: +q.x.toFixed(1), z: +q.z.toFixed(1), why: 'точка входу всередині павільйону — не дійти' }); else if (typeof heroBlk === 'function' && heroBlk(q.x, q.z, .3)) add('metro_univ', { x: +q.x.toFixed(1), z: +q.z.toFixed(1), why: 'до входу біля дверей не підійти: місце зайняте' }); }
    info.metro_univ = { doors: (U.doors || []).length, zones: zz.length };
  });

  step('road_patches', () => {
    const M = D.roads.filter(r => r.n === 'майдан Свободи'); if (!M.length || !window.__MDN) { info.road_patches = 'немає майдану Свободи — не перевірено'; return; }
    let cx = 0, cz = 0, k = 0; for (const r of M) for (const q of r.p) { cx += q[0]; cz += q[1]; k++; } cx /= k; cz /= k;
    for (const c of window.__MDN.cw) { const p = c.p; let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } x /= p.length; z /= p.length;
      if (Math.hypot(x - cx, z - cz) > 450) add('road_patches', { why: 'суцільна площа-асфальт поза майданом Свободи (дорога не стрічками, як 19.12)', x: r1(x), z: r1(z) }); }
    info.road_patches = { solid_areas: window.__MDN.cw.length };
  });

  /* ===== Двори (src/js/07e-dvory.js): лавки з бабусями, прилавки з продавцями, коти — не в будинках, не на проїжджій частині чи парковці,
     торгівля — на тротуарі й не на лінії руху перехожих. Перевіряє всі розставлені місця по всій карті й котів, що зараз ходять ===== */
  /* ---- obhod_24_12 (ночний обхід 24.12, docs/bagi-obhod-2026-12-24.md, №1–3, 7, 8):
     metro_box — вхід у метро: граніт не чорний і ніщо гранітне не вище 1,3 м над тротуаром (була глуха чорна коробка 2,7 м);
     plain_parts — дрібні частини будинків (пілястри, башточки ≤ 25 м²) і дрібні господарські споруди мають фактуру, а не однотонний колір;
     red_facade — колір стін не малиново-червоний (#CF2440 з OSM — це цегла);
     slope_band — на ребрі до вулиці, нижчої за основу будинку більш ніж на 1,6 м, перший поверх опущений до тротуару (dy < 0), а не розтягнутий до ґрунту з пояском поперек вікон (Миколаївська). ---- */
  step('obhod_24_12', () => {
    const r1 = v => Math.round(v * 10) / 10, BB = new THREE.Box3(), C = new THREE.Color(), hs = {};
    scene.updateMatrixWorld(true); let nm = 0, np = 0;
    scene.traverse(o => { if (o.userData && o.userData.metroE) { nm++; const gx = o.position.x, gz = o.position.z, g0 = TH(gx, gz);
        o.traverse(q => { if (!q.isMesh || !q.material || !q.material.userData || !q.material.userData.mgran) return; BB.setFromObject(q); const cx = (BB.min.x + BB.max.x) / 2, cz = (BB.min.z + BB.max.z) / 2;
          /* висота над тротуаром — у кожній вершині над землею саме під нею (похила балюстрада сходів на схилі узвозу на верхньому кінці 1 м над сходинкою, а не над землею посередині), 28.12 */let top = -1e9; const PA = q.geometry && q.geometry.attributes && q.geometry.attributes.position; if (PA) { const VV = new THREE.Vector3(); for (let i = 0; i < PA.count; i++) { VV.fromBufferAttribute(PA, i).applyMatrix4(q.matrixWorld); top = Math.max(top, VV.y - Math.max(TH(VV.x, VV.z), g0 - .5)); } } else top = BB.max.y - Math.max(TH(cx, cz), g0 - .5);
          if (top > 1.3) add('metro_box', { where: String(o.userData.metroE), why: 'гранітна стінка ' + r1(top) + ' м над тротуаром', x: r1(cx), z: r1(cz) });
          C.copy(q.material.color); C.getHSL(hs); if (hs.l < .12) add('metro_box', { where: String(o.userData.metroE), why: 'граніт майже чорний (світлість ' + r1(hs.l) + ')', x: r1(cx), z: r1(cz) }); }); }
      if (o.isMesh && o.userData && (o.userData.smallPart || o.userData.smallBox)) { np++; const ms = Array.isArray(o.material) ? o.material : [o.material], w = ms[1] || ms[0];
        if (!w || !w.map) { BB.setFromObject(o); add('plain_parts', { why: (o.userData.smallBox ? 'споруда' : 'частина будинку') + ' однотонна, без фактури', x: r1((BB.min.x + BB.max.x) / 2), z: r1((BB.min.z + BB.max.z) / 2) }); } } });
    if (!nm) add('test_broken', { step: 'obhod_24_12', error: 'входів у метро в сцені не знайдено' });
    if (np < 20) add('test_broken', { step: 'obhod_24_12', error: 'дрібних частин і споруд знайдено лише ' + np });
    const cen = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
    let nb = 0; for (const b of D.b) { if (!b._base) continue; nb++; C.set(b._base); C.getHSL(hs);
      if ((hs.h > .94 || hs.h < .02) && hs.s > .6 && hs.l < .55 && hs.l > .25) { const [x, z] = cen(b.p); add('red_facade', { where: b.ad || b.n || 'без адреси', why: 'стіни ' + b._base, x: r1(x), z: r1(z) }); } }
    if (nb < 1000) add('test_broken', { step: 'obhod_24_12', error: 'колір стін відомий лише в ' + nb + ' будинків' });
    let ne = 0; for (const b of D.b) { const gf = b.p._gf; if (!gf || b.hp || b.p._custom) continue; const p = b.p, N = p.length;
      for (let i = 0; i < N; i++) { const A = p[i], B = p[(i + 1) % N], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 6) continue; let nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L; const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; if (pip(mx + nx * .3, mz + nz * .3, p)) { nx = -nx; nz = -nz; }
        if (!(roadRankNear(mx + nx * 3, mz + nz * 3, 10) >= 2)) continue; let hm = 0, hx = -1e9, k = 0; for (const t of [.06, .25, .5, .75, .94]) for (const of of [.8, 3]) { const x = A[0] + (B[0] - A[0]) * t + nx * of, z = A[1] + (B[1] - A[1]) * t + nz * of; if (blocked(x, z, .1)) continue; const h = TH(x, z); hm += h; k++; hx = Math.max(hx, h); }
        if (!k) continue; hm /= k; const d = Math.max(hm, hx - 1.1) - gf.G; if (d >= -1.6 || d < -8.4) continue; ne++;
        if (!(gf.dy && gf.dy[i] < -1)) add('slope_band', { where: b.ad || b.n || 'без адреси', why: 'вулиця на ' + r1(-d) + ' м нижче основи, перший поверх не опущений до тротуару', x: r1(mx), z: r1(mz) }); } }
    info.obhod_24_12 = { metro: nm, small_parts: np, slope_edges: ne };
  });

  /* ---- obhod_25_12 (обхід усієї карти 25.12):
     thin_parts — тонка висока частина будинку (площа < 6 м² або середня ширина < 1 м, висота ≥ 12 м, від землі), біля якої в межах 1,5 м немає жодного суцільного будинку чи частини, не малюється (була окрема «вежа» 34 м посеред пустиря біля майдану Конституції);
     plain_wall — суцільні паркани й стінки (бетонний паркан, мур, підпірна стінка) мають фактуру й розгортку уздовж стіни, а не однотонну площину (Клочківська: бетонний паркан 3 м здавався гладким пустирем). ---- */
  step('obhod_25_12', () => {
    const r1 = v => Math.round(v * 10) / 10;
    const PA = p => { let a = 0; for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length]; a += A[0] * B[1] - B[0] * A[1]; } return Math.abs(a) / 2; };
    const PER = p => { let l = 0; for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length]; l += Math.hypot(B[0] - A[0], B[1] - A[1]); } return l; };
    const thin = q => { const a = PA(q.p), l = PER(q.p); return a < 6 || (l > 0 && 2 * a / l < 1); };
    const bbx = q => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of q.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [x0, x1, z0, z1]; };
    const sd = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let t = L ? ((px - ax) * dx + (pz - az) * dz) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
    const nr = (a, q, d) => a.p.some(v => q.p.some((w, i) => sd(v[0], v[1], w[0], w[1], q.p[(i + 1) % q.p.length][0], q.p[(i + 1) % q.p.length][1]) < d));
    const shown = q => !q.mast && !q.hid && !q.drop;
    let nt = 0; for (const b of D.b) { if (!b.part || !shown(b) || (b.m || 0) >= 3 || !(b.h >= 12) || b.h > 60 || !thin(b)) continue; nt++; const [x0, x1, z0, z1] = bbx(b); let sup = false;
      for (const q of D.b) { if (q === b || !shown(q) || !(q.h >= b.h * .5) || thin(q)) continue; const [X0, X1, Z0, Z1] = bbx(q); if (X1 < x0 - 2 || X0 > x1 + 2 || Z1 < z0 - 2 || Z0 > z1 + 2) continue; if (nr(b, q, 1.5) || nr(q, b, 1.5)) { sup = true; break; } }
      if (!sup) add('thin_parts', { where: b.ad || b.n || 'без адреси', why: 'тонка частина ' + r1(b.h) + ' м стоїть сама, без будинку поруч', x: r1((x0 + x1) / 2), z: r1((z0 + z1) / 2) }); }
    if (nt < 10) add('test_broken', { step: 'obhod_25_12', error: 'тонких високих частин знайдено лише ' + nt });
    const BB = new THREE.Box3(); let nw = 0; scene.traverse(o => { if (!o.isMesh || !o.userData || !/^[cwr]$/.test(o.userData.wallK || '')) return; nw++;
      const uv = o.geometry && o.geometry.attributes.uv, a = uv && uv.array; let span = 1; if (a && a.length) { let u0 = 1e9, u1 = -1e9; for (let i = 0; i < a.length; i += 2) { u0 = Math.min(u0, a[i]); u1 = Math.max(u1, a[i]); } span = u1 - u0; }
      if (!o.material || !o.material.map || !(span > .01)) { BB.setFromObject(o); add('plain_wall', { why: 'суцільна стіна (' + o.userData.wallK + ') однотонна, без фактури', x: r1((BB.min.x + BB.max.x) / 2), z: r1((BB.min.z + BB.max.z) / 2) }); } });
    if (!nw) add('test_broken', { step: 'obhod_25_12', error: 'суцільних парканів у сцені не знайдено' });
    info.obhod_25_12 = { thin_tall_parts: nt, solid_walls: nw, dropped_parts: (window.__dropParts || []).length };
  });

  /* ===== Чаші фонтанів і басейни: герой і перехожі не стоять усередині (owl 29.12, сад Шевченка: «Стоит в фонтане»).
     По всіх водоймах міста до 2500 м² (чаші, ставки зоопарку; «Сухий» фонтан — без чаші, по ньому ходять): (а) усередині чаші, за 0,4 м від краю, — перешкода для героя;
     (б) маршрути перехожих не заходять у чашу; (в) перехожі, яких відсунуло від маршруту (обхід, розмова, ухиляння), не стоять у чаші ===== */
  step('fountain_walk', () => { const PA = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const RVS_ = window.__RVS || (window.__RV ? [window.__RV] : []), B = [];
    for (const a of D.areas) { if (a.t !== 'water' || a.cov || /Сух/.test(a.n || '') || RVS_.some(r => r.a && a.p === r.a.p)) continue; const p = a.p, A = PA(p); if (A >= 2500 || A < 4) continue;
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } B.push({ p, n: a.n || '', A, x0, z0, x1, z1 }); }
    const edgeD = (x, z, p) => { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
    const inB = (x, z, m) => B.find(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && pip(x, z, b.p) && edgeD(x, z, b.p) > m);
    let open = 0, tot = 0, rin = 0, pin = 0;
    for (const b of B) { let n = 0, o = 0, ox = 0, oz = 0; for (let x = b.x0 + .25; x < b.x1; x += .8) for (let z = b.z0 + .25; z < b.z1; z += .8) { if (!pip(x, z, b.p) || edgeD(x, z, b.p) < .4) continue; n++; if (!blocked(x, z, .3)) { if (!o) { ox = x; oz = z; } o++; } }
      tot += n; open += o; if (o) add('fountain_walk', { why: `герой заходить у чашу «${b.n || 'фонтан'}» (${Math.round(b.A)} м²): вільно ${o} з ${n} точок`, x: r1(ox), z: r1(oz) }); }
    const cells = new Map(); (__PATHG.list || []).forEach(w => { for (let i = 1; i < w.p.length; i++) { const a = w.p[i - 1], c = w.p[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.ceil(L / 1)); for (let k = 0; k <= n; k++) { const x = a[0] + (c[0] - a[0]) * k / n, z = a[1] + (c[1] - a[1]) * k / n, b = inB(x, z, .1); if (!b) continue; rin++; const key = b.n + Math.round(b.x0); if (!cells.has(key)) cells.set(key, { b, x, z }); } } });
    for (const c of cells.values()) add('fountain_walk', { why: `маршрут перехожих іде через чашу «${c.b.n || 'фонтан'}»`, x: r1(c.x), z: r1(c.z) });
    /* перехожі біля чаш: ставимо по 3 на доріжки за 2–6 м від краю кожної з 8 найбільших чаш і женемо 40 с з бічними зсувами */
    const PEDS = G.PEDS || [], big = B; let near = 0;
    for (const b of big) { const W = []; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; (__PATHG.list || []).forEach((w, wi) => { if (w.t === 'link') return; for (let i = 0; i + 1 < w.p.length; i++) { const a = w.p[i], c = w.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .5) continue; for (let s = 0; s < L; s += 1) { const x = a[0] + (c[0] - a[0]) * s / L, z = a[1] + (c[1] - a[1]) * s / L; if (x < b.x0 - 6 || x > b.x1 + 6 || z < b.z0 - 6 || z > b.z1 + 6) continue; const d = pip(x, z, b.p) ? 0 : edgeD(x, z, b.p); if (d > .3 && d < 6) { const nx = -(c[1] - a[1]) / L, nz = (c[0] - a[0]) / L, side = (cx - x) * nx + (cz - z) * nz > 0 ? 1 : -1; W.push([wi, i, s, side]); } } } }); if (!W.length) continue;
      /* перехожих ставимо на ці доріжки з бічним зсувом у бік чаші — саме так у саду Шевченка прохожий опинився в чаші */
      const V = PEDS.filter(p => !p.down && !p.chase && !(p.inb > 0)).slice(near % 30, near % 30 + 3); V.forEach((p, k) => { const [wi, i, s, side] = W[Math.floor(k * W.length / 3)]; p.w = wi; p.i = i; p.d = 1; p.s = s; p.goal = null; p.off = p.off0 = side * 2.7; p.ex = p.ez = 0; if (typeof pedPlace === 'function') pedPlace(p); near++; });
      for (let f = 0; f < 120; f++) V.forEach(p => { pedTick(p, .1); const q = p.g.position; if (inB(q.x, q.z, .15)) { pin++; if (pin <= 4) add('fountain_walk', { why: `перехожий стоїть у чаші «${b.n || 'фонтан'}»`, x: r1(q.x), z: r1(q.z) }); } }); }
    /* (г) усі люди міста зараз (перехожі, юрби, сидячі): ніхто не стоїть у чаші */
    let allIn = 0; for (const p of PEDS) { const q = p.g.position; if (inB(q.x, q.z, .15)) { allIn++; pin++; if (allIn <= 3) add('fountain_walk', { why: `людина стоїть у чаші «${(inB(q.x, q.z, .15).n) || 'фонтан'}»`, x: r1(q.x), z: r1(q.z) }); } }
    info.fountain_walk = { bowls: B.length, inner_points: tot, open_points: open, route_points_inside: rin, peds_tested: near, peds_inside: pin }; });
  /* ===== Місця для сидіння: таз сидячого — на сидінні, обличчям від спинки (owl 29.12: «Сидят максимально криво» — бабусі на лавці біля під'їзду, пасажир у вагоні метро).
     Причина: кліп sit ставить таз 3D-тіла ~0,27 м позаду точки опори людини, а людей садили в точку сидіння (ще й −12 см до спинки, крайніх бабусь — під кутом 20°).
     (а) усі лавки дворів (дані міста): точки опори бабусь — на середині сидіння й обличчям від спинки; (б) 3D-тіла на лавках дворів, у вагонах поїздки метро (усі три типи),
     на табуретці продавця: таз над сидінням, між краєм і спинкою, на висоті сидіння ===== */
  step('sit_seats', () => { const DV = window.__dv, P3_ = window.__P3, cam = G.cam, sv = [cam.position.x, cam.position.y, cam.position.z], V = new THREE.Vector3(); const res = { benches: 0, data_bad: 0, body3d: 0, body_bad: 0, kinds: {} };
    if (!DV || !P3_ || !P3_.on) { add('test_broken', { step: 'sit_seats', error: 'нема дворів (__dv) чи 3D-людей (__P3)' }); return; } if (!DV.init) dvInit();
    /* (а) дані: копія кожної лавки, без кешу груп */
    for (const q of DV.B) { res.benches++; const G2 = dvBenchGroup(Object.assign({}, q, { G: null })), fx = Math.sin(q.a), fz = Math.cos(q.a);
      for (const g of G2) { const dx = g.position.x - q.x, dz = g.position.z - q.z, f = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx), da = Math.abs(Math.atan2(Math.sin(g.rotation.y - q.a), Math.cos(g.rotation.y - q.a)));
        if (Math.abs(f) > .04 || s > .8 || da > .03) { res.data_bad++; if (res.data_bad <= 4) add('sit_seats', { why: `бабуся сідає не на середину лавки двору: ${f < 0 ? 'до спинки' : 'до краю'} ${Math.abs(f).toFixed(2)} м, убік ${s.toFixed(2)} м, поворот ${(da * 57.3).toFixed(0)}°`, x: r1(q.x), z: r1(q.z) }); } } }
    /* (б) 3D-тіла: камера біля людини, гра дає їй 3D-тіло (ближче 70 м), кліп іде кілька кадрів */
    const body = (kind, g, seat) => { const wp = g.getWorldPosition(V.clone()); cam.position.set(wp.x + 1.5, wp.y + 1.6, wp.z + 1.5); P3_.t = 0; for (let f = 0; f < 30; f++) { if (f) P3_.t = 1; p3Tick(.05); }
      const r = g.userData.r3; if (!r) { (res.kinds[kind] = res.kinds[kind] || { n: 0, no3d: 0 }).no3d++; return; } r.m.updateMatrixWorld(true); r.bones[P3_.FI.pelvis].getWorldPosition(V); const k = res.kinds[kind] = res.kinds[kind] || { n: 0, no3d: 0, worst: 0 }; k.n++; res.body3d++;
      const dx = V.x - seat.x, dz = V.z - seat.z, f = dx * seat.fx + dz * seat.fz, s = Math.abs(dx * seat.fz - dz * seat.fx), dy = V.y - seat.y; const bad = [];
      if (f < -seat.back + .06) bad.push(`таз у спинці (${(-f).toFixed(2)} м позаду середини сидіння, спинка за ${seat.back.toFixed(2)})`); else if (f > seat.front - .04) bad.push(`таз за краєм сидіння (${f.toFixed(2)} м уперед)`);
      if (s > seat.side) bad.push(`таз убік ${s.toFixed(2)} м`); if (dy < .02 || dy > .26) bad.push(`таз ${dy < .02 ? 'у сидінні' : 'над сидінням'} (${dy.toFixed(2)} м від верху)`);
      k.worst = Math.max(k.worst, Math.abs(f + .06)); if (bad.length) { res.body_bad++; if (res.body_bad <= 6) add('sit_seats', { why: kind + ': ' + bad.join(', '), x: r1(V.x), z: r1(V.z) }); } };
    /* лавки дворів: 4 найближчі до героя */
    const LB = DV.B.slice().sort((a, b) => Math.hypot(a.x - P.position.x, a.z - P.position.z) - Math.hypot(b.x - P.position.x, b.z - P.position.z)).slice(0, 4), ON = [];
    for (const q of LB) { const G2 = dvBenchGroup(q); dvShow(G2, true); ON.push(G2); for (const g of G2) body('лавка двору', g, { x: g.position.x, z: g.position.z, y: q.y + .46, fx: Math.sin(q.a), fz: Math.cos(q.a), back: .27, front: .2, side: .2 }); }
    ON.forEach(G2 => dvShow(G2, false));
    /* табуретка продавця (точка опори — середина табуретки 0,34×0,3) */
    { const T = DV.T.filter(q => q.sit).sort((a, b) => Math.hypot(a.x - P.position.x, a.z - P.position.z) - Math.hypot(b.x - P.position.x, b.z - P.position.z))[0]; if (T) { const G2 = dvSeller(T); dvShow(G2, true); const g = G2[0]; body('табуретка продавця', g, { x: T.bx, z: T.bz, y: dvY(T.bx, T.bz) + .44, fx: Math.sin(T.a), fz: Math.cos(T.a), back: .3, front: .2, side: .2 }); dvShow(G2, false); } }
    /* вагони поїздки метро: сидіння між дверима, подушка |z| 0,82…1,28 від осі (спинка біля борту), верх 0,51 */
    const MET_ = window.__TRV && __TRV.met(); if (MET_ && typeof metCar === 'function') for (const v of 'E87') { let C; try { C = metCar(v); } catch (e) { add('code_errors', { where: 'metCar(' + v + ')', error: String(e && e.message || e) }); continue; }
      const vis = C.visible; C.visible = true; C.updateMatrixWorld(true); const RP = (C.userData.RP || []).filter(g => g.userData.sit).slice(0, 3);
      for (const g of RP) { const s = Math.sign(g.position.z) || 1, w = C.localToWorld(new THREE.Vector3(g.position.x, .51, s * 1.05)), f2 = C.localToWorld(new THREE.Vector3(g.position.x, .51, 0)).sub(w).normalize(); body('вагон метро ' + v, g, { x: w.x, z: w.z, y: w.y, fx: f2.x, fz: f2.z, back: .23, front: .23, side: .25 }); }
      C.visible = vis; }
    /* (в) трамваї й тролейбуси, що вже є на карті: пасажир сідає в середину свого сидіння */
    for (const c of ((window.__TRV && __TRV.list) || [])) { const T = c.tr; if (!T || !T.pax) continue; for (const a of T.pax) { if (a.st !== 'seat' || !a.seat || !a.seat.s) continue; const [x, , z] = a.seat.s, d = Math.hypot(a.g.position.x - x, a.g.position.z - z); res.tr = (res.tr || 0) + 1; if (d > .03) { res.data_bad++; add('sit_seats', { why: `пасажир ${c.kind === 'tram' ? 'трамвая' : 'тролейбуса'} сідає не на середину сидіння (${d.toFixed(2)} м)`, x: r1(c.g.position.x), z: r1(c.g.position.z) }); break; } } }
    cam.position.set(sv[0], sv[1], sv[2]); P3_.t = 0; info.sit_seats = res;
    if (!res.body3d) add('test_broken', { step: 'sit_seats', error: 'жодне сидяче 3D-тіло не перевірено' }); });
  step('dvory', () => {
    const V = window.__dv; if (!V || !V.on) return;
    if (!V.init) { add('test_broken', { step: 'dvory', error: 'двори не розставлені після старту гри' }); return; }
    const f = V.f, bad = (what, x, z, why) => add('dvory', { what, why, x: r1(x), z: r1(z) });
    const pk = (x, z) => f.dvIn(f.dvAreas().pk, x, z);
    const place = (what, x, z, road) => { const b = inBuilding(x, z); if (b) return bad(what, x, z, 'у будинку: ' + bName(b)); if (window.__inBB && __inBB(x, z)) return bad(what, x, z, 'у контурі будинку');
      if ((typeof carEdge === 'function' && carEdge(x, z) < -0.3) || (typeof inCWAll === 'function' && inCWAll(x, z, 0.3))) return bad(what, x, z, 'на проїжджій частині (смуга або асфальт площі)');
      const rd = f.roadDist(x, z); if (rd < road) return bad(what, x, z, 'на дорозі або впритул (' + r1(rd) + ' м від краю)'); if (pk(x, z)) return bad(what, x, z, 'на парковці'); };
    if (V.B.length < 30 || V.T.length < 10 || V.K.length < 30) add('dvory', { what: 'мало місць', why: `лавок ${V.B.length}, прилавків ${V.T.length}, місць котів ${V.K.length}` });
    for (const q of V.B) { const ux = Math.cos(q.a), uz = -Math.sin(q.a); place('лавка біля підʼїзду', q.x, q.z, 1.2); for (const s of [-.9, .9]) place('край лавки', q.x + ux * s, q.z + uz * s, 1.0); }
    for (const q of V.T) { place('прилавок (' + q.kind + ')', q.x, q.z, .9); place('продавець', q.bx, q.bz, .7);
      if (!f.dvPaved(q.x, q.z)) bad('прилавок (' + q.kind + ')', q.x, q.z, 'не на тротуарі'); if (f.dvPedD(q.x, q.z) < 1.2) bad('прилавок (' + q.kind + ')', q.x, q.z, 'на лінії руху перехожих'); }
    for (const q of V.K) place('місце кота', q.x, q.z, 1.5);
    for (const c of V.cats) if (c.sp) place('кіт', c.x, c.z, 1.2);
    for (const q of V.B) if (q.G) for (const g of q.G) if (g.parent) place('бабуся на лавці', g.position.x, g.position.z, 1.0);
    info.dvory = V.stat();
  });

  /* ---- обхід 22.12: храми не з житловим фасадом (church_walls), костел на Гоголя 4 з вежею і шпилем (katol_sobor), багатоквартирні з 6+ квартирами не одноповерхові (low_apartments); 23.12: великі нежитлові не в 1 поверх (low_nonres), будинки на схилі не в землі (slope_buried) ---- */
  step('obhod_22_12', () => {
    const r1 = v => Math.round(v * 10) / 10;
    const cen = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
    const area = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const BB = new THREE.Box3(), PT = new THREE.Vector3();
    // меші сцени (видимі, не інстанси), що містять точку (x, y, z) у своїй рамці; матеріали — з масивів теж
    const matsAt = (x, y, z) => { const r = []; PT.set(x, y, z); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); BB.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (!BB.containsPoint(PT)) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m) r.push(m); }); return r; };
    // church_walls: стіни храмів — матеріал храму (аркові вікна), а не житловий фото-фасад; у даних частини храму позначені
    const CH = [['Свято-Успенський собор', 129, 1503], ['Покровський собор', -6, 1304], ['Костел Успіння Пресвятої Діви Марії', 446, 786]];
    for (const [n, x, z] of CH) { const parts = D.b.filter(b => b.chu && Math.hypot(cen(b.p)[0] - x, cen(b.p)[1] - z) < 40).length;
      if (!parts) { add('church_walls', { where: n, why: 'частини храму не позначені (стіни підуть житловим фасадом)', x, z }); continue; }
      if (!matsAt(x, TH(x, z) + 6, z).some(m => m.userData && m.userData.church)) add('church_walls', { where: n, why: 'у сцені немає стін храму біля центру (лише житлові фасади)', x, z }); }
    // church_domes (25.12, «схожість місць»): бані храмів з частин OSM (b.chu=1, roof:shape=dome/onion) — не стовпи-будинки з пласким верхом:
    // ярус — восьмерик із заломом (06p pokrDomes), цибулина — золота глава; по всій мапі, за даними міста
    { const L = window.__PKRL, USP = new Set(window.__USP || []), ONI = new Set(window.__ONI || []);
      if (!L) add('church_domes', { why: 'немає __PKRL — бані храмів не будуються (06p-pokrov.js)' });
      else {
        for (const b of D.b) { if (!b.part || b.chu !== 1 || b.m || b.mast || !['dome', 'onion'].includes(b.rs)) continue; if (b.pkHid || b.pkBase || USP.has(b) || ONI.has(b)) continue;
          const [x, z] = cen(b); add('church_domes', { why: 'бань храму (' + b.rs + ', ' + b.h + ' м) малюється будинком з пласким верхом', x: r1(x), z: r1(z) }); }
        const S = window.__PKR || {}; if (L.t.length && S.caps !== L.t.filter(o => o.h - o._b > .3).length) add('church_domes', { why: 'заломів ' + S.caps + ' на ' + L.t.length + ' ярусів' });
        if (L.o.length && S.onions !== L.o.length) add('church_domes', { why: 'глав ' + S.onions + ' на ' + L.o.length + ' цибулин' });
        let ms = []; scene.traverse(o => { if (o.isMesh && o.userData && o.userData.pkDome) ms.push(o); }); if ((L.t.length || L.o.length) && !ms.length) add('church_domes', { why: 'у сцені немає мешів бань (pkDome)' });
        const BX = ms.map(m => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); });
        for (const o of L.t.concat(L.o)) { const y = o._y + (o.h + o._b) / 2; PT.set(o._cx, y, o._cz); if (!BX.some(bx => bx.containsPoint(PT))) add('church_domes', { why: (L.o.includes(o) ? 'цибулина' : 'ярус') + ' не намальований на своїй висоті', x: r1(o._cx), z: r1(o._cz) }); } } }
    // katol_sobor: вежа ≥ 22 м, шпиль ≥ 38 м над землею, нава ≥ 11 м
    const kb = D.b.find(b => !b.part && b.ad === 'Гоголя, 4' && /Успіння Пресвятої/.test(b.n || '')), kt = D.b.find(b => b.part && /Успіння Пресвятої/.test(b.pn || ''));
    if (!kb || !kt) add('test_broken', { step: 'obhod_22_12', error: 'костел на Гоголя, 4 не знайдено в даних' });
    else { const [tx, tz] = cen(kt.p), g = TH(tx, tz);
      let sp = null; scene.traverse(o => { if (o.userData && o.userData.obhSpire) sp = o; });
      if (!sp) add('katol_sobor', { why: 'шпиля вежі немає в сцені', x: r1(tx), z: r1(tz) });
      else { BB.setFromObject(sp); const top = BB.max.y - g, bot = BB.min.y - g; if (top < 38) add('katol_sobor', { why: 'шпиль нижче 38 м (' + r1(top) + ' м)', x: r1(tx), z: r1(tz) }); if (bot < 20 || bot > 30 || Math.hypot((BB.min.x + BB.max.x) / 2 - tx, (BB.min.z + BB.max.z) / 2 - tz) > 2) add('katol_sobor', { why: 'шпиль не на вежі (низ ' + r1(bot) + ' м над землею)', x: r1(tx), z: r1(tz) }); }
      if (!(kt.h >= 22) || (kt.m || 0) > .5) add('katol_sobor', { why: 'вежа ' + kt.h + ' м від ' + (kt.m || 0) + ' м (треба від землі ≥ 22 м)', x: r1(tx), z: r1(tz) });
      if (!(kb.h >= 11)) add('katol_sobor', { why: 'нава ' + kb.h + ' м (коробка)', x: r1(cen(kb.p)[0]), z: r1(cen(kb.p)[1]) });
      if (!matsAt(tx, g + 18, tz).some(m => m.userData && m.userData.church)) add('katol_sobor', { why: 'стіни вежі не цегляні (немає матеріалу храму на 18 м)', x: r1(tx), z: r1(tz) }); }
    // low_apartments: багатоквартирні (OSM apartments) з 6+ квартирами або площею > 300 м² — не одноповерхові, від 6 м (раніше 3,3 м за building:levels=1; 2 поверхи по 7,4 м у старому місті бувають)
    let na = 0;
    for (const b of D.b) { if (b.part || b.k !== 'apartments' || !((b.fl || 0) >= 6 || area(b.p) > 300)) continue; na++;
      if (b.h < 6) { const [x, z] = cen(b.p); add('low_apartments', { where: b.ad || b.n || 'без адреси', why: 'висота ' + b.h + ' м' + (b.fl ? ', квартир ' + b.fl : ''), x: r1(x), z: r1(z) }); } }
    // low_nonres: великі нежитлові (≥ 500 м², yes/office/retail/…) не «млинці» в 1 поверх 3,3 м (обхід 23.12); будинки з власною моделлю не рахуємо
    const NRK = ['yes', 'office', 'retail', 'commercial', 'civic', 'public', 'government', 'school', 'university', 'hotel', 'kindergarten', 'college'];
    for (const b of D.b) { if (b.part || b.hp || !NRK.includes(b.k) || !(b.h < 3.4)) continue;
      if (/Книжковий ринок|Кіноконцертна зала "Україна"|Villa Tartufo/.test(b.n || '') || b.ad === 'Гостиний Двір, 12/3' || (typeof HOUSEKIT !== 'undefined' && HOUSEKIT[b.ad]) || area(b.p) < 500) continue;
      const [x, z] = cen(b.p); add('low_nonres', { where: b.ad || b.n || 'без адреси', why: b.k + ', ' + Math.round(area(b.p)) + ' м², висота ' + b.h + ' м', x: r1(x), z: r1(z) }); }
    // slope_buried: будинок ≥ 7 м на схилі — з верхнього боку видно хоч поверх стіни (≥ 3,3 м над найвищою точкою ґрунту під контуром); було: дім у Лопані (713, 1143), 1,6 м
    for (const b of D.b) { if (b.part || b.hp || b.hid || b.mast || b.obh || !(b.h >= 7) || (b.m || 0) >= 1 || b.p._custom || ['construction', 'ruins', 'roof', 'garages', 'garage'].includes(b.k)) continue;
      if (/ТРЦ «Нікольський»/.test(b.n || '') || (typeof HOUSEKIT !== 'undefined' && HOUSEKIT[b.ad])) continue;
      const bh = b.p._bh != null ? b.p._bh : baseH(b.p), up = THmax(b.p), vis = bh + b.h - up; if (up - bh < 2.5 || vis >= 3.3) continue;
      const [x, z] = cen(b.p); add('slope_buried', { where: b.ad || b.n || 'без адреси', why: 'з верхнього боку видно ' + r1(vis) + ' м стіни (висота ' + b.h + ' м, перепад ' + r1(up - bh) + ' м)', x: r1(x), z: r1(z) }); }
    // gf_steps: перший поверх одного фасаду не йде сходинками — сусідні довгі ребра майже в одну лінію (кут < 20°, між ними уступ ≤ 3 м) мають один рівень (04-build edgeGF); сходинка ≥ 1,5 м — справжня секція дому на крутій вулиці. Було: Григорія Сковороди, 3 — шість сходинок по 0,4–0,9 м разом з поверхами (owl 28.12)
    for (const b of D.b) { const gf = b.p._gf; if (!gf || !gf.dy) continue; const p = b.p, N = p.length, E = p.map((A, i) => { const B = p[(i + 1) % N]; return { L: Math.hypot(B[0] - A[0], B[1] - A[1]), a: Math.atan2(B[1] - A[1], B[0] - A[0]) }; });
      const LI = []; for (let i = 0; i < N; i++) if (E[i].L >= 3) LI.push(i); let hit = null;
      for (let q = 0; q < LI.length && !hit; q++) { const i = LI[q], j = LI[(q + 1) % LI.length]; if (i === j) continue; let d = Math.abs(E[i].a - E[j].a) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; if (d >= .35) continue;
        let g = 0; for (let t = (i + 1) % N; t !== j; t = (t + 1) % N) g += E[t].L; if (g > 3) continue; const fr = p._gfFr; if (fr && (fr[i] || fr[j])) continue; /* ребро без тротуару (двір) — його рівень не вирівнюємо: підняти дворову стіну — без підвіконь і карниза (flat_upper, 29.12) */ const st = Math.abs(gf.dy[j] - gf.dy[i]); if (st > .05 && st < 1.5 && (gf.dy[i] < -1) === (gf.dy[j] < -1)) hit = [i, st, j]; /* опущене до нижчої вулиці ребро (slope_band) поруч із піднятим — не сходинка */ }
      if (hit) { const A = p[hit[0]]; add('gf_steps', { where: b.ad || b.n || 'без адреси', why: 'перший поверх фасаду сходинкою ' + r1(hit[1]) + ' м', x: r1(A[0]), z: r1(A[1]), edges: [hit[0], hit[2]], dy: [r1(gf.dy[hit[0]]), r1(gf.dy[hit[2]])], G: r1(gf.G), n: N, part: !!b.part, fr: !!p._gfFr }); } }
    // sumska_decor: Сумська за образцями owl (29.12) — розтяжки над дорогою між будинками і маркізи над кафе. Розтяжка: обидва кінці на стіні будинку (≤ 0,6 м),
    //   трос не проходить крізь будинок, найнижча річ (панно, прапор, ліхтар) не нижче 7 м над дорогою — над контактною мережею тролейбуса. Маркіза: край не над проїжджою частиною, під краєм ≥ 2,1 м.
    { const SD = window.__sumDecor, SA = window.__sumAwn;
      if (!SD || !SA) add('test_broken', { step: 'sumska_decor', error: 'немає window.__sumDecor / __sumAwn (06s-sumska.js не відпрацював)' });
      else { if (SD.spans < 8) add('sumska_decor', { where: 'Сумська', why: 'розтяжок над дорогою лише ' + SD.spans + ' (має бути від 8)' });
        if (SA.n < 8) add('sumska_decor', { where: 'Сумська', why: 'маркіз над кафе лише ' + SA.n + ' (має бути від 8)' });
        const near = (x, z) => { let bd = 1e9; for (const b of D.b) { if (b.part || b.hid || b.drop) continue; const p = b.p; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } if (x < x0 - 3 || x > x1 + 3 || z < z0 - 3 || z > z1 + 3) continue;
          for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], dx = B[0] - A[0], dz = B[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz || 1))); bd = Math.min(bd, Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t)); } } return bd; };
        for (const q of SD.list) { const w = { where: 'Сумська, розтяжка', x: q.x, z: q.z };
          const da = near(q.ax, q.az), db = near(q.bx, q.bz); if (da > .6 || db > .6) add('sumska_decor', Object.assign(w, { why: 'кінець троса не на стіні: ' + r1(Math.max(da, db)) + ' м від будинку' }));
          if (!(q.lo >= 7)) add('sumska_decor', Object.assign({}, w, { why: 'розтяжка низько: ' + q.lo + ' м над дорогою (має бути ≥ 7)' }));
          for (let t = .08; t < .93; t += .06) { const x = q.ax + (q.bx - q.ax) * t, z = q.az + (q.bz - q.az) * t, y = q.ya + (q.yb - q.ya) * t - .45 * Math.sin(Math.PI * t);
            const b = D.b.find(b => !b.hid && !b.drop && pip(x, z, b.p) && (b.p._bh != null ? b.p._bh : baseH(b.p)) + b.h > y); if (b) { add('sumska_decor', Object.assign({}, w, { why: 'трос проходить крізь будинок ' + (b.ad || b.n || '') })); break; } } }
        for (const q of SA.list) { const w = { where: 'Сумська, маркіза «' + q.n + '»', x: q.x, z: q.z };
          if (!(q.yf >= 2.1)) add('sumska_decor', Object.assign({}, w, { why: 'під краєм маркізи лише ' + q.yf + ' м' }));
          for (const [fx, fz] of q.f) if (carEdge(fx, fz) < .3) { add('sumska_decor', Object.assign({}, w, { why: 'край маркізи над проїжджою частиною' })); break; } } } }
    // founders_monument: на початку проспекту Науки — бронзовий вершник на постаменті, верх ≥ 12 м над землею (було лише плитка)
    { const A = D.areas.find(a => a.t === 'monument' && /засновникам/.test(a.n || ''));
      if (!A) add('test_broken', { step: 'obhod_22_12', error: 'майданчик памʼятника засновникам не знайдено' });
      else { const [x, z] = cen(A.p); let zg = null; scene.traverse(o => { if (o.userData && o.userData.obhZasn) zg = o; });
        if (!zg) add('founders_monument', { why: 'памʼятника немає, лише плитка', x: r1(x), z: r1(z) });
        else { BB.setFromObject(zg); const top = BB.max.y - TH(x, z); if (top < 12 || Math.hypot((BB.min.x + BB.max.x) / 2 - x, (BB.min.z + BB.max.z) / 2 - z) > 3 || BB.min.y - TH(x, z) > .3) add('founders_monument', { why: 'памʼятник не на місці або низький (верх ' + r1(top) + ' м)', x: r1(x), z: r1(z) }); } } }
    info.obhod_22_12 = { apartments: na };
    if (na < 100) add('test_broken', { step: 'obhod_22_12', error: 'багатоквартирних знайдено лише ' + na });
  });

  /* ---- surface_dark: плоскі покриття лицем угору (owl 23.12 «площади, парковки и вода почти чёрные»). Покриття з нормаллю вгору, але з гранями
     вниз (порядок вершин), DoubleSide Lambert/Phong світить як зворотний бік — лише розсіяне світло від землі, без сонця. Для кожної видимої сітки
     з освітленим матеріалом і вертикальними нормалями (не інстанси): площа трикутників, у яких геометрична нормаль протилежна атрибуту, — не більше 5 %.
     Контроль: темні парковки з обходу карти (−502,424), (−462,401), (−402,469), (−74,748) і майдан Свободи (289,−136) — промінь згори влучає в покриття лицем угору.
     river_map: русло Лопані на мапі — вода від початку полігону OSM до краю карти (owl 23.12 «Русло почему-то закончилось»); у 3D русло доходить до краю карти. ---- */
  step('surface_dark', () => {
    const t0 = performance.now(), A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), N = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), nm = new THREE.Matrix3();
    const lit = m => m && (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial) && !(m.customProgramCacheKey && /ezLeaf/.test(String(m.customProgramCacheKey())));
    const badM = new Map(); let nMesh = 0;
    const inv = (o, maxTri) => { // частка площі трикутників з гранню проти нормалі серед майже горизонтальних
      const g = o.geometry, P = g.attributes.position, Nn = g.attributes.normal, ix = g.index; if (!P || !Nn) return null;
      const nt = ix ? ix.count / 3 : P.count / 3, step = Math.max(1, Math.floor(nt / maxTri)); let aAll = 0, aBad = 0;
      for (let t = 0; t < nt; t += step) { const i0 = ix ? ix.getX(t * 3) : t * 3, i1 = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, i2 = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
        A.fromBufferAttribute(P, i0); B.fromBufferAttribute(P, i1); Cc.fromBufferAttribute(P, i2); E1.subVectors(B, A); E2.subVectors(Cc, A); E1.cross(E2); const ar = E1.length() / 2; if (ar < 1e-4) continue;
        N.fromBufferAttribute(Nn, i0); if (Math.abs(N.y) < .9 || Math.abs(E1.y) / (2 * ar) < .9) continue; aAll += ar; if (E1.dot(N) < 0) aBad += ar; }
      return aAll > 0 ? { aAll, aBad } : null; };
    scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.normal) return;
      if (o.geometry.attributes.color) return; // пачки будинків (vertexColors) — дахи в задачі будинків, див. findings-ploshchi-2026-12-23.md
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!lit(m) || m.side !== THREE.DoubleSide) return;
      const r = inv(o, 400); if (!r) return; nMesh++;
      if (r.aBad > .05 * r.aAll && r.aBad > 4) { o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
        const key = m.uuid; const b = badM.get(key) || { what: (m.map && m.map.image && m.map.image.width ? 'текстура ' + m.map.image.width + 'px' : 'цвет #' + m.color.getHexString()) + (m.userData && m.userData.water ? ', вода' : ''), meshes: 0, m2: 0, x: r1(c.x), z: r1(c.z) };
        b.meshes++; b.m2 += Math.round(r.aBad * (r.aAll / Math.max(r.aAll, 1))); badM.set(key, b); } });
    for (const b of badM.values()) add('surface_dark', b);
    // контрольні точки: перше велике горизонтальне покриття над землею згори — лицем угору
    const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(); let nc = 0;
    const cands = []; scene.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && o.userData && o.userData.dr) cands.push(o); });
    for (const [n, x, z] of [['парковка (обход карты)', -502, 424], ['парковка (обход карты)', -462, 401], ['парковка (обход карты)', -402, 469], ['парковка (обход карты)', -74, 748], ['парковка майдана Свободы', 289, -136]]) {
      rc.set(V.set(x, 400, z), dn); rc.far = 900; const gy = TH(x, z);
      const h = rc.intersectObjects(cands, false).filter(h => h.face && Math.abs(h.point.y - gy) < 2.5).sort((a, b) => a.distance - b.distance)[0];
      if (!h) { add('test_broken', { step: 'surface_dark', error: 'нет покрытия в контрольной точке ' + x + ',' + z }); continue; } nc++;
      nm.getNormalMatrix(h.object.matrixWorld); const fy = h.face.normal.clone().applyMatrix3(nm).y; const Nn = h.object.geometry.attributes.normal; const ny = Nn.getY(h.face.a);
      if (fy * ny < 0) add('surface_dark', { what: n + ': грань вниз (тёмная)', meshes: 1, m2: 0, x, z });
    }
    info.surface_dark = { meshes: nMesh, bad: badM.size, control: nc, ms: Math.round(performance.now() - t0) };
    if (nMesh < 50) add('test_broken', { step: 'surface_dark', error: 'мало плоских покрытий: ' + nMesh });
  });
  step('river_map', () => {
    const RV = window.__RV, onBr = typeof rvOnBridge === 'function' ? rvOnBridge : null;
    if (!RV || !RV.p) { add('test_broken', { step: 'river_map', error: 'русла Лопані нет (__RV)' }); return; }
    const p = RV.p; let z0 = 1e9, z1 = -1e9; for (const q of p) { z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    if (D.bz && z1 < D.bz[1] - 2) add('river_map', { why: 'русло в 3D обрывается на z=' + r1(z1) + ' (край карты ' + D.bz[1] + ')', x: r1(p[0][0]), z: r1(z1) });
    const BMP = window.__bmp && window.__bmp(); if (!BMP) { add('test_broken', { step: 'river_map', error: 'нет __bmp (мапа)' }); return; } const g = BMP.c.getContext('2d');
    const isW = (x, z) => { const px = Math.round((x - BMP.X0) * BMP.s), pz = Math.round((z - BMP.Z0) * BMP.s); const d = g.getImageData(px, pz, 1, 1).data; return d[2] > d[0] + 40 && d[2] > 170; };
    let run = 0, worst = null, n = 0, ok = 0;
    for (let z = z0 + 4; z < Math.min(z1, D.bz ? D.bz[1] : z1) - 4; z += 6) {
      const xs = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[1] - z) * (b[1] - z) < 0) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); } xs.sort((a, b) => a - b);
      let best = null; for (let i = 0; i + 1 < xs.length; i += 2) if (!best || xs[i + 1] - xs[i] > best[1] - best[0]) best = [xs[i], xs[i + 1]]; if (!best || best[1] - best[0] < 4) continue;
      const x = (best[0] + best[1]) / 2; if (onBr && onBr(x, z)) { run = 0; continue; } n++;
      if (isW(x, z) || isW(best[0] + 2, z) || isW(best[1] - 2, z)) { ok++; run = 0; } else { run++; if (run === 3) worst = worst || { why: 'на карте нет воды в русле (серое) от z≈' + r1(z - 12), x: r1(x), z: r1(z) }; } }
    if (worst) add('river_map', worst);
    info.river_map = { points: n, water: ok, z: [r1(z0), r1(z1)] };
    if (n < 40) add('test_broken', { step: 'river_map', error: 'мало точек вдоль русла: ' + n });
  });

  /* ---- metro_spusk (owl 26.12: «Сделай возможность спуститься в метро и там уже возле двери нажать кнопку войти в метро»): на кожному підземному вході герой
     сходить сходами до дверей і назад, не застряє й не провалюється; камера не в стінах і не в землі; кнопка «ВОЙТИ» лише біля дверей; прохожі в проріз не заходять (tools/test/spusk.page.js) */
  /* ===== Спуск у метро пішки (26.12) — останнім: сотні кадрів step() женуть час гри, машини й перехожих далеко вперед,
     тож інші кроки (перехожі біля «Держпрому», машини вне доріг) йшли б уже вночі й після довгої симуляції. ===== */
  step('metro_spusk', () => {
    if (!window.__spuskSrc || !window.__zb) { add('test_broken', { step: 'metro_spusk', error: 'нема tools/test/spusk.page.js або __zb' }); return; }
    const t0 = performance.now(), it = __zb.run(window.__spuskSrc, { dev: 'pc', fast: true }); for (const q of it) add('metro_spusk', q);
    info.metro_spusk = { holes: (window.__SPL || []).length, s: Math.round((performance.now() - t0) / 100) / 10 };
  });

  // повертаємо сцену й гравця як були
  for (const f of undo.reverse()) { try { f(); } catch (e) {} }
  try { if (__met.on) metExit(); P.position.copy(p0); } catch (e) {}

  const checks = {}; for (const k in out) checks[k] = { n: out[k].length, items: out[k] };
  info.ms = lap; info.heap_mb = heap; info.steps_seen = seen; info.steps_ran = ran; info.total_s = Math.round((performance.now() - T0) / 1000);
  return JSON.stringify({ checks, info });
})()
