"""Будинки OSM-мультиполігонами, у яких зовнішній контур складено з кількох ліній (28.12.2026, owl: «Тут вообще дом пропал», вулиця Григорія Сковороди, 5).
osm2json.py до 28.12 брав у мультиполігоні лише замкнені зовнішні лінії — такі будинки (8 на карті) не потрапляли в city.json.
  python3 tools/multipoly.py extract tools/osm-multipoly.json a.osm [b.osm ...]  — зібрати контури з OSM (як bld() в osm2json.py)
  python3 tools/multipoly.py apply tools/osm-multipoly.json src/city.json          — додати в city.json ті, яких там ще нема (повторний запуск нічого не дублює)
Після apply — python3 tools/fill.py (латки асфальту не мають лягати під новий будинок). Автотест: tools/test/osm-budynky.mjs (усі будинки OSM у city.json)."""
import xml.etree.ElementTree as ET, json, math, sys
LAT0,LON0=50.0035,36.229
KX=111320*math.cos(math.radians(LAT0)); KZ=110540
def num(v):
    try: return float(str(v).replace('m','').replace(',','.').split(';')[0])
    except: return None
DEF={'apartments':5,'house':2,'detached':2,'retail':1,'kiosk':1,'garage':1,'garages':1,'shed':1,'civic':2,'church':3,'university':4,'hospital':4,'office':5,'commercial':4,'hotel':6,'school':3,'public':4,'construction':4,'roof':1,'outbuilding':1}
def bld(c,t):
    h=num(t.get('height')); lv=num(t.get('building:levels')); mh=num(t.get('min_height')); ml=num(t.get('building:min_level')); kind=t.get('building')
    if t.get('building')=='roof': mh=mh or (h-1 if h else 3)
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
def rings(W,ways):
    """зовнішні лінії мультиполігона → замкнені контури (лінії стикуються кінцями в будь-якому напрямку)"""
    segs=[list(W[w]) for w in ways if w in W]; out=[]
    while segs:
        cur=segs.pop(0)
        while cur[0]!=cur[-1]:
            for i,s in enumerate(segs):
                if s[0]==cur[-1]: cur+=s[1:];segs.pop(i);break
                if s[-1]==cur[-1]: cur+=s[::-1][1:];segs.pop(i);break
            else: break
        if len(cur)>3 and cur[0]==cur[-1]: out.append(cur)
    return out
def pip(pt,poly):
    x,z=pt;c=False
    for i in range(len(poly)):
        x1,z1=poly[i];x2,z2=poly[i-1]
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1+1e-9)+x1: c=not c
    return c
def cover(p,bs):
    """частка точок сітки всередині контуру p, що лежать у будь-якому будинку bs (з частинами)"""
    xs=[q[0] for q in p];zs=[q[1] for q in p];x0,x1,z0,z1=min(xs),max(xs),min(zs),max(zs);st=max(1.0,min(x1-x0,z1-z0)/6);S=[]
    x=x0+st/2
    while x<x1:
        z=z0+st/2
        while z<z1:
            if pip((x,z),p): S.append((x,z))
            z+=st
        x+=st
    if not S: return 1
    G=[(min(q[0] for q in b['p']),max(q[0] for q in b['p']),min(q[1] for q in b['p']),max(q[1] for q in b['p']),b['p']) for b in bs if b.get('p')]
    n=sum(1 for x,z in S if any(g[0]<=x<=g[1] and g[2]<=z<=g[3] and pip((x,z),g[4]) for g in G))
    return n/len(S)
if sys.argv[1]=='extract':
    N={};W={};REL={}
    for f in sys.argv[3:]:
        r=ET.parse(f).getroot()
        for n in r.findall('node'): N[n.get('id')]=[round((float(n.get('lon'))-LON0)*KX,1),round(-(float(n.get('lat'))-LAT0)*KZ,1)]
        for w in r.findall('way'): W[w.get('id')]=[nd.get('ref') for nd in w.findall('nd')]
        for rel in r.findall('relation'):
            t={c.get('k'):c.get('v') for c in rel.findall('tag')}
            if 'building' in t: REL[rel.get('id')]=([m.get('ref') for m in rel.findall('member') if m.get('type')=='way' and m.get('role')=='outer'],t)
    out=[]
    for rid,(outs,t) in sorted(REL.items()):
        if all(W.get(o,[0,1])[0]==W.get(o,[0,1])[-1] for o in outs): continue  # усі контури замкнені — їх уже бере osm2json.py
        for rg in rings(W,outs):
            c=[N[x] for x in rg[:-1] if x in N]
            if len(c)>=3: d=bld(c,t);d['osm']='r'+rid;out.append(d)
    json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0); print(len(out),'контурів')
elif sys.argv[1]=='apply':
    A=json.load(open(sys.argv[2])); C=json.load(open(sys.argv[3])); bx,bz=C['bx'],C['bz']; n=0
    for a in A:
        p=a['p']; cx=sum(q[0] for q in p)/len(p); cz=sum(q[1] for q in p)/len(p)
        if not(bx[0]<cx<bx[1] and bz[0]<cz<bz[1]) or not all(bx[0]-5<x<bx[1]+5 and bz[0]-5<z<bz[1]+5 for x,z in p): continue
        if any(b.get('osm')==a['osm'] and b['p']==p for b in C['b']): continue
        if cover(p,C['b'])>=.3: continue  # на цьому місці вже є будинок (≥30% контуру під будинками city.json)
        C['b'].append(a); n+=1
    json.dump(C,open(sys.argv[3],'w'),ensure_ascii=False,separators=(',',':')); print('додано',n)
