"""Флагштоки з OSM (man_made=flagpole) у city.json як D.flags: [{x,z,h,c,n,roof}].

Чому: 101-метровий флагшток стояв за ручною точкою (−140, 1405) — за 89 м від справжнього (OSM node 9028354831, центр круглої
площадки у сквері біля Сергіївського майдану; owl 26.12 «И флагшток ты не там поставил»). Тепер місце — з даних.
Запуск після tools/water.py (той самий кеш OSM):  python3 tools/flags.py src/city.json [кеш-тека]
"""
import json, math, sys, glob, os
import xml.etree.ElementTree as ET
P = sys.argv[1]; CACHE = sys.argv[2] if len(sys.argv) > 2 else '/tmp/osm-water'
d = json.load(open(P)); LAT0, LON0 = d['lat0'], d['lon0']
KX = 111320 * math.cos(math.radians(LAT0)); KZ = 110540
fs = sorted(glob.glob(os.path.join(CACHE, 'map_*.osm')))
assert fs, 'нема кешу OSM: спершу python3 tools/water.py ' + P + ' ' + CACHE
def pip(x, z, p):
    c = False
    for i in range(len(p)):
        x1, z1 = p[i]; x2, z2 = p[i - 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-9) + x1: c = not c
    return c
seen = {}; bx, bz = d['bx'], d['bz']
for f in fs:
    for e in ET.parse(f).getroot():
        if e.tag != 'node': continue
        t = {c.get('k'): c.get('v') for c in e.findall('tag')}
        if t.get('man_made') != 'flagpole': continue
        x = round((float(e.get('lon')) - LON0) * KX, 2); z = round(-(float(e.get('lat')) - LAT0) * KZ, 2)
        if not (bx[0] <= x <= bx[1] and bz[0] <= z <= bz[1]): continue
        h = None
        try: h = float(t.get('height', '').replace('m', ''))
        except ValueError: pass
        q = {'id': e.get('id'), 'x': x, 'z': z, 'c': t.get('country') or t.get('flag:name') or ''}
        if h: q['h'] = h
        if t.get('name'): q['n'] = t['name']
        if any(pip(x, z, b['p']) for b in d['b'] if b['p'] and min(a for a, _ in b['p']) - 1 < x < max(a for a, _ in b['p']) + 1): q['roof'] = 1
        seen[e.get('id')] = q
d['flags'] = sorted(seen.values(), key=lambda q: q['id'])
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('флагштоків', len(d['flags']), [(q['id'], q['x'], q['z'], q.get('h'), q.get('roof')) for q in d['flags']])
