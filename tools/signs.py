# Світлофори й дорожні знаки з OSM -> city.json (D.sig)
# k: 's' світлофор біля стоп-лінії (з напрямком руху), 'gw' «Дати дорогу» 2.1, 'st' «STOP» 2.2,
#    'pc' «Пішохідний перехід» 5.35.1, 'ow' «Одностороння дорога» 5.5, 'ne' «В'їзд заборонено» 3.21
# h — напрямок руху транспорту, для якого стоїть знак (кут atan2(dx,dz)), w — ширина проїзної частини, j/g — перехрестя і фаза світлофора
import xml.etree.ElementTree as ET, math, json, sys
from collections import defaultdict
osm, cj = sys.argv[1], sys.argv[2]
d = json.load(open(cj)); LAT0, LON0 = d['lat0'], d['lon0']
X1, X2 = d['bx']; Z1, Z2 = d['bz']
def xz(la, lo): return ((lo-LON0)*111320*math.cos(math.radians(LAT0)), -(la-LAT0)*110540)
CAR = {'motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','primary_link','secondary_link','tertiary_link','trunk_link'}
WID = {'trunk':16,'primary':14,'secondary':11,'tertiary':9,'unclassified':7,'residential':7,'living_street':6,'primary_link':7,'secondary_link':7,'tertiary_link':6,'trunk_link':8}
N, NT, WAYS = {}, {}, []
for ev, e in ET.iterparse(osm):
    if e.tag == 'node':
        N[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
        t = {k.get('k'): k.get('v') for k in e.findall('tag')}
        if t.get('highway') in ('traffic_signals','give_way','stop','crossing'): NT[e.get('id')] = t
    elif e.tag == 'way':
        t = {k.get('k'): k.get('v') for k in e.findall('tag')}
        if t.get('highway') in CAR: WAYS.append((t, [n.get('ref') for n in e.findall('nd')]))
        e.clear()
inb = lambda x, z: X1 < x < X2 and Z1 < z < Z2
node_ways = defaultdict(list)
for wi, (t, refs) in enumerate(WAYS):
    for i, r in enumerate(refs): node_ways[r].append((wi, i))
def width(t):
    w = WID.get(t['highway'], 7)
    try:
        ln = int(t.get('lanes', '0'))
        if ln: w = max(w*.6, ln*3.3 if t.get('oneway') != 'yes' else ln*3.4)
    except ValueError: pass
    return round(w, 1)
def heading(refs, i, rev):
    a = xz(*N[refs[max(0, i-1)]]); b = xz(*N[refs[min(len(refs)-1, i+1)]])
    dx, dz = b[0]-a[0], b[1]-a[1]
    if rev: dx, dz = -dx, -dz
    return math.atan2(dx, dz)
out = []
R = lambda v: round(v, 1)
for nid, t in NT.items():
    if nid not in N: continue
    x, z = xz(*N[nid])
    if not inb(x, z): continue
    hw = t['highway']; dr = t.get('traffic_signals:direction') or t.get('direction')
    for wi, i in node_ways.get(nid, [])[:1]:
        wt, refs = WAYS[wi]; w = width(wt); ow = wt.get('oneway') == 'yes'
        if hw == 'traffic_signals':
            dirs = [False] if dr == 'forward' or (ow and dr != 'backward') else [True] if dr == 'backward' else [False, True]
            for rev in dirs: out.append({'k': 's', 'x': R(x), 'z': R(z), 'h': round(heading(refs, i, rev), 3), 'w': w})
        elif hw in ('give_way', 'stop'):
            if dr in ('forward', 'backward'): rev = dr == 'backward'
            else:  # знак — для руху до найближчого кінця дороги (до перехрестя)
                rev = i < len(refs)-1-i
            out.append({'k': 'gw' if hw == 'give_way' else 'st', 'x': R(x), 'z': R(z), 'h': round(heading(refs, i, rev), 3), 'w': w})
        elif hw == 'crossing' and t.get('crossing') in ('marked', 'zebra', 'uncontrolled', 'traffic_signals'):
            for rev in ([False] if ow else [False, True]):
                out.append({'k': 'pc', 'x': R(x), 'z': R(z), 'h': round(heading(refs, i, rev), 3), 'w': w, 'sg': 1 if t.get('crossing') == 'traffic_signals' else 0})
# односторонні: «5.5» на початку, «3.21» назустріч на кінці (якщо дорога довша за 40 м)
for t, refs in WAYS:
    if t.get('oneway') != 'yes' or t['highway'] not in CAR or len(refs) < 2: continue
    P = [xz(*N[r]) for r in refs if r in N]
    L = sum(math.hypot(P[k][0]-P[k-1][0], P[k][1]-P[k-1][1]) for k in range(1, len(P)))
    if L < 40: continue
    w = width(t)
    if inb(*P[0]): out.append({'k': 'ow', 'x': R(P[0][0]), 'z': R(P[0][1]), 'h': round(math.atan2(P[1][0]-P[0][0], P[1][1]-P[0][1]), 3), 'w': w, 'a': 1})
    if inb(*P[-1]): out.append({'k': 'ne', 'x': R(P[-1][0]), 'z': R(P[-1][1]), 'h': round(math.atan2(P[-2][0]-P[-1][0], P[-2][1]-P[-1][1]), 3), 'w': w, 'a': 1})
# перехрестя зі світлофорами: кластери світлофорів (до 45 м) і дві фази за віссю руху
S = [s for s in out if s['k'] == 's']
par = list(range(len(S)))
def f(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for a in range(len(S)):
    for b in range(a+1, len(S)):
        if abs(S[a]['x']-S[b]['x']) < 45 and abs(S[a]['z']-S[b]['z']) < 45 and math.hypot(S[a]['x']-S[b]['x'], S[a]['z']-S[b]['z']) < 45: par[f(a)] = f(b)
J = defaultdict(list)
for a in range(len(S)): J[f(a)].append(S[a])
for ji, (k, L) in enumerate(J.items()):
    ax = math.atan2(sum(math.sin(2*s['h']) for s in L), sum(math.cos(2*s['h']) for s in L))/2
    for s in L:
        dd = abs(((s['h']-ax+math.pi/2) % math.pi)-math.pi/2)
        s['j'] = ji; s['g'] = 0 if dd < math.pi/4 else 1
d['sig'] = out
json.dump(d, open(cj, 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('знаки/світлофори:', Counter(s['k'] for s in out), 'перехресть зі світлофорами:', len(J))
