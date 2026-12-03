import asyncio, json, sys, urllib.parse
from playwright.async_api import async_playwright
jobs=json.load(open(sys.argv[1]))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        for j in jobs:
            w,h=j.get('w',1600),j.get('h',1000)
            pg=await b.new_page(viewport={"width":w,"height":h})
            errs=[]; pg.on("console", lambda m: m.type=="error" and errs.append(m.text[:200]))
            q=urllib.parse.urlencode({'s':json.dumps(j['spec']),'w':w,'h':h,'bg':j.get('bg','F4F1EA'),'fov':j.get('fov',28),'exp':j.get('exp',0.95),'so':j.get('so',0.22)})
            await pg.goto("http://localhost:8765/_render/index.html?"+q)
            await pg.wait_for_function("window.ready===true", timeout=120000)
            await pg.wait_for_timeout(300)
            await pg.locator('canvas').screenshot(path=j['out'])
            print(j['out'], errs); await pg.close()
        await b.close()
asyncio.run(main())
