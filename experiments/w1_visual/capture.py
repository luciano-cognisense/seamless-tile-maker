"""Capture actual editor renderer at reproducible fixed world coordinates.
Requires playwright, Chromium and Pillow. Does not alter the production HTML.
"""
import argparse, base64, json, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[2]);p.add_argument('--out',type=Path,required=True);p.add_argument('--pack',type=Path);p.add_argument('--project',type=Path);p.add_argument('--browser',default='/usr/bin/chromium')
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
src=(a.repo/'index.html').read_text()
needle='window.__lvl={exportZip,'
assert src.count(needle)==1
src=src.replace(needle,'window.__lvl={render, exportZip,')
project=json.loads((a.project or a.repo/'fase_demo_mundo1.json').read_text())
with tempfile.TemporaryDirectory() as t, sync_playwright() as pw:
    path=Path(t)/'index.html';path.write_text(src)
    browser=pw.chromium.launch(executable_path=a.browser,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto(path.as_uri(),wait_until='load',timeout=120000)
    page.wait_for_function('window.__lvl && window.__wld && window.__sprHD',timeout=120000)
    if a.pack:
        pack=json.loads(a.pack.read_text())
        page.evaluate('''pack=>{for(const item of pack.itens)item.id='u_'+pack.nome.replace(/\W+/g,'').slice(0,10)+'_'+item.id;window.__sprHD.packs.push(pack)}''',pack)
    page.evaluate('(project)=>{window.__lvl.loadProject(project);window.__lvl.start()}',project)
    page.wait_for_function('window.__lvl.K && window.__lvl.K.T===96',timeout=120000)
    page.wait_for_timeout(1800)
    # Two 18x12 tile camera crops, baseline and experiment use identical framing.
    for name,x,y in [('pier',11,10),('cargo',45,8)]:
        data=page.evaluate('''([x,y])=>{const c=document.createElement('canvas');c.width=1440;c.height=960;window.__lvl.render(c.getContext('2d'),c.width,c.height,x*96,y*96,1440/(18*96),{grid:false,markers:false,ui:false});return c.toDataURL('image/png').split(',')[1]}''',[x,y])
        (a.out/(name+'.png')).write_bytes(base64.b64decode(data))
    print('page errors',errs);assert not errs,errs
    browser.close()
