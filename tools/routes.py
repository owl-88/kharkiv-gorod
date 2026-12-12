# Маршрути громадського транспорту з OSM (relation type=route, route=bus|trolleybus) → city.json як D.routes
# лише ті, що мають щонайменше 3 вулиці в межах мапи; кінцева — з назви relation (після «→» або останнього « - »)
import xml.etree.ElementTree as ET,json,sys,re
OSM,CJ=sys.argv[1],sys.argv[2];D=json.load(open(CJ));ids={r['id'] for r in D['roads'] if r['t']!='service'}
out=[]
for ev,el in ET.iterparse(OSM):
  if el.tag=='relation':
    t={k.get('k'):k.get('v') for k in el.findall('tag')}
    if t.get('type')=='route' and t.get('route') in('bus','trolleybus'):
      w=[m.get('ref') for m in el.findall('member') if m.get('type')=='way' and m.get('ref') in ids]
      nm=t.get('name') or '';to=t.get('to') or ''
      if not to:
        m=re.split(r'\s*(?:→|->|–|—| - |- )\s*',re.sub(r'^.*?:\s*','',nm.replace('"','"')))
        to=m[-1].strip(' "”') if len(m)>1 else ''
      to=to.replace('Станція метро','ст. м.').replace('станція метро','ст. м.').replace('”','"').replace('"','"').strip()
      if len(set(w))>=3:
        kind='troll' if t['route']=='trolleybus' else ('bus12' if re.search(r'КП|Комунальн',t.get('operator','')) else 'marsh')  # комунальні — великі автобуси, решта — маршрутки (на фото 2020: зелені Богдан/Атаман)
        out.append({'k':kind,'ref':t.get('ref','').split(';')[0],'to':to,'w':sorted(set(w))})
    el.clear()
  elif el.tag in('node','way'):el.clear()
D['routes']=out;json.dump(D,open(CJ,'w'),ensure_ascii=False,separators=(',',':'))
for r in out:print(r['k'],r['ref'],r['to'],len(r['w']))
