import asyncio, sys, json
from playwright.async_api import async_playwright
VIEWS=json.loads(sys.argv[1]); OUT=sys.argv[2]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        logs=[]
        pg.on('pageerror',lambda e: logs.append(f'PAGEERROR: {e}'))
        await pg.goto('http://localhost:8765/index.html')
        await pg.wait_for_function("document.querySelector('#box button')",timeout=180000)
        await pg.click('#box button'); await pg.wait_for_timeout(1000)
        await pg.evaluate("document.querySelectorAll('.hud,#mini,.sub,.attr').forEach(e=>e.style.display='none')")
        for v in VIEWS:
            n=v[0]; px,pz,cx,cy,cz,tx,ty,tz,hr=v[1:]
            await pg.evaluate(f"(()=>{{__game.view({px},{pz});__game.S.t={hr}*60;__game.S.alerts=false;window.__fc=[{cx},{cy},{cz},{tx},{ty},{tz}]}})()")
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=80)
        print('\n'.join(logs))
        await b.close()
asyncio.run(main())
