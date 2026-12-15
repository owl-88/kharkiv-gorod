#!/usr/bin/env python3
"""Острівці між дорогами без тегу OSM → суцільний асфальт. Бере /tmp/check.json (tools/test/check.py),
пише D.fill (центри клітинок 2×2 м) у city.json. Запускати після кожного osm2json.py."""
import json,sys
r=json.load(open('/tmp/check.json'))
cells=set()
for i in r['islands']:
    if i[3] or not i[4]: continue
    for x,z in i[4]:
        for dx in (-2,0,2):
            for dz in (-2,0,2): cells.add((round(x+dx,1),round(z+dz,1)))  # +1 клітинка навколо — без швів біля смуг
cells=[list(c) for c in sorted(cells)]
for f in sys.argv[1:]:
    D=json.load(open(f));D['fill']=cells;json.dump(D,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print(len(cells),'клітинок')
