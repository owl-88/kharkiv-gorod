import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page();pg.on('pageerror',lambda e:print('PE',e));pg.on('console',lambda m:print('C',m.text[:200]))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(60000);await b.close()
asyncio.run(m())
