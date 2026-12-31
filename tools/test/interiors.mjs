// Інтер'єри: під'їзд, квартира (1 і 3 кімнати), вагон і станції метро (owl 29.12: «білий ящик зі щілиною в небо», «пласкі двері», «килим мерехтить», «Часы работы?» біля дверей квартири).
//   no_sky_gap  — з точок, де ходить герой, промені на всі боки мусять у щось влучити (немає дірок у небо);
//   door_depth  — двері (userData.door): рама+полотно+ручка, товщина ≥ 5 см, не пласка дошка;
//   coplanar    — немає двох різних поверхонь в одній площині (мерехтіння, як килим на підлозі);
//   no_shop_text— біля своїх дверей, у квартирі, під'їзді й метро немає магазинного «Часы работы… Что берём?».
//   node tools/test/interiors.mjs [--repo .] [--mob] [--shots DIR]   Код виходу: 0 — усе гаразд; 1 — знахідки; 2 — браузер не запустився.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { serve, openGame } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const repo = path.resolve(arg('--repo', path.join(here, '../..'))), mob = argv.includes('--mob');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-int-'));
fs.copyFileSync(path.join(repo, 'build.py'), path.join(tmp, 'build.py')); fs.mkdirSync(path.join(tmp, 'tools'));
fs.copyFileSync(path.join(repo, 'tools/modules.py'), path.join(tmp, 'tools/modules.py')); fs.cpSync(path.join(repo, 'src'), path.join(tmp, 'src'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: tmp, stdio: 'pipe' });
const { srv, url } = await serve(repo, { '/index.html': path.join(tmp, 'index.html'), '/city.json': path.join(tmp, 'city.json') });
const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const found = []; let ok = 0; const chk = (c, why, info) => { if (c) { ok++; console.log('  ✓ ' + why) } else { found.push(why); console.log('  ✗ ' + why + (info ? ' — ' + info : '')) } };
let g; try { g = await openGame(url, { query: '?nofree&noao', viewport: mob ? { width: 390, height: 844 } : { width: 1000, height: 700 }, userAgent: mob ? IPH : null, isMobile: mob }); }
catch (e) { console.log('браузер не запустився: ' + e.message); process.exit(2); }
const pg = g.page, W = ms => pg.waitForTimeout(ms);
try {
  console.log('interiors.mjs (' + (mob ? 'телефон' : 'ПК') + ')');
  await pg.evaluate(() => { document.querySelectorAll('[data-lp]').forEach(e => e.remove()); if (!__game.S.home) setHome(__start.def()); begin(null, 'derzh'); closeMenu(); });
  await W(1200);
  // спільні перевірки — у сторінці
  await pg.evaluate(() => {
    const T = window.THREE, vis = o => { for (let p = o; p; p = p.parent) { if (p.userData && p.userData.__root) return true; if (!p.visible) return false } return true };
    const meshes = G => { G.userData.__root = 1; G.updateMatrixWorld(true); const a = []; G.traverse(o => { if (o.isMesh && vis(o)) a.push(o) }); return a };
    const dirs = []; for (let i = 0; i < 120; i++) { const y = 1 - 2 * (i + .5) / 120, r = Math.sqrt(1 - y * y), t = i * 2.39996; dirs.push(new T.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)) }
    window.__iv = {
      gaps(G, pts) { const M = meshes(G), rc = new T.Raycaster(); rc.far = 40; const out = []; for (const p of pts) { const o = new T.Vector3(...p); for (const d of dirs) { rc.set(o, d); if (!rc.intersectObjects(M, false).length) out.push([p.map(v => +v.toFixed(2)), [d.x, d.y, d.z].map(v => +v.toFixed(2))]) } } return { n: pts.length * dirs.length, out: out.slice(0, 8), cnt: out.length } },
      doors(G) { G.updateMatrixWorld(true); const D = [], out = []; G.traverse(o => { if (o.userData && o.userData.door) D.push(o) }); for (const o of D) { const inv = o.matrixWorld.clone().invert(), b = new T.Box3(); let n = 0; o.traverse(c => { if (!c.isMesh) return; n++; c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld))) }); const s = b.getSize(new T.Vector3()); out.push({ w: +s.x.toFixed(2), h: +s.y.toFixed(2), d: +s.z.toFixed(3), n }) } return out },
      coplanar(G, tag, lo) { const M = meshes(G).filter(o => { const t = o.geometry.type; return /Box|Plane|Shape|Circle|Cylinder/.test(t) && !o.isSkinnedMesh }), F = new Map(), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3(), E = new T.Vector3();
        for (const o of M) { const ps = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : ps.count, mats = Array.isArray(o.material) ? o.material : [o.material];
          const grp = o.geometry.groups && o.geometry.groups.length ? o.geometry.groups : [{ start: 0, count: n, materialIndex: 0 }];
          for (const gr of grp) { const mt = mats[gr.materialIndex || 0] || mats[0]; for (let t = gr.start; t < gr.start + gr.count; t += 3) { const id = k => ix ? ix.getX(k) : k; A.fromBufferAttribute(ps, id(t)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(ps, id(t + 1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(ps, id(t + 2)).applyMatrix4(o.matrixWorld);
            N.subVectors(B, A).cross(E.subVectors(C, A)); const ar = N.length() / 2; if (ar < 1e-6) continue; N.normalize(); const ax = Math.abs(N.x) > .999 ? 0 : Math.abs(N.y) > .999 ? 1 : Math.abs(N.z) > .999 ? 2 : -1; if (ax < 0) continue;
            const sg = Math.sign(N.getComponent(ax)), c = A.getComponent(ax), u = (ax + 1) % 3, v = (ax + 2) % 3;
            for (const s of mt.side === T.DoubleSide && !/Box|Cylinder/.test(o.geometry.type) ? [sg, -sg] : [sg]) { const key = o.id + '|' + ax + '|' + s + '|' + Math.round(c * 2000); let f = F.get(key); if (!f) F.set(key, f = { o, mt, ax, s, c, u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9, ar: 0, tri: [] }); f.tri.push([A, B, C].map(P => [P.getComponent(u), P.getComponent(v)])); for (const P of [A, B, C]) { f.u0 = Math.min(f.u0, P.getComponent(u)); f.u1 = Math.max(f.u1, P.getComponent(u)); f.v0 = Math.min(f.v0, P.getComponent(v)); f.v1 = Math.max(f.v1, P.getComponent(v)) } f.ar += ar } } } }
        const SOL = M.filter(o => /Box/.test(o.geometry.type)).map(o => { o.geometry.computeBoundingBox(); return [o, o.matrixWorld.clone().invert(), o.geometry.boundingBox] }), Q = new T.Vector3();
        const hid = (p, ax, s) => { for (const [o, iv, bb] of SOL) { Q.copy(p); Q.setComponent(ax, Q.getComponent(ax) + s * .003); Q.applyMatrix4(iv); if (bb.containsPoint(Q)) return true } return false };
        const L = [...F.values()], buck = new Map(); for (const f of L) { const k = f.ax + '|' + f.s + '|' + Math.round(f.c / .004); (buck.get(k) || buck.set(k, []).get(k)).push(f) }
        const inT = (tr, x, y) => { for (const [[ax_, ay], [bx, by], [cx, cy]] of tr) { const d1 = (x - bx) * (ay - by) - (ax_ - bx) * (y - by), d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy), d3 = (x - ax_) * (cy - ay) - (cx - ax_) * (y - ay); if (!((d1 < -1e-9 || d2 < -1e-9 || d3 < -1e-9) && (d1 > 1e-9 || d2 > 1e-9 || d3 > 1e-9))) return true } return false };
        /* грань, притиснута спиною до чужої грані (низ шафи до підлоги, задник до стіни), не видна — мерехтіти не може */
        const cov = (f, pu, pv) => { for (const dk of [-1, 0, 1]) { const arr = buck.get(f.ax + '|' + (-f.s) + '|' + (Math.round(f.c / .004) + dk)); if (arr) for (const g of arr) if (g.o !== f.o && Math.abs(g.c - f.c) <= .004 && pu >= g.u0 && pu <= g.u1 && pv >= g.v0 && pv <= g.v1 && inT(g.tri, pu, pv)) return true } return false };
        const same = (a, b) => a === b || (a.color && b.color && a.color.equals(b.color) && a.map === b.map && !a.map), out = [], inv = G.matrixWorld.clone().invert();
        for (const f of L) for (const dk of [-1, 0, 1]) { const arr = buck.get(f.ax + '|' + f.s + '|' + (Math.round(f.c / .004) + dk)); if (!arr) continue; for (const h of arr) { if (h.o.id <= f.o.id || Math.abs(h.c - f.c) > .004 || same(f.mt, h.mt)) continue;
          const ou = Math.min(f.u1, h.u1) - Math.max(f.u0, h.u0), ov = Math.min(f.v1, h.v1) - Math.max(f.v0, h.v0); if (ou <= .02 || ov <= .02 || ou * ov < .01) continue;
          /* площа перекриття — за трикутниками (не за рамкою), бо стіни-багатокутники ShapeGeometry лише торкаються краями; точка має бути видима (не всередині іншого бруска) */
          const U0 = Math.max(f.u0, h.u0), V0 = Math.max(f.v0, h.v0), K = 14, du = ou / K, dv = ov / K; let hit = 0, cu = 0, cv = 0; const q = new T.Vector3();
          for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const pu = U0 + (i + .5) * du, pv = V0 + (j + .5) * dv; if (!inT(f.tri, pu, pv) || !inT(h.tri, pu, pv)) continue; q.set(0, 0, 0); q.setComponent(f.ax, f.c); q.setComponent((f.ax + 1) % 3, pu); q.setComponent((f.ax + 2) % 3, pv); if (lo != null && f.ax === 1 && f.s < 0 && f.c - G.position.y < lo) continue; if (hid(q, f.ax, f.s) || cov(f, pu, pv) || cov(h, pu, pv)) continue; hit++; cu += pu; cv += pv }
          const area = hit * du * dv; if (area < .01) continue; const p = new T.Vector3(); p.setComponent(f.ax, f.c); p.setComponent((f.ax + 1) % 3, cu / hit); p.setComponent((f.ax + 2) % 3, cv / hit); p.applyMatrix4(inv);
          const col = m => m.color ? '#' + m.color.getHexString() : '?';
          out.push(tag + ' ' + 'xyz'[f.ax] + (f.s > 0 ? '+' : '-') + ' @' + [p.x, p.y, p.z].map(v => v.toFixed(2)).join(',') + ' ' + area.toFixed(2) + 'м² (' + col(f.mt) + '/' + col(h.mt) + ')') } }
        return [...new Set(out)] },
      shopText() { const t = document.querySelector('#box') ? document.querySelector('#box').innerText : ''; return { t: t.slice(0, 160), bad: /Часы работы|Что берём/.test(t), on: document.querySelector('#menu').classList.contains('on') } }
    };
  });
  // ---- під'їзд
  const pod = await pg.evaluate(() => { podEnter('in'); const M = __start.met(), G = M.POD, pts = [];
    for (const [x0, x1, z0, z1] of [[.3, 14.3, -1.2, .6], [.3, 5.25, -1.2, 2.2], [12, 14.3, -1.2, 3.1]]) for (let x = x0; x <= x1 + 1e-6; x += .8) for (let z = z0; z <= z1 + 1e-6; z += .6) { const y = M.fy(x, z - 80); for (const h of [.4, 1.6]) pts.push([M.AX + x, M.y + y + h, M.AZ - 80 + z]) }
    const gg = __iv.gaps(G, pts);
    return { gaps: gg, doors: __iv.doors(G), cop: __iv.coplanar(G, 'подъезд') } });
  chk(pod.gaps.cnt === 0, 'подъезд: нет щелей наружу (' + pod.gaps.n + ' лучей)', pod.gaps.cnt + ' мимо стен: ' + JSON.stringify(pod.gaps.out.slice(0, 4)));
  chk(pod.doors.length >= 3 && pod.doors.every(d => d.d >= .05 && d.n >= 4 && d.h >= 1.8), 'подъезд: ' + pod.doors.length + ' двери с рамой и ручкой, не плоские', JSON.stringify(pod.doors));
  chk(!pod.cop.length, 'подъезд: нет поверхностей в одной плоскости', pod.cop.length + ': ' + pod.cop.slice(0, 6).join('; '));
  // діалоги в під'їзді
  const podMenus = await pg.evaluate(() => { const r = []; for (const z of __game.Z.filter(z => z.met)) { __game.P.position.set(z.x, __game.P.position.y, z.z); interact(); r.push([z.name, __iv.shopText()]); closeMenu() } return r });
  chk(podMenus.length >= 2 && podMenus.every(([, m]) => m.on && !m.bad), 'подъезд: у дверей свой диалог, без «Часы работы / Что берём»', JSON.stringify(podMenus));
  // ---- квартира: 1 кімната, потім 3
  for (const rooms of [1, 3]) {
    const apt = await pg.evaluate((rooms) => { const A = window.__apt; if (rooms !== 1 || !A.built) { if (A.G && A.G.parent) A.G.parent.remove(A.G); A.built = false; A.scaled = 0; for (let i = __game.Z.length - 1; i >= 0; i--) if (__game.Z[i].apt) __game.Z.splice(i, 1); __game.S.home.rooms = rooms }
      const M = __start.met(); M.on = false; if (M.POD) M.POD.visible = false; enterApt(); const G = A.G, K = A.K || 1, pts = [];
      for (let x = (A.X0 || 0) / K + .3; x <= (A.OW ? A.OW / K - .25 : 6.3); x += .5) for (let z = .3; z <= (A.OD ? A.OD / K - .25 : 5.15); z += .5) for (const h of [.4, 1.6]) pts.push([A.AX + x * K, A.y + h, A.AZ + z * K]);
      const r = { gaps: __iv.gaps(G, pts), doors: __iv.doors(G), cop: __iv.coplanar(G, 'квартира' + rooms, .009) };
      const zs = __game.Z.filter(z => z.apt), mm = []; for (const z of zs) { __game.P.position.set(z.x, A.y, z.z); interact(); mm.push([z.name, __iv.shopText()]); closeMenu() } r.menus = mm; return r }, rooms);
    chk(apt.gaps.cnt === 0, 'квартира (' + rooms + ' комн.): нет щелей наружу (' + apt.gaps.n + ' лучей)', apt.gaps.cnt + ' мимо стен: ' + JSON.stringify(apt.gaps.out.slice(0, 4)));
    chk(apt.doors.length >= 1 && apt.doors.every(d => d.d >= .05 && d.n >= 4 && d.h >= 1.8), 'квартира (' + rooms + ' комн.): ' + apt.doors.length + ' дверей с рамой и ручкой', JSON.stringify(apt.doors));
    chk(!apt.cop.length, 'квартира (' + rooms + ' комн.): нет поверхностей в одной плоскости', apt.cop.length + ': ' + apt.cop.slice(0, 6).join('; '));
    chk(apt.menus.length >= 4 && apt.menus.every(([, m]) => m.on && !m.bad), 'квартира (' + rooms + ' комн.): диалоги без «Часы работы / Что берём»', JSON.stringify(apt.menus.filter(([, m]) => !m.on || m.bad)));
  }
  // ---- свої двері на вулиці
  const hm = await pg.evaluate(() => { exitApt(); const z = __game.Z.find(z => z.home); if (!z) return null; __game.P.position.set(z.x, __game.P.position.y, z.z); interact(); const t = __iv.shopText(); closeMenu(); return t });
  chk(hm && hm.on && !hm.bad, 'у своего подъезда на улице — свой диалог, без «Часы работы»', JSON.stringify(hm));
  // ---- метро: вагон і станції (лише площини; діри там перевіряє metro.mjs)
  const mt = await pg.evaluate(() => { const r = []; try { r.push(...__iv.coplanar(metCar(), 'вагон')) } catch (e) { r.push('вагон: ' + e.message) } for (const st of Object.keys(metStPos())) { let G = null; try { G = metBuild(st) } catch (e) { } if (G) r.push(...__iv.coplanar(G, 'станция «' + st + '»')) } return r });
  /* вагон і станції будує інша задача (транспорт переробляє вагони): поки що допускаємо знайдені 29.12 25 місць (телефон 26), число може лише зменшуватись */
  const MET_MAX = mob ? 26 : 25;
  chk(mt.length <= MET_MAX, 'метро (вагон, станции): поверхностей в одной плоскости не больше ' + MET_MAX + ' (сейчас ' + mt.length + ')', mt.length + ': ' + mt.slice(0, 8).join('; '));
  if (mt.length) console.log('    метро, известные места (' + mt.length + '): ' + mt.slice(0, 4).join('; '));
} catch (e) { found.push('ошибка: ' + e.message); console.log('  ✗ ' + e.message) }
console.log(`interiors.mjs: ${ok} проверок прошли, ${found.length} находок`);
await g.browser.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(found.length ? 1 : 0);
