# Помечает контуры зданий, которые в OSM полностью разложены на building:part (Simple 3D Buildings):
# такие контуры не рисуются (иначе стены контура и частей накладываются и рябят). Использование: parts.py city.json
import json,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
P=sys.argv[1];d=json.load(open(P))
def poly(p):
    g=Polygon(p)
    return g if g.is_valid else make_valid(g).buffer(0)
parts=[(i,poly(b['p'])) for i,b in enumerate(d['b']) if b.get('part') and len(b['p'])>=3]
n=0;out=[]
for b in d['b']:
    for k in('hp',):b.pop(k,None)
    if b.get('part') or len(b['p'])<3: continue
    o=poly(b['p'])
    if o.area<1: continue
    ins=[g for i,g in parts if g.intersects(o) and g.intersection(o).area>.6*max(g.area,1e-6)]
    if not ins: continue
    cov=unary_union(ins).intersection(o).area/o.area
    for i,g in parts:
        if g.intersects(o) and g.intersection(o).area>.6*max(g.area,1e-6):
            pb=d['b'][i]
            if b.get('n'):pb['pn']=b['n']
            # часть целиком внутри коробки: ниже верха коробки её не видно — режем, чтобы стены не совпадали
            if cov<.85 and g.intersection(o).area>.97*g.area and (pb.get('m') or 0)<b['h']:
                if pb['h']<=b['h']+.3: pb['hid']=1
                else: pb['m']=b['h']
    if cov>=.85:
        b['hp']=1;n+=1;out.append((b.get('n') or '-',round(cov,2)))
json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'))
print(n,'контуров разложены на части');[print(' ',x) for x in out]
