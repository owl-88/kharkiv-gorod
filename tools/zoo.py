# Харківський зоопарк (після реконструкції 2016–2021) — по OSM (relation 19742230):
# контур, вольєри з назвами (attraction=animal / назви ділянок), пісок і скелі, тематичні зони, скульптури, головний вхід.
# Записує в city.json як D.zoo
import xml.etree.ElementTree as ET, math, json, sys
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import polygonize, unary_union
osm, cj = sys.argv[1], sys.argv[2]
d = json.load(open(cj)); LAT0, LON0 = d['lat0'], d['lon0']
def xz(la, lo): return ((lo-LON0)*111320*math.cos(math.radians(LAT0)), -(la-LAT0)*110540)
N, W, NT, rel = {}, {}, [], None
for ev, e in ET.iterparse(osm):
    if e.tag == 'node':
        N[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
        t = {k.get('k'): k.get('v') for k in e.findall('tag')}
        if t: NT.append((e.get('id'), t))
    elif e.tag == 'way':
        W[e.get('id')] = ({k.get('k'): k.get('v') for k in e.findall('tag')}, [n.get('ref') for n in e.findall('nd')])
    elif e.tag == 'relation':
        t = {k.get('k'): k.get('v') for k in e.findall('tag')}
        if t.get('tourism') == 'zoo' and t.get('type') == 'multipolygon':
            rel = [m.get('ref') for m in e.findall('member') if m.get('type') == 'way' and m.get('role') == 'outer']
    if e.tag in ('way', 'relation'): e.clear()
lines = [LineString([xz(*N[r]) for r in W[w][1] if r in N]) for w in rel if w in W]
Z = unary_union(list(polygonize(unary_union(lines))))
if Z.geom_type != 'Polygon': Z = max(Z.geoms, key=lambda g: g.area)
R = lambda v: round(v, 1)
out = {'p': [[R(x), R(z)] for x, z in list(Z.exterior.coords)[:-1]], 'encl': [], 'ground': [], 'art': [], 'zones': [], 'gate': None}
for wid, (t, refs) in W.items():
    pts = [xz(*N[r]) for r in refs if r in N]
    if len(pts) < 4 or refs[0] != refs[-1]: continue
    try: P = Polygon(pts).buffer(0)
    except Exception: continue
    if P.is_empty or not P.representative_point().within(Z): continue
    ring = [[R(x), R(z)] for x, z in list(P.exterior.coords)[:-1]] if P.geom_type == 'Polygon' else None
    if not ring: continue
    n = t.get('name', '')
    if t.get('natural') in ('sand', 'bare_rock'): out['ground'].append({'p': ring, 'k': 's' if t['natural'] == 'sand' else 'r'})
    if n and not n.startswith('Зона') and 'building' not in t and t.get('landuse') != 'construction' and n not in ('Господарча зона', 'Театр Природи', 'Panda zoo'):
        out['encl'].append({'p': ring, 'n': n, 'a': round(P.area)})
    elif n and 'building' in t and (t.get('attraction') == 'animal' or t.get('building') == 'civic' or n in ('Океанаріум', 'Будинок приматів')):
        out['encl'].append({'p': ring, 'n': n, 'a': round(P.area), 'b': 1})
for nid, t in NT:
    x, z = xz(*N[nid])
    if not Point(x, z).within(Z): continue
    if t.get('tourism') == 'artwork': out['art'].append({'x': R(x), 'z': R(z), 'n': t.get('name', '')})
    elif t.get('zoo') == 'thematic_area' or (t.get('tourism') == 'zoo' and t.get('name')): out['zones'].append({'x': R(x), 'z': R(z), 'n': t['name']})
    elif t.get('name') == 'Головний вхід': out['gate'] = [R(x), R(z)]
d['zoo'] = out
json.dump(d, open(cj, 'w'), ensure_ascii=False, separators=(',', ':'))
print('зоопарк: вольєрів', len(out['encl']), 'ґрунт', len(out['ground']), 'скульптур', len(out['art']), 'зон', len(out['zones']), 'вхід', out['gate'])
