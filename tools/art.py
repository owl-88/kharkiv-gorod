"""Вид пам'ятних об'єктів з OSM (меморіальна дошка, мурал, погруддя, стела…) у city.json: поле k у D.pts з t='art'.

Чому: osm2json зводив і пам'ятники, і меморіальні дошки (historic=memorial + memorial=plaque — 78 штук у центрі), і мурали в один вид 'art',
а гра на кожну таку точку ставила чорну фігуру на сірому постаменті посеред тротуару (owl 26.12, Сумська: «Літературній „стометрівці“» —
це дошка на стіні будинку, а не пам'ятник). Тепер гра бере вид з даних: дошка — на стіну, мурал/графіті — нічого окремого, статуя — фігура.
Запуск після tools/osm2json.py (кеш OSM як у water.py):  python3 tools/art.py src/city.json [кеш-тека]
"""
import json, math, sys, glob, os
import xml.etree.ElementTree as ET
P = sys.argv[1]; CACHE = sys.argv[2] if len(sys.argv) > 2 else '/tmp/osm-water'
d = json.load(open(P)); LAT0, LON0 = d['lat0'], d['lon0']
KX = 111320 * math.cos(math.radians(LAT0)); KZ = 110540
fs = sorted(glob.glob(os.path.join(CACHE, 'map_*.osm')))
assert fs, 'нема кешу OSM: спершу python3 tools/water.py ' + P + ' ' + CACHE
K = {'plaque': 'plaque', 'mural': 'mural', 'graffiti': 'mural', 'mosaic': 'mural', 'installation': 'inst', 'bust': 'bust',
     'stele': 'stele', 'stone': 'stone', 'obelisk': 'stele', 'war_memorial': 'stele', 'vehicle': 'inst',
     'statue': 'statue', 'sculpture': 'statue'}
src = {}
for f in fs:
    for e in ET.parse(f).getroot():
        if e.tag != 'node': continue
        t = {c.get('k'): c.get('v') for c in e.findall('tag')}
        if not (t.get('historic') in ('memorial', 'monument') or t.get('tourism') == 'artwork'): continue
        x = (float(e.get('lon')) - LON0) * KX; z = -(float(e.get('lat')) - LAT0) * KZ
        k = K.get(t.get('memorial')) or K.get(t.get('artwork_type')) or ('statue' if t.get('historic') == 'monument' else '')
        src[e.get('id')] = (x, z, t.get('name', ''), k)
n = c = 0; S = list(src.values())
for p in d['pts']:
    if p.get('t') != 'art': continue
    n += 1; best = None
    for x, z, nm, k in S:
        dd = math.hypot(x - p['x'], z - p['z'])
        if dd < 1.5 and (not p.get('n') or nm == p.get('n')) and (best is None or dd < best[0]): best = (dd, k)
    p.pop('k', None)
    if best and best[1]: p['k'] = best[1]; c += 1
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('art точок', n, 'з видом', c, Counter(p.get('k', '?') for p in d['pts'] if p.get('t') == 'art'))
