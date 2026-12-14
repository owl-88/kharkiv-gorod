import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for nm,vp in [('mp',{'width':390,'height':844}),('ml',{'width':844,'height':390})]:
      c=await b.new_context(viewport=vp,is_mobile=True,has_touch=True,device_scale_factor=1);pg=await c.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
      await pg.goto('http://localhost:8765/index.html');await pg.wait_for_function("document.querySelector('#box button')",timeout=180000);await pg.evaluate("(()=>{const f=t=>[...document.querySelectorAll('#box button')].find(b=>t.test(b.textContent));const n=f(/Новая/);if(n){n.click();document.querySelector('#hok').click();f(/Держпром/).click()}else document.querySelector('#box button').click()})()");await pg.wait_for_timeout(3000)
      await pg.screenshot(path=f'/home/claude/proj/shots/{nm}.jpg',type='jpeg')
      await pg.evaluate("document.querySelector('#tbF').dispatchEvent(new Event('touchstart',{bubbles:true}))");await pg.wait_for_timeout(1500)
      print(nm,await pg.evaluate("[!!__game&&!!document.querySelector('#tbH')&&getComputedStyle(document.querySelector('#tbH')).display,getComputedStyle(document.querySelector('#tbT')).display]"))
      await pg.screenshot(path=f'/home/claude/proj/shots/{nm}2.jpg',type='jpeg')
      await pg.evaluate("document.querySelector('#tbM').dispatchEvent(new Event('touchstart',{bubbles:true}))||document.querySelector('#tbM').click()");await pg.wait_for_timeout(800);print(await pg.evaluate("document.querySelector('#menu').classList.contains('on')"))
      print('ERR',err);await c.close()
    await b.close()
asyncio.run(m())
