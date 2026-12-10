import asyncio,sys
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':844});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_function("document.querySelector('#box button')",timeout=240000);await pg.click('#box button');await pg.wait_for_timeout(2000)
    for name,js in [('gosprom',"__game.view(-130,-150,0,.3)"),('sumska',"__game.view(420,230,3.1,.3)"),('garden',"__game.view(150,240,1.5,.3)"),('oda',"__game.view(300,-100,-1.57,.3)")]:
      await pg.evaluate(js);await pg.wait_for_timeout(1500)
      r=await pg.evaluate("(()=>{const i=__game.R.info.render;return [i.calls,i.triangles]})()")
      print(name,r)
    print(err);await b.close()
asyncio.run(m())
