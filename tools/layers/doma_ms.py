#!/usr/bin/env python3
"""Слой «дворовые постройки»: контуры Microsoft Global ML Building Footprints
(CDLA Permissive 2.0), которых нет в OSM. Ставим их в 1 этаж (outbuilding, 3,3 м),
потому что высот в открытых базах нет (owl 2.01: «Добавь»).

Берём контур, только если:
  - весь внутри карты, площадь 30–300 м² (большие без высоты не ставим — их смотреть по фото);
  - с домами OSM перекрывается меньше чем на 10 % (остаток обрезаем по краю дома OSM);
  - не на дороге с тротуаром, дорожке, рельсах, в воде, на парковке, площади, брусчатке,
    спортплощадке, у памятника; без дерева OSM и высокой кроны внутри (тогда это дерево, не крыша);
  - забор OSM не проходит сквозь контур;
  - не прилеплен к большому общественному зданию (театр, музей, вуз: это его часть или навес);
  - стоит во дворе: ближе 12 м к дому OSM (одиночные контуры на площадях и в скверах — ярмарочные
    палатки, навесы, машины; у ХАТОБа и Исторического музея таких домов нет, owl 2.01);
  - не в местах, сделанных по фото owl (сад Шевченко, сквер «Дзеркальний струмінь»,
    Сумская, двор дома героя на Незалежності, 7).
Повторный запуск сначала убирает старые постройки слоя (b.ms), так что слой пересобирается.

Запуск: python3 tools/layers/doma_ms.py <tile.csv.gz> [chm.tif] src/city.json [city.json ...]
  tile — квадрат 120312213 из dataset-links.csv Microsoft (Ukraine); chm.tif — необязательно.
"""
import gzip, json, math, sys
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
from shapely import STRtree

args = sys.argv[1:]
tile = args.pop(0)
chm = args.pop(0) if args and args[0].endswith('.tif') else None
src, outs = args[0], args
D = json.load(open(src))
D['b'] = [b for b in D['b'] if not b.get('ms')]
LAT0, LON0 = D['lat0'], D['lon0']
KX = 111320 * math.cos(math.radians(LAT0)); KZ = 110540
(bx1, bx2), (bz1, bz2) = D['bx'], D['bz']
P = lambda lon, lat: ((lon - LON0) * KX, -(lat - LAT0) * KZ)

osm = [Polygon(b['p']).buffer(0) for b in D['b'] if len(b['p']) >= 3]
osmT = STRtree(osm)
BIG = [Polygon(b['p']).buffer(0) for b in D['b'] if len(b['p']) >= 3 and b['k'] not in ('apartments', 'house', 'detached', 'residential', 'garages', 'garage', 'shed') and Polygon(b['p']).buffer(0).area >= 1500]
bigT = STRtree(BIG)
W = {'primary': 15, 'secondary': 12, 'tertiary': 10, 'residential': 7.5, 'unclassified': 7, 'living_street': 6, 'service': 4.5}
bad = []
for r in D['roads']:
    if len(r['p']) < 2: continue
    w = 4.5 if r['t'] == 'service' else (max(6, r['l'] * 3.4) if r.get('l') else W.get(r['t'], 7))
    bad.append(LineString(r['p']).buffer(w / 2 + (0.5 if r['t'] == 'service' else 3)))
for r in D['paths']:
    if len(r['p']) >= 2: bad.append(LineString(r['p']).buffer((r.get('w') or 2) / 2 + 0.3))
for r in D['rails']:
    if len(r) >= 2: bad.append(LineString(r).buffer(2))
for a in D['areas']:
    if a['t'] in ('parking', 'plaza', 'square', 'sett', 'pitch', 'water', 'monument') and len(a['p']) >= 3:
        bad.append(Polygon(a['p']).buffer(0.5))
lk = D.get('lake') or {}
if lk.get('p'): bad.append(Polygon(lk['p']).buffer(1))
for w_ in D.get('wat', []):
    for q in w_.get('pt', []): bad.append(Point(q).buffer(9))
for p in D['pts']:
    if p['t'] in ('fountain', 'metro', 'kiosk', 'stop', 'art'): bad.append(Point(p['x'], p['z']).buffer(4))
trees = [Point(p['x'], p['z']).buffer(1.5) for p in D['pts'] if p['t'] == 'tree']
FEN = [LineString(f['p']) for f in D['fen'] if len(f['p']) >= 2]
fenT = STRtree(FEN)
badT = STRtree(bad); treeT = STRtree(trees)
# місця за фото owl — не чіпаємо
auth = [Polygon(a['p']).buffer(5) for a in D['areas'] if 'Шевченка' in (a.get('n') or '') and a['t'] == 'park']
auth.append(Point(395, 544).buffer(80))  # «Дзеркальний струмінь»
for r in D['roads']:
    if 'Сумськ' in (r.get('n') or '') and len(r['p']) >= 2: auth.append(LineString(r['p']).buffer(30))
for b in D['b']:
    if (b.get('ad') or '').startswith('проспект Незалежності, 7'): auth.append(Polygon(b['p']).buffer(40))
authU = unary_union(auth)

H = None
if chm:
    import numpy as np
    sys.path.insert(0, __file__.rsplit('/', 1)[0])
    from trees_chm import read_crop  # тот же читатель снимка, что у крон
    R = 6378137.0
    def merc(x, z):
        lon = LON0 + x / KX; lat = LAT0 - z / KZ
        return R * math.radians(lon), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    X0, Y1 = merc(bx1 - 20, bz1 - 20); X1, Y0 = merc(bx2 + 20, bz2 + 20)
    a_, GX, GY, SX, SY = read_crop(chm, X0, Y1, X1, Y0)
    H = a_.astype(np.float32); H[a_ == 255] = 0

def crown_high(g):
    """В середине контура высокая крона — это дерево, а не крыша."""
    if H is None: return False
    x1, z1, x2, z2 = g.bounds; vals = []
    for i in range(10):
        for j in range(10):
            x = x1 + (x2 - x1) * (i + .5) / 10; z = z1 + (z2 - z1) * (j + .5) / 10
            if g.contains(Point(x, z)):
                X, Y = merc(x, z); c, r = int((X - GX) / SX), int((GY - Y) / SY)
                if 0 <= r < H.shape[0] and 0 <= c < H.shape[1]: vals.append(float(H[r, c]))
    vals.sort()
    return bool(vals) and vals[len(vals) // 2] >= 4

def narrow(g):
    """Ширина меньше 3 м или длинная полоса — фура, контейнер, ряд машин, тент, тень."""
    r = g.minimum_rotated_rectangle; q = list(r.exterior.coords)
    e = sorted(math.dist(q[i], q[i + 1]) for i in range(2))
    return e[0] < 3 or e[1] / max(e[0], .1) > 5 or g.area / max(r.area, 1) < .6

why = {}; add = []; rej = []
def no(k, g=None):
    why[k] = why.get(k, 0) + 1
    if g is not None: rej.append([k, [[round(x, 1), round(z, 1)] for x, z in list(g.exterior.coords)[:-1]]])
for line in gzip.open(tile, 'rt'):
    f = json.loads(line); c = f['geometry']['coordinates'][0]
    lon, lat = c[0]
    if not (36.21 < lon < 36.26 and 49.98 < lat < 50.02): continue
    p = [P(a, b) for a, b in c]
    if not all(bx1 < x < bx2 and bz1 < z < bz2 for x, z in p): continue
    g = Polygon(p).buffer(0)
    if g.area < 30: continue
    near = [osm[i] for i in osmT.query(g)]
    ov = sum(g.intersection(o).area for o in near)
    if ov / g.area >= .1: continue
    if g.area > 300: no('великий', g); continue
    if near:
        g = g.difference(unary_union(near).buffer(0.4))
        if g.geom_type != 'Polygon': g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
        if g.is_empty or g.area < 30: no('дом OSM'); continue
    if authU.intersects(g): no('по фото', g); continue
    if any(bad[i].intersects(g) for i in badT.query(g)): no('дорога/вода/площадь', g); continue
    gi = g.buffer(-0.5)
    if any(FEN[i].intersection(gi).length > 1 for i in fenT.query(g)): no('забор насквозь', g); continue
    if any(trees[i].intersects(g) for i in treeT.query(g)): no('дерево OSM', g); continue
    if crown_high(g): no('крона', g); continue
    if narrow(g): no('узкий', g); continue
    if any(BIG[i].distance(g) < 4 for i in bigT.query(g.buffer(4))): no('пристройка к большому зданию', g); continue
    if not any(osm[i].distance(g) < 12 for i in osmT.query(g.buffer(12))): no('один на открытом месте', g); continue
    g = g.simplify(0.3)
    pts = [[round(x, 1), round(z, 1)] for x, z in list(g.exterior.coords)[:-1]]
    if len(pts) < 3: no('вырожден'); continue
    add.append({'p': pts, 'h': 3.3, 'k': 'outbuilding', 'ms': 1})

print('добавлено', len(add), 'отброшено', why)
json.dump({'add': [b['p'] for b in add], 'rej': rej}, open('/tmp/doma_ms_log.json', 'w'), ensure_ascii=False)
for o in outs:
    d = json.load(open(o)); d['b'] = [b for b in d['b'] if not b.get('ms')] + add
    json.dump(d, open(o, 'w'), ensure_ascii=False, separators=(',', ':'))
