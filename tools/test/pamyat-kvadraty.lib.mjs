// Пам'ять квадратів, підвантажених на ходу (28.12.2026, власник: «почему-то перезагружается игра», телефон, біля «Нікольського»).
// Причина: freeStatic (05-stream) звільняв JS-копії вершин і полотна текстур лише для міста, побудованого при завантаженні; квадрати, що будуються
// на ходу (tileBuild), тримали другу копію всіх своїх вершин і полотен фасадів уже після вивантаження на відеокарту — біля «Нікольського» +110 МБ масивів,
// і iPhone вивантажував вкладку. checkKvadraty(page) → [{ why } | { broken }]. Перевіряє в грі зі звільненням пам'яті (__free, як без ?nofree):
//  у трьох місцях (біля «Нікольського», біля «Держпрому», центр карти) квадрати навколо будуються заново, один кадр малюється без відсікання (усе видиме
//  йде на відеокарту) — після цього видимі сітки квадратів не тримають масивів вершин, а полотна їхніх текстур позначені до звільнення після вивантаження
//  (onUpdate; у тесті сторінка ?nofree, тож частину текстур уже вивантажено до __free — тому перевіряємо позначку, а не саме полотно)
//  (крім каркасних/лінійних, скінів і деталей біля входів у метро — їх читає камера, 08-ui-hero camMeshHit).
export const LIM_KV = { arrMB: 3, canvasMB: 2 };
export async function checkKvadraty(page, { log = () => {} } = {}) {
  const r = await page.evaluate(() => new Promise(res => {
    const G = __game, D = G.D, T = window.__tiles; if (!T || !window.__free) { res({ broken: 'немає __tiles або __free' }); return; }
    __free();
    const nik = (D.lm || []).find(l => /Нікольськ/.test(l.n)); const p0 = G.P.position; const spots = [nik ? [nik.x, nik.z] : null, [p0.x, p0.z], [60, 60]].filter(Boolean);
    const mp = D.pts.filter(p => p.t === 'metro'), sp = new THREE.Sphere(); const out = { spots: [], items: [] }; let k = 0; const R = G.R;
    const one = () => { if (k >= spots.length) { res(out); return; } const [x, z] = spots[k++];
      G.P.position.set(x + 2000, __TH(x, z), z + 2000); T.tick(true); /* далеко — усі квадрати прибрано */
      G.P.position.set(x, __TH(x, z), z); T.tick(true);
      const fc = []; const objs = []; for (const t of T.TLQ.values()) if (t.objs) for (const o of t.objs) o.traverse(q => { if (q.isMesh) { objs.push(q); if (q.frustumCulled) { fc.push(q); q.frustumCulled = false; } } });
      let f = 0; const fr = () => { if (++f < 3) { requestAnimationFrame(fr); return; } for (const q of fc) q.frustumCulled = true;
        let ab = 0, nG = 0, cvB = 0, nT = 0, tiles = 0; const seenG = new Set(), seenT = new Set(), ex = []; for (const t of T.TLQ.values()) if (t.objs) tiles++;
        const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
        for (const o of objs) { if (!vis(o) || o.isSkinnedMesh) continue; const g = o.geometry, ms = Array.isArray(o.material) ? o.material : [o.material];
          if (g && !seenG.has(g) && g.attributes.position && !ms.some(m => m && m.wireframe)) { seenG.add(g); if (!g.boundingSphere) g.computeBoundingSphere(); sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
            if (!(sp.radius <= 25 && mp.some(p => Math.hypot(sp.center.x - p.x, sp.center.z - p.z) < sp.radius + 14))) { let b = 0; for (const a in g.attributes) { const at = g.attributes[a]; if (!at.isInterleavedBufferAttribute && at.array) b += at.array.byteLength; } if (g.index && g.index.array) b += g.index.array.byteLength; if (b) { ab += b; nG++; if (ex.length < 3) ex.push((o.name || o.type) + ' ' + Math.round(b / 1024) + ' КБ'); } } }
          for (const m of ms) if (m) for (const kk of ['map', 'normalMap', 'emissiveMap', 'alphaMap']) { const t = m[kk]; if (!t || seenT.has(t)) continue; seenT.add(t); const im = t.image; if (t.isCanvasTexture && im && im.getContext && !t.onUpdate) { cvB += im.width * im.height * 4; nT++; } } }
        out.spots.push({ at: [Math.round(x), Math.round(z)], tiles, arrMB: +(ab / 1048576).toFixed(1), geo: nG, canvasMB: +(cvB / 1048576).toFixed(1), canv: nT, ex }); one(); }; requestAnimationFrame(fr); };
    one(); }));
  if (r.broken) return { info: null, items: [{ broken: r.broken }] };
  log(JSON.stringify(r.spots)); const items = [];
  for (const s of r.spots) {
    if (s.tiles < 2) items.push({ broken: 'у (' + s.at + ') побудовано лише ' + s.tiles + ' квадратів — пам\'ять квадратів не перевірено' });
    if (s.arrMB > LIM_KV.arrMB) items.push({ why: 'квадрати навколо (' + s.at + ') тримають копію вершин уже на відеокарті: ' + s.arrMB + ' МБ у ' + s.geo + ' сітках (поріг ' + LIM_KV.arrMB + ' МБ), напр. ' + s.ex.join(', ') });
    if (s.canvasMB > LIM_KV.canvasMB) items.push({ why: 'квадрати навколо (' + s.at + ') мають ' + s.canv + ' полотен текстур, які не звільняться після вивантаження на відеокарту: ' + s.canvasMB + ' МБ (поріг ' + LIM_KV.canvasMB + ' МБ)' });
  }
  return { info: r.spots, items };
}
