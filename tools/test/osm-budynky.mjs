// Будинки OSM на карті (28.12.2026, owl: «Тут вообще дом пропал», вулиця Григорія Сковороди, 5 біля «Нікольського»; «Его там не было»).
// Причина: osm2json.py брав у мультиполігоні лише замкнені зовнішні лінії — будинок, контур якого складено з кількох ліній, не потрапляв у city.json
// (8 будинків на карті). Тут: кожен будинок OSM, що повністю на карті (tools/test/osm-budynky.json, площа ≥25 м²), хоча б на 30% накритий будинками
// src/city.json (з частинами). Без браузера, секунда. node tools/test/osm-budynky.mjs [city.json] → код 1 і список, якщо будинку нема.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export function checkOsmBudynky(city) {
  const O = JSON.parse(fs.readFileSync(path.join(here, 'osm-budynky.json'), 'utf8')).b;
  const pip = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [x1, z1] = p[i], [x2, z2] = p[j]; if ((z1 > z) !== (z2 > z) && x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-9) + x1) c = !c; } return c; };
  const G = city.b.filter(b => b.p && b.p.length > 2).map(b => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of b.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [x0, x1, z0, z1, b.p]; });
  const items = [];
  for (const [id, ad, p] of O) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const st = Math.max(1, Math.min(x1 - x0, z1 - z0) / 6); let n = 0, cov = 0;
    for (let x = x0 + st / 2; x < x1; x += st) for (let z = z0 + st / 2; z < z1; z += st) { if (!pip(x, z, p)) continue; n++; if (G.some(g => g[0] <= x && x <= g[1] && g[2] <= z && z <= g[3] && pip(x, z, g[4]))) cov++; }
    if (n && cov < .3 * n) { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length; items.push({ osm: id, ad, at: [Math.round(cx), Math.round(cz)], why: 'будинку OSM ' + id + (ad ? ' (' + ad + ')' : '') + ' немає на карті гри: накрито ' + Math.round(cov / n * 100) + '% контуру' }); } }
  return { n: O.length, items };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const f = process.argv[2] || path.join(here, '../../src/city.json'); const r = checkOsmBudynky(JSON.parse(fs.readFileSync(f, 'utf8')));
  console.log('будинків OSM: ' + r.n + ', немає на карті: ' + r.items.length); for (const it of r.items) console.log(' - ' + it.why + ' (' + it.at + ')'); process.exit(r.items.length ? 1 : 0);
}
