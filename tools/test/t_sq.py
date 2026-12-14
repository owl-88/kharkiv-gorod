import asyncio,sys
from playwright.async_api import async_playwright
SH=[('sq1','60,-150','[90,TH(90,-120)+1.8,-120,-130,TH(-130,-340)+15,-340]'),('sq2','0,-300','[30,TH(30,-60)+40,-60,-60,TH(-60,-300),-300]'),('sq3','-20,-200','[-40,TH(-40,-190)+1.8,-190,150,TH(150,-240)+3,-240]')]
if len(sys.argv)>1: SH=[tuple(a.split('|')) for a in sys.argv[1:]]
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':560,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_function("document.querySelector('#box button')",timeout=180000);await pg.evaluate("(()=>{const f=t=>[...document.querySelectorAll('#box button')].find(b=>t.test(b.textContent));const n=f(/Новая/);if(n){n.click();document.querySelector('#hok').click();f(/Держпром/).click()}else document.querySelector('#box button').click()})()");await pg.wait_for_timeout(1000)
    await pg.evaluate("__game.S.alerts=false;__game.S.t=11*60;document.querySelectorAll('.hud,#mini,.sub,.attr,.zone,#zone').forEach(e=>e.style.display='none')")
    import os
    if os.environ.get('PRE'):print(await pg.evaluate(os.environ['PRE']))
    for nm,v,fc in SH:
      await pg.evaluate(f"__game.view({v});window.__fc={fc}");await pg.wait_for_timeout(3500);await pg.screenshot(path=f'/home/claude/proj/shots/{nm}.jpg',type='jpeg')
    print('ERR',err);await b.close()
asyncio.run(m())
