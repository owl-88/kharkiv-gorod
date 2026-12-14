import asyncio,sys
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':560,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_function("document.querySelector('#box button')",timeout=180000);await pg.evaluate("(()=>{const f=t=>[...document.querySelectorAll('#box button')].find(b=>t.test(b.textContent));const n=f(/Новая/);if(n){n.click();document.querySelector('#hok').click();f(/Держпром/).click()}else document.querySelector('#box button').click()})()");await pg.wait_for_timeout(4000)
    print(await pg.evaluate(sys.argv[1]))
    print('ERR',err);await b.close()
asyncio.run(m())
