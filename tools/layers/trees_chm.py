#!/usr/bin/env python3
"""Слой «кроны со спутника»: дерева, которых нет точками в OSM, по карте высоты крон
Meta/WRI CHM v2 (CC BY 4.0, тайл 1203122133, EPSG:3857, 1,19 м/пиксель, снимки 2018–2020).
Пишет D.chm = [[x, z, высота_м, радиус_кроны_м], ...] в city.json. Точки OSM главнее:
кроны ближе 4 м к дереву OSM не берём. Дома и вода: в крону на крыше/у стены не верим.
Дальше в игре (04-build.js) дерево ставится, только если место свободно: не в саду Шевченко
(он по фото), не в массивах OSM (там уже посажено), не на дороге, дорожке, рельсах.

  python3 tools/layers/trees_chm.py chm.tif city.json src/city.json
Нужны numpy, scipy, tifffile, imagecodecs. Решение owl 02.01.2027: «Да, по кронам тоже»."""
import json, math, sys
import numpy as np, tifffile, imagecodecs
from scipy import ndimage as ndi

MIN_H = 5.0      # ниже — кусты и газон
OSM_GAP = 4.0    # ближе к дереву OSM — это оно же
WALL_GAP = 1.5   # у стены высокое «дерево» — обычно край крыши
R_MIN, R_MAX = 1.5, 7.0
R = 6378137.0

def read_crop(path, x0, y1, x1, y0):
    """Читает только нужные тайлы 512×512 (весь тайл 32768² не помещаем в память)."""
    t = tifffile.TiffFile(path); p = t.pages[0]
    sx, sy = p.tags[33550].value[:2]; tie = p.tags[33922].value; ox, oy = tie[3], tie[4]
    tw = p.tags[322].value; th = p.tags[323].value; W = p.shape[1]; ntx = (W + tw - 1) // tw
    c0, c1 = int((x0 - ox) / sx), int((x1 - ox) / sx) + 1
    r0, r1 = int((oy - y1) / sy), int((oy - y0) / sy) + 1
    out = np.zeros((r1 - r0, c1 - c0), np.uint8)
    offs, cnts = p.tags[324].value, p.tags[325].value
    fh = t.filehandle
    for tr in range(r0 // th, (r1 - 1) // th + 1):
        for tc in range(c0 // tw, (c1 - 1) // tw + 1):
            i = tr * ntx + tc; fh.seek(offs[i]); raw = fh.read(cnts[i])
            a = np.frombuffer(imagecodecs.zlib_decode(raw), np.uint8).reshape(th, tw)
            ya, xa = tr * th, tc * tw
            ra, rb = max(r0, ya), min(r1, ya + th); ca, cb = max(c0, xa), min(c1, xa + tw)
            out[ra - r0:rb - r0, ca - c0:cb - c0] = a[ra - ya:rb - ya, ca - xa:cb - xa]
    return out, ox + c0 * sx, oy - r0 * sy, sx, sy

def pip(x, z, p):
    c = False
    for i in range(len(p)):
        x1, z1 = p[i]; x2, z2 = p[i - 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-12) + x1: c = not c
    return c

def seg_d(x, z, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L = dx * dx + dz * dz or 1e-9
    t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L))
    return math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)

class Grid:
    def __init__(s, polys, C=40.0):
        s.C = C; s.g = {}; s.P = polys
        for k, p in enumerate(polys):
            xs = [q[0] for q in p]; zs = [q[1] for q in p]
            for i in range(int(min(xs) // C) - 1, int(max(xs) // C) + 2):
                for j in range(int(min(zs) // C) - 1, int(max(zs) // C) + 2): s.g.setdefault((i, j), []).append(k)
    def near(s, x, z): return [s.P[k] for k in s.g.get((int(x // s.C), int(z // s.C)), [])]

def main(tif, src, outs):
    D = json.load(open(src))
    LAT0, LON0 = D['lat0'], D['lon0']; KX = 111320 * math.cos(math.radians(LAT0)); KZ = 110540
    (bx1, bx2), (bz1, bz2) = D['bx'], D['bz']
    def to_merc(x, z):
        lon = LON0 + x / KX; lat = LAT0 - z / KZ
        return R * math.radians(lon), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    X0, Y1 = to_merc(bx1 - 20, bz1 - 20); X1, Y0 = to_merc(bx2 + 20, bz2 + 20)
    a, gx, gy, sx, sy = read_crop(tif, X0, Y1, X1, Y0)
    h = a.astype(np.float32); h[a == 255] = 0
    s = ndi.gaussian_filter(h, 1.0)
    peak = (s == ndi.maximum_filter(s, size=5)) & (s >= MIN_H) & (h >= MIN_H - 1)
    lab, n = ndi.label(peak)
    cen = ndi.center_of_mass(peak, lab, range(1, n + 1))
    # крона: пиксели выше половины высоты своей (ближайшей) вершины
    _, ind = ndi.distance_transform_edt(~peak, return_indices=True)
    top = s[ind[0], ind[1]]; own = lab[ind[0], ind[1]]
    area = np.bincount(own[(s >= np.maximum(3, .5 * top)) & (own > 0)], minlength=n + 1)
    scale = 1 / math.cos(math.radians(LAT0))   # меркатор растягивает: 1,19 м пикселя = 0,77 м на земле
    B = [b['p'] for b in D['b'] if b.get('h', 0) >= 3 and not b.get('hid')]
    WAT = [x['p'] for x in D['areas'] if x.get('t') in ('water', 'fountain')]
    GB, GW = Grid(B), Grid(WAT)
    osm = {}
    for p in D['pts']:
        if p['t'] == 'tree': osm.setdefault((int(p['x'] // 8), int(p['z'] // 8)), []).append((p['x'], p['z']))
    res = []; why = {'osm': 0, 'dom': 0, 'voda': 0, 'kray': 0}
    for k, (r, c) in enumerate(cen, 1):
        X = gx + (c + .5) * sx; Y = gy - (r + .5) * sy
        lon = math.degrees(X / R); lat = math.degrees(2 * math.atan(math.exp(Y / R)) - math.pi / 2)
        x = (lon - LON0) * KX; z = -(lat - LAT0) * KZ
        if not (bx1 < x < bx2 and bz1 < z < bz2): why['kray'] += 1; continue
        if any(math.hypot(x - q[0], z - q[1]) < OSM_GAP for i in (-1, 0, 1) for j in (-1, 0, 1)
               for q in osm.get((int(x // 8) + i, int(z // 8) + j), [])): why['osm'] += 1; continue
        if any(pip(x, z, p) or min(seg_d(x, z, p[i - 1], p[i]) for i in range(len(p))) < WALL_GAP for p in GB.near(x, z)):
            why['dom'] += 1; continue
        if any(pip(x, z, p) for p in GW.near(x, z)): why['voda'] += 1; continue
        hh = float(s[int(r), int(c)])
        rad = min(R_MAX, max(R_MIN, math.sqrt(area[k] / math.pi) * sx / scale))
        res.append([round(x, 1), round(z, 1), round(hh, 1), round(rad, 1)])
    print('вершин', n, 'взято', len(res), 'отброшено', why)
    for f in outs:
        E = json.load(open(f)); E['chm'] = res
        json.dump(E, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[2:])
