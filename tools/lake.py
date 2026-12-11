# Каскадное озеро в саду Шевченко (после реконструкции 2019–2020): по OSM (вода way 708804559, пороги 1460626755/56, мост 33759183)
# считает уровни трёх бассейнов от рельефа вокруг и кольца ступеней-трибун; кладёт в city.json как D.lake
import json,sys,numpy as np
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
P=sys.argv[1];d=json.load(open(P));h=d['hgt'];a=np.array(h['d'],dtype=float).reshape(h['nz'],h['nx'])/10
def TH(x,z):
    fx=min(max((x-h['x0'])/h['st'],0),h['nx']-1.001);fz=min(max((z-h['z0'])/h['st'],0),h['nz']-1.001);i,j=int(fx),int(fz);u,v=fx-i,fz-j
    return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
lake=None
for ar in d['areas']:
    if ar.get('t')!='water':continue
    xs=[q[0] for q in ar['p']];zs=[q[1] for q in ar['p']]
    if abs(sum(xs)/len(xs)-160)<30 and abs(sum(zs)/len(zs)-181)<15 and len(ar['p'])>20: lake=ar
assert lake,'озеро не найдено'
L=Polygon(lake['p']).buffer(0)
WE=[118.0,204.0]                      # пороги (waterway=weir)
x0,z0,x1,z1=L.bounds;cuts=[x0-1]+WE+[x1+1]
RIM=.5;STEP_D=.8;STEP_H=.32;NS=5;BAND=RIM+NS*STEP_D;LAND=3.0
pools=[]
for i in range(3):
    zone=box(cuts[i],z0-30,cuts[i+1],z1+30)
    ring=L.buffer(BAND+LAND).difference(L.buffer(BAND)).intersection(zone)
    hs=[TH(x,z) for x in np.arange(cuts[i],cuts[i+1],2) for z in np.arange(z0-12,z1+12,2) if ring.contains(Polygon([(x-.1,z-.1),(x+.1,z-.1),(x+.1,z+.1)]).centroid)]
    land=max(hs)+.05
    rim=land-(NS*STEP_H+.45);bot=rim-.8
    pools.append({'x':[cuts[i],cuts[i+1]],'land':round(land,2),'rim':round(rim,2),'bot':round(bot,2)})
# каскад: каждый следующий (западнее) бассейн не выше предыдущего
for i in [1,0]:
    pass
for i in range(1,-1,-1):
    pass
pools.sort(key=lambda p:p['x'][0])
for i in range(1,3):  # x растёт на восток; вода течёт на запад — восточный выше
    if pools[i]['rim']<pools[i-1]['rim']+.6:
        dlt=pools[i-1]['rim']+.6-pools[i]['rim']
        for k in('land','rim','bot'):pools[i][k]=round(pools[i][k]+dlt,2)
def rings(g):
    out=[]
    for poly in getattr(g,'geoms',[g]):
        if poly.is_empty or poly.geom_type!='Polygon':continue
        out.append([[[round(x,2),round(z,2)] for x,z in poly.exterior.coords[:-1]]]+[[[round(x,2),round(z,2)] for x,z in r.coords[:-1]] for r in poly.interiors])
    return out
for i,p in enumerate(pools):
    zone=box(p['x'][0],z0-30,p['x'][1],z1+30)
    p['floor']=rings(L.intersection(zone))
    p['rimr']=rings(L.buffer(RIM,join_style=2).difference(L).intersection(zone))
    p['steps']=[rings(L.buffer(RIM+(k+1)*STEP_D,join_style=2).difference(L.buffer(RIM+k*STEP_D,join_style=2)).intersection(zone)) for k in range(NS)]
    p['landr']=rings(L.buffer(BAND+LAND,join_style=2).difference(L.buffer(BAND,join_style=2)).intersection(zone))
# стенки порогов поперёк бассейна
weirs=[]
for x in WE:
    seg=L.intersection(LineString([(x,z0-5),(x,z1+5)]))
    if not seg.is_empty: c=list(seg.coords) if seg.geom_type=='LineString' else list(seg.geoms[0].coords);weirs.append([[round(c[0][0],2),round(c[0][1],2)],[round(c[-1][0],2),round(c[-1][1],2)]])
# дорожки, проходящие по воде (мост), режем: по дну бассейна не рисуем
Lb=L.buffer(.2);cut=0
for coll in('paths','roads'):
    keep=[]
    for r in d[coll]:
        ls=LineString(r['p'])
        if not ls.intersects(Lb):keep.append(r);continue
        g=ls.difference(Lb);cut+=1
        for part in getattr(g,'geoms',[g]):
            if part.length>.5:
                q=dict(r);q['p']=[[round(x,2),round(z,2)] for x,z in part.coords];keep.append(q)
    d[coll]=keep
d['lake']={'p':[[round(x,2),round(z,2)] for x,z in L.exterior.coords[:-1]],'pools':pools,'weirs':weirs,'band':BAND,'landw':LAND,'step':[STEP_D,STEP_H,NS],'rim':RIM,'bridge':[[166.9,166.25],[161.75,191.92]]}
json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'))
print('бассейны:',[(p['x'],p['land'],p['rim'],p['bot']) for p in pools],'пороги',weirs,'разрезано дорожек',cut)
