"""Вода з OSM у city.json: усі водойми, що перетинають карту (річки, ставки, фонтани, мультиполігони з острівцями).

Чому окремо від osm2json.py: великі полігони річок (Харків way 86323003, Лопань на південь від мосту way 86312915)
і мультиполігони (ставки зоопарку з острівцями) у вихідному вивантаженні карти були обрізані або не оброблялися,
тож русло річки Харків стояло без води (owl 26.12: «Русло есть, а вода куда уплыла?»).

Запуск:  python3 tools/water.py src/city.json [кеш-тека]
Качає OSM API 0.6 /map квадратами по межах карти (D.bx/D.bz) + relation/<id>/full для мультиполігонів,
додає водойми, яких ще нема (порівнює площу перетину з картою), і ставить:
  id   — OSM id (way або r<id> для relation);
  hl   — острівці (внутрішні кільця);
  rv=1 — річка з набережними (water=river і площа > 5000 м²);
  cov  — частина, яку гра вже малює інакше (Лопань між огорожами набережних, 03 rvExtend).
Також кладе D.wat — повний список водойм карти (id, тип, контрольні точки всередині), за ним автотест water_bodies
перевіряє, що в грі й на карті там вода.
"""
import json, math, os, sys, time, urllib.request
import xml.etree.ElementTree as ET
from shapely.geometry import Polygon, box, Point, MultiPolygon
from shapely.validation import make_valid

P = sys.argv[1]
CACHE = sys.argv[2] if len(sys.argv) > 2 else '/tmp/osm-water'
os.makedirs(CACHE, exist_ok=True)
d = json.load(open(P))
LAT0, LON0 = d['lat0'], d['lon0']
KX = 111320 * math.cos(math.radians(LAT0)); KZ = 110540
API = 'https://api.openstreetmap.org/api/0.6/'


def get(path, fn):
    f = os.path.join(CACHE, fn)
    if not os.path.exists(f) or os.path.getsize(f) < 200:
        for k in range(3):
            try:
                req = urllib.request.Request(API + path, headers={'User-Agent': 'kharkiv-gorod-build/1.0'})
                open(f, 'wb').write(urllib.request.urlopen(req, timeout=120).read()); break
            except Exception as e:
                print('retry', path, e); time.sleep(3)
    return ET.parse(f).getroot()


bx, bz = d['bx'], d['bz']
lon = lambda x: LON0 + x / KX; lat = lambda z: LAT0 - z / KZ
L0, L1, A0, A1 = lon(bx[0] - 40), lon(bx[1] + 40), lat(bz[1] + 40), lat(bz[0] - 40)
NX = NZ = 3
N = {}; W = {}; R = {}


def eat(r):
    for e in r:
        if e.tag == 'node':
            N[e.get('id')] = (round((float(e.get('lon')) - LON0) * KX, 2), round(-(float(e.get('lat')) - LAT0) * KZ, 2))
        elif e.tag == 'way':
            W[e.get('id')] = ([n.get('ref') for n in e.findall('nd')], {c.get('k'): c.get('v') for c in e.findall('tag')})
        elif e.tag == 'relation':
            R[e.get('id')] = ([(m.get('type'), m.get('ref'), m.get('role')) for m in e.findall('member')], {c.get('k'): c.get('v') for c in e.findall('tag')})


for i in range(NX):
    for j in range(NZ):
        dl, da = (L1 - L0) / NX, (A1 - A0) / NZ
        bb = f'{L0+i*dl:.5f},{A0+j*da:.5f},{L0+(i+1)*dl:.5f},{A0+(j+1)*da:.5f}'
        eat(get('map?bbox=' + bb, f'map_{bb}.osm'))

WT = lambda t: t.get('natural') == 'water' or t.get('waterway') in ('riverbank', 'dock') or t.get('landuse') in ('reservoir', 'basin') or t.get('amenity') == 'fountain'
for rid, (mem, t) in list(R.items()):
    if WT(t) and t.get('type') == 'multipolygon':
        eat(get(f'relation/{rid}/full', f'rel_{rid}.osm'))


def ring(refs): return [N[x] for x in refs if x in N]


def rings(ways):
    segs = [list(W[w][0]) for w in ways if w in W]; out = []
    while segs:
        cur = segs.pop(0)
        while cur[0] != cur[-1]:
            for k, sg in enumerate(segs):
                if sg[0] == cur[-1]: cur += sg[1:]; segs.pop(k); break
                if sg[-1] == cur[-1]: cur += sg[::-1][1:]; segs.pop(k); break
            else: break
        if cur[0] == cur[-1] and len(cur) > 3: out.append(cur)
    return out


feats = []  # (id, tags, shapely polygon)
for wid, (refs, t) in W.items():
    if WT(t) and len(refs) > 3 and refs[0] == refs[-1] and all(x in N for x in refs):
        feats.append((wid, t, make_valid(Polygon(ring(refs)))))
for rid, (mem, t) in R.items():
    if not (WT(t) and t.get('type') == 'multipolygon'): continue
    outs = rings([r for ty, r, ro in mem if ty == 'way' and ro in ('outer', '')])
    ins = rings([r for ty, r, ro in mem if ty == 'way' and ro == 'inner'])
    for o in outs:
        po = Polygon(ring(o))
        hs = [ring(h) for h in ins if po.contains(Point(N[h[0]]))]
        feats.append(('r' + rid, t, make_valid(Polygon(ring(o), hs))))

B = box(bx[0] - 30, bz[0] - 30, bx[1] + 30, bz[1] + 30)
ex = [a for a in d['areas'] if a['t'] == 'water']
exP = [(a, make_valid(Polygon(a['p'], a.get('hl') or []).buffer(0))) for a in ex]
COV = {'86312915': 'lopan'}  # Лопань на південь від z≈1232: вода між огорожами набережних (03 rvExtend)
wat = []; added = 0
for fid, t, P0 in feats:
    if not P0.intersects(B): continue
    I = P0.intersection(B)
    if I.area < 1: continue
    parts = [I] if I.geom_type == 'Polygon' else [g for g in getattr(I, 'geoms', []) if g.geom_type == 'Polygon']
    river = t.get('water') == 'river' or t.get('waterway') == 'riverbank'
    for k, g in enumerate(parts):
        if g.area < 1: continue
        fk = fid if len(parts) == 1 else f'{fid}_{k}'
        match = None
        for a, ap in exP:
            if ap.intersection(B).symmetric_difference(g).area < .05 * max(g.area, 1): match = a; break
        if match is not None:
            match['id'] = fk
            if river and g.area > 5000: match['rv'] = 1
            area = match
        else:
            ext = [[round(x, 2), round(z, 2)] for x, z in list(g.exterior.coords)[:-1]]
            if g.exterior.is_ccw is False: pass
            area = {'p': ext, 't': 'water', 'id': fk}
            if t.get('name'): area['n'] = t['name']
            hs = [[[round(x, 2), round(z, 2)] for x, z in list(h.coords)[:-1]] for h in g.interiors]
            if hs: area['hl'] = hs
            if river and g.area > 5000: area['rv'] = 1
            if fid in COV: area['cov'] = COV[fid]
            d['areas'].append(area); added += 1
        # контрольні точки: всередині, не ближче 4 м до берега (у фонтанів — центр)
        inner = g.buffer(-4) if g.area > 400 else g.buffer(-.4)
        pts = []
        if not inner.is_empty:
            x0, z0, x1, z1 = inner.bounds; st = max(2.0, math.sqrt(inner.area / 40))
            zz = z0 + st / 2
            while zz < z1 and len(pts) < 60:
                xx = x0 + st / 2
                while xx < x1:
                    if inner.contains(Point(xx, zz)): pts.append([round(xx, 1), round(zz, 1)])
                    xx += st
                zz += st
        if not pts: pts = [[round(g.representative_point().x, 1), round(g.representative_point().y, 1)]]
        wat.append({'id': fk, 'k': 'river' if river else ('fountain' if t.get('amenity') == 'fountain' else 'pond'), 'a': round(g.area), 'pt': pts[:60], **({'n': t['name']} if t.get('name') else {})})
d['wat'] = wat; d['watb'] = [bx[0], bz[0], bx[1], bz[1]]
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('водойм на карті', len(wat), 'додано', added)
