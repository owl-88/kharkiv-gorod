#!/usr/bin/env python3
"""Контрольні ракурси: python3 views.py ref  — зняти еталон; python3 views.py  — зняти й порівняти з еталоном.
Машини, люди й сніг приховані, час 11:00. Різниця >4% — підозра, що зачепили не те."""
import asyncio,sys,os,json
from playwright.async_api import async_playwright
from PIL import Image,ImageChops,ImageStat
V=[('derzh','156,-276','[156,TH(156,-180)+3,-180,156,TH(156,-330)+20,-330]'),
 ('svoboda','300,-100','[330,TH(330,-20)+60,-20,120,TH(120,-420)+20,-420]'),
 ('mkonst','230,1300','[180,TH(180,1260)+60,1260,240,TH(240,1320),1320]'),
 ('dytsvit','262,1385','[265,TH(265,1378)+1.8,1378,238,TH(238,1400)+4,1400]'),
 ('nikolsky','330,1330','[322,TH(322,1318)+3,1318,355,TH(355,1362)+10,1362]'),
 ('pzhata','214,1124','[214,TH(214,1110)+1.8,1110,233,TH(233,1124)+4,1124]'),
 ('aveplaza','240,970','[225,TH(225,940)+30,940,285,TH(285,1005)+15,1005]'),
 ('salamandra','295,772','[300,TH(300,745)+5,745,285,TH(285,775)+3,775]'),
 ('opera','240,440','[215,TH(215,410)+12,410,240,TH(240,468)+8,468]'),
 ('dzerkalny','390,520','[370,TH(370,500)+8,500,390,TH(390,533)+2,533]'),
 ('ukraina','-53,280','[-70,TH(-70,265)+6,265,-53,TH(-53,299)+6,299]'),
 ('knyzhkovy','-95,740','[-110,TH(-110,720)+15,720,-95,TH(-95,762),762]'),
 ('sadshev','238,0','[260,TH(260,-20)+25,-20,200,TH(200,60),60]'),
 ('bursatsky','-40,1100','[-60,TH(-60,1080)+30,1080,30,TH(30,1160),1160]'),
 ('sumska_n','260,600','[262,TH(262,600)+2,600,268,TH(268,500)+4,500]'),
 ('overview','0,600','[-150,TH(-150,1000)+180,1000,250,TH(250,600),600]')]
REF=os.path.expanduser('~/proj/shots/ref');os.makedirs(REF,exist_ok=True)
mode=sys.argv[1] if len(sys.argv)>1 else 'cmp'
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':560,'height':420});await pg.add_init_script("try{localStorage.clear();localStorage.setItem('kh-q','high')}catch(e){}");err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/index.html?noao');await pg.wait_for_function("document.querySelector('#box button')",timeout=300000)
    await pg.evaluate("(()=>{const f=t=>[...document.querySelectorAll('#box button')].find(b=>t.test(b.textContent));const n=f(/Новая/);if(n){n.click();document.querySelector('#hok').click();document.querySelector('#haddr').value='Сумська, 57';document.querySelector('#hgo').click();f(/Держпром/).click()}else document.querySelector('#box button').click()})()");await pg.wait_for_timeout(1000)
    await pg.evaluate("__game.S.alerts=false;__game.S.t=11*60;[...document.body.children].forEach(e=>{if(!e.querySelector('canvas')&&e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT')e.style.display='none'});__game.CARS.forEach(c=>c.g.visible=false);__game.PEDS.forEach(q=>q.g.visible=false);__game.scene.children.forEach(o=>{if(o.isPoints)o.visible=false})")
    res={}
    for nm,v,fc in V:
      await pg.evaluate(f"__game.view({v});window.__fc={fc}");await pg.wait_for_timeout(3000)
      f=f'{REF}/{nm}.png' if mode=='ref' else f'/tmp/view_{nm}.png';await pg.screenshot(path=f)
      if mode!='ref' and os.path.exists(f'{REF}/{nm}.png'):
        a=Image.open(f'{REF}/{nm}.png').convert('L');c=Image.open(f).convert('L');d=ImageChops.difference(a,c).point(lambda x:255 if x>28 else 0)
        res[nm]=round(ImageStat.Stat(d).mean[0]/255*100,2)
    print(json.dumps(res),'ERR',err[:2]);await b.close()
asyncio.run(m())
