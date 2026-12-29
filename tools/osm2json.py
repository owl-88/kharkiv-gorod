import xml.etree.ElementTree as ET, json, math, sys
src, out = sys.argv[1], sys.argv[2]
r = ET.parse(src).getroot()
b = r.find('bounds'); LAT0=(float(b.get('minlat'))+float(b.get('maxlat')))/2; LON0=(float(b.get('minlon'))+float(b.get('maxlon')))/2
# точка отсчёта координат фиксирована (центр первого куска), чтобы координаты в игре не съезжали при расширении карты
if len(sys.argv)>4: LAT0,LON0=float(sys.argv[3]),float(sys.argv[4])
KX=111320*math.cos(math.radians(LAT0)); KZ=110540
def P(lat,lon): return [round((lon-LON0)*KX,1), round(-(lat-LAT0)*KZ,1)]
N={}; T=lambda e:{c.get('k'):c.get('v') for c in e.findall('tag')}
nodes_tagged=[]
for n in r.findall('node'):
    N[n.get('id')]=P(float(n.get('lat')),float(n.get('lon')))
    if n.find('tag') is not None: nodes_tagged.append((n.get('id'),T(n)))
W={}
for w in r.findall('way'):
    W[w.get('id')]=([nd.get('ref') for nd in w.findall('nd')],T(w))
def coords(refs): return [N[x] for x in refs if x in N]
def num(v):
    try: return float(str(v).replace('m','').replace(',','.').split(';')[0])
    except: return None
def pip(pt,poly):
    x,z=pt;c=False
    for i in range(len(poly)):
        x1,z1=poly[i];x2,z2=poly[i-1]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1+1e-9)+x1: c=not c
    return c
def cent(p): return [sum(a for a,_ in p)/len(p), sum(b for _,b in p)/len(p)]
DEF={'apartments':5,'house':2,'detached':2,'retail':1,'kiosk':1,'garage':1,'garages':1,'shed':1,'civic':2,'church':3,'university':4,'hospital':4,'office':5,'commercial':4,'hotel':6,'school':3,'public':4,'construction':4,'roof':1,'outbuilding':1}
def bld(c,t,part=False):
    h=num(t.get('height')); lv=num(t.get('building:levels')); mh=num(t.get('min_height')); ml=num(t.get('building:min_level'))
    kind=t.get('building:part') if part else t.get('building')
    if t.get('building')=='roof' or t.get('building:part')=='roof': mh=mh or (h-1 if h else 3); 
    if h is None: h=(lv if lv is not None else DEF.get(kind,3))*3.3+(0.8 if (lv or 0)>1 else 0)
    if mh is None: mh=(ml*3.3) if ml else 0
    if h<=mh: h=mh+2
    d={'p':c,'h':round(h,1)}
    if mh: d['m']=round(mh,1)
    for k,kk in [('building:colour','c'),('roof:colour','rc'),('roof:shape','rs'),('name','n'),('building:material','mat')]:
        if k in t: d[kk]=t[k]
    d['k']=kind or 'yes'
    if t.get('addr:housenumber'): d['ad']=(t.get('addr:street','').replace(' вулиця','').replace('вулиця ','')+', '+t['addr:housenumber']).strip(', ')
    if t.get('entrance') or t.get('building:flats'): d['fl']=t.get('building:flats')
    return d
blds=[];parts=[]
for wid,(refs,t) in W.items():
    if len(refs)<4 or refs[0]!=refs[-1]: continue
    c=coords(refs[:-1])
    if len(c)<3: continue
    if 'building:part' in t: parts.append(bld(c,t,True))
    elif 'building' in t: blds.append(bld(c,t))
# multipolygon buildings: outer closed ways
for rel in r.findall('relation'):
    t=T(rel)
    if 'building' not in t: continue
    # зовнішній контур може бути складений з кількох ліній (вулиця Григорія Сковороди, 5 — до 28.12 таких 8 будинків не потрапляли на карту, tools/multipoly.py)
    outs=[m.get('ref') for m in rel.findall('member') if m.get('type')=='way' and m.get('role')=='outer' and m.get('ref') in W]
    segs=[list(W[o][0]) for o in outs]
    while segs:
        cur=segs.pop(0)
        while cur[0]!=cur[-1]:
            for i,sg in enumerate(segs):
                if sg[0]==cur[-1]: cur+=sg[1:];segs.pop(i);break
                if sg[-1]==cur[-1]: cur+=sg[::-1][1:];segs.pop(i);break
            else: break
        if len(cur)>3 and cur[0]==cur[-1]:
            c=coords(cur[:-1])
            if len(c)>=3: blds.append(bld(c,t))
# drop outlines that contain parts
def area(p): return abs(sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p))))/2
pc=[(cent(p['p']),area(p['p'])) for p in parts]
keep=[]
for bd in blds:
    inside=sum(a for c,a in pc if pip(c,bd['p']))
    if inside>0.6*area(bd['p']): bd['skip']=1
    keep.append(bd)
LMN=[{'n':x['n'],'x':round(cent(x['p'])[0]),'z':round(cent(x['p'])[1]),'h':x['h']} for x in keep if x.get('n')]
B=[x for x in keep if not x.get('skip')]+[dict(p,part=1) for p in parts]
CAR={'motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','primary_link','secondary_link','tertiary_link','service'}
roads=[];paths=[];areas=[];rails=[]
for wid,(refs,t) in W.items():
    refs=[x for x in refs if x in N]
    c=coords(refs)
    if len(c)<2: continue
    hw=t.get('highway')
    closed=refs[0]==refs[-1] and len(refs)>3
    if hw and not (closed and (t.get('area')=='yes')):
        d={'p':c,'t':hw,'id':wid,'r':refs}
        if 'name' in t: d['n']=t['name']
        if t.get('oneway') in ('yes','1'): d['o']=1
        if 'lanes' in t: d['l']=num(t['lanes'])
        if t.get('surface') in ('sett','unhewn_cobblestone','cobblestone'): d['s']='sett'
        if t.get('tunnel')=='building_passage' or t.get('covered')=='yes': d['arch']=1
        (roads if hw in CAR else paths).append(d)
    elif closed:
        ar=None
        if hw in('pedestrian','footway') or t.get('area:highway') in('pedestrian','footway') or t.get('place')=='square': ar='plaza'
        elif t.get('leisure') in('park','garden','dog_park') : ar='park'
        elif t.get('landuse') in('grass','meadow','village_green') or t.get('natural') in('grassland','scrub'): ar='grass'
        elif t.get('landuse')=='flowerbed': ar='flower'
        elif t.get('natural')=='wood' or t.get('landuse')=='forest': ar='wood'
        elif t.get('natural')=='water' or t.get('amenity')=='fountain': ar='water'
        elif t.get('leisure') in('pitch','playground','sports_centre'): ar='pitch'
        elif t.get('amenity')=='parking': ar='parking'
        elif t.get('historic')=='monument': ar='monument'
        if ar and 'building' not in t:
            d={'p':coords(refs[:-1]),'t':ar}
            if 'name' in t: d['n']=t['name']
            if ar=='monument' and 'height' in t: d['h']=num(t['height'])
            areas.append(d)
    if t.get('railway')=='tram': rails.append(c)
# пешеходные площади-мультиполигоны (плитка площади Свободы и т.п.)
def rings(refsets):
    segs=[list(x) for x in refsets if len(x)>1];out=[]
    while segs:
        cur=segs.pop(0)
        while cur[0]!=cur[-1]:
            for i,sg in enumerate(segs):
                if sg[0]==cur[-1]: cur+=sg[1:];segs.pop(i);break
                if sg[-1]==cur[-1]: cur+=sg[::-1][1:];segs.pop(i);break
            else: break
        if cur[0]==cur[-1] and len(cur)>3: out.append(cur)
    return out
for rel in r.findall('relation'):
    t=T(rel)
    if t.get('type')!='multipolygon' or 'building' in t: continue
    sett=t.get('surface') in ('sett','unhewn_cobblestone','cobblestone') and 'area:highway' in t
    sq=t.get('place')=='square'
    if not (t.get('highway')=='pedestrian' or t.get('area:highway')=='pedestrian' or sett or sq): continue
    outs=[W[m.get('ref')][0] for m in rel.findall('member') if m.get('type')=='way' and m.get('role')=='outer' and m.get('ref') in W]
    for rg in rings(outs):
        c=coords(rg[:-1])
        if len(c)>=3: areas.append({'p':c,'t':'square' if sq else 'sett' if sett and t.get('area:highway')!='pedestrian' else 'plaza'})
pts=[]
for nid,t in nodes_tagged:
    x,z=N[nid];kind=None;name=t.get('name')
    if t.get('natural')=='tree': kind='tree'
    elif t.get('highway')=='street_lamp': kind='lamp'
    elif t.get('amenity')=='bench': kind='bench'
    elif t.get('highway')=='traffic_signals': kind='signal'
    elif t.get('highway')=='crossing': kind='cross'
    elif t.get('amenity') in('waste_basket','waste_disposal'): kind='bin'
    elif t.get('shop')=='kiosk': kind='kiosk'
    elif t.get('railway')=='subway_entrance': kind='metro'
    elif t.get('highway')=='bus_stop' or t.get('railway')=='tram_stop': kind='stop'
    elif t.get('amenity') in('cafe','restaurant','fast_food','bank','pharmacy','post_office','bar','pub') or ('shop' in t): kind='poi'; 
    elif t.get('historic') in('memorial','monument') or t.get('tourism')=='artwork': kind='art'
    elif t.get('amenity')=='fountain': kind='fountain'
    if not kind: continue
    d={'x':x,'z':z,'t':kind}
    if name: d['n']=name
    if kind=='stop' and t.get('shelter') in('yes','no'): d['sh']=t['shelter']
    if kind=='poi': d['a']=t.get('amenity') or ('shop:'+t.get('shop',''))
    if kind=='poi' and t.get('opening_hours'): d['oh']=t['opening_hours']
    if kind=='poi' and t.get('addr:housenumber'): d['ad']=(t.get('addr:street','').replace(' вулиця','').replace('вулиця ','')+', '+t['addr:housenumber']).strip(', ')
    pts.append(d)
X1,Z2=P(float(b.get('minlat')),float(b.get('minlon')));X2,Z1=P(float(b.get('maxlat')),float(b.get('maxlon')))
HX=max(-X1,X2);HZ=max(-Z1,Z2)
inb=lambda x,z,m:X1-m<x<X2+m and Z1-m<z<Z2+m

# дороги и дорожки не должны уходить в дома: режем линии по стенам зданий (кроме тонких частей/крыш на опорах)
GB={};GC=30
solid=[b for b in B if not b.get('m') and b.get('k') not in ('roof',) and len(b['p'])>=3]
for i,b in enumerate(solid):
    xs=[q[0] for q in b['p']];zs=[q[1] for q in b['p']]
    for gx in range(int(min(xs)//GC),int(max(xs)//GC)+1):
        for gz in range(int(min(zs)//GC),int(max(zs)//GC)+1): GB.setdefault((gx,gz),[]).append(b['p'])
def inside(x,z):
    for p in GB.get((int(x//GC),int(z//GC)),()):
        if pip((x,z),p): return True
    return False
def clipline(d,uid):
    pts=d['p'];refs=d.get('r') or [None]*len(pts);out=[];cur=None
    def flush():
        nonlocal cur
        if cur and len(cur[0])>=2: out.append(cur)
        cur=None
    for i in range(len(pts)):
        ins=inside(*pts[i])
        if i>0:
            a,b=pts[i-1],pts[i];n=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])//1.5))
            # ищем вход/выход из здания внутри отрезка
            prev=inside(*a)
            for k in range(1,n+1):
                t=k/n;q=[round(a[0]+(b[0]-a[0])*t,1),round(a[1]+(b[1]-a[1])*t,1)];iq=inside(*q)
                if iq!=prev:
                    if iq:  # вошли в дом — обрываем
                        if cur is None: cur=[[a],[refs[i-1] or f'c{uid}_{i}a']]
                        cur[0].append(q);cur[1].append(f'c{uid}_{i}_{k}');flush()
                    else:   # вышли из дома — начинаем заново
                        cur=[[q],[f'c{uid}_{i}_{k}']]
                    prev=iq
            if not ins and not prev:
                if cur is None: cur=[[a],[refs[i-1]]]
                if cur[0][-1]!=b: cur[0].append(b);cur[1].append(refs[i])
        elif not ins: cur=[[pts[0]],[refs[0]]]
    flush()
    res=[]
    for k,(p,r) in enumerate(out):
        e=dict(d);e['p']=p;e['r']=[x if x is not None else f'c{uid}_{k}_{j}' for j,x in enumerate(r)];res.append(e)
    return res
nr=[];npth=[];cut=0
for k,d in enumerate(roads):
    if d['t'] in ('motorway','trunk','primary','secondary') or d.get('arch'): nr.append(d);continue
    c=clipline(d,'r%d'%k);cut+=(len(c)!=1);nr+=c
for k,d in enumerate(paths):
    if d.get('arch'): npth.append(d);continue
    c=clipline(d,'p%d'%k);cut+=(len(c)!=1);npth+=c
roads,paths=nr,npth
print('clipped lines:',cut)
B=[x for x in B if inb(*cent(x['p']),40)]
areas=[a for a in areas if inb(*cent(a['p']),60)]
pts=[q for q in pts if inb(q['x'],q['z'],5)]
# дороги/дорожки: только те, что заходят в карту (Overpass отдаёт и далёкие куски отношений)
roads=[r for r in roads if any(inb(x,z,30) for x,z in r['p'])]
paths=[r for r in paths if any(inb(x,z,30) for x,z in r['p'])]
# ограждения из OSM: заборы, стены, подпорные стенки, живые изгороди, отбойники; проходы там, где их пересекают дороги/дорожки и ворота
fen=[]
try:
    from shapely.geometry import LineString, Point
    from shapely.ops import unary_union
    from shapely.strtree import STRtree
    gates=[Point(*N[nid]) for nid,t in nodes_tagged if t.get('barrier') in('gate','lift_gate','entrance','swing_gate','kissing_gate','turnstile')]
    HW=[LineString(d['p']) for d in roads]+[LineString(d['p']) for d in paths if len(d['p'])>1]
    WD=[(4.2 if d['t']!='service' else 3) for d in roads]+[1.6 for d in paths if len(d['p'])>1]
    tree=STRtree(HW);gt=STRtree(gates) if gates else None
    BT={'fence':(1.2,'f'),'wall':(2.0,'w'),'retaining_wall':(1.0,'r'),'hedge':(1.0,'h'),'guard_rail':(.75,'g'),'yes':(1.2,'f'),'handrail':(1.0,'g')}
    for wid,(refs,t) in W.items():
        bt=t.get('barrier')
        if bt not in BT: continue
        c=coords(refs)
        if len(c)<2: continue
        L=LineString(c)
        if not any(inb(x,z,5) for x,z in c): continue
        holes=[HW[i].buffer(WD[i]) for i in tree.query(L) if HW[i].intersects(L)]
        if gt is not None: holes+=[gates[i].buffer(1.8) for i in gt.query(L.buffer(1)) if gates[i].distance(L)<1]
        g=L.difference(unary_union(holes)) if holes else L
        h=num(t.get('height')) or BT[bt][0]
        for part in (getattr(g,'geoms',None) or [g]):
            if part.is_empty or part.length<1.2: continue
            fen.append({'p':[[round(x,1),round(z,1)] for x,z in part.coords],'k':BT[bt][1],'h':round(min(h,4),2),'id':int(wid)})
    print('ограждений',len(fen))
except ImportError:
    print('shapely не установлен — ограждения пропущены')
data={'lm':LMN,'hx':round(HX),'hz':round(HZ),'bx':[round(X1),round(X2)],'bz':[round(Z1),round(Z2)],'lat0':LAT0,'lon0':LON0,'b':B,'roads':roads,'paths':paths,'areas':areas,'rails':rails,'pts':pts,'fen':fen}
s=json.dumps(data,ensure_ascii=False,separators=(',',':'))
open(out,'w').write(s)
print(len(B),'blds',len(roads),'roads',len(paths),'paths',len(areas),'areas',len(pts),'pts',len(s)//1024,'KB')
