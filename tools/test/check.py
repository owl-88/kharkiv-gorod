#!/usr/bin/env python3
"""Автоперевірка даних: python3 check.py [url]  → звіт у /tmp/check.json, код 1 якщо є порушення понад поріг."""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
URL=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html')+'?check&nostream&nofree&noao'
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'check.js')).read()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':800,'height':600});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto(URL);await pg.wait_for_function("window.__game&&document.querySelector('#box button')",timeout=300000)
    r=json.loads(await pg.evaluate(JS));r['pageerrors']=err;json.dump(r,open('/tmp/check.json','w'),ensure_ascii=False,indent=1)
    print(json.dumps(r['summary'],ensure_ascii=False),'ERR',err[:3]);await b.close()
asyncio.run(m())
