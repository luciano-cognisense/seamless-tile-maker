import json
from playwright.sync_api import sync_playwright
C,R=80,22
def grid():return [['.']*C for _ in range(R)]
fr,fu,ag=grid(),grid(),grid()
def ground(c0,c1,top):
    for c in range(c0,c1+1):
        for r in range(top,R): fr[r][c]='R'
gaps=[(18,23),(41,45)]
ground(0,17,16);ground(24,27,16);ground(29,40,15);ground(46,79,16)
fr[15][28]='/'
for r in range(16,R):fr[r][28]='R'
for g0,g1 in gaps:
    for c in range(g0,g1+1):
        for r in range(R): fr[r][c]='.'
        fr[21][c]='R'
        for r in range(17,21): ag[r][c]='~'
for c in range(19,23): fr[13][c]='='
for c in range(18,24): fr[16][c]='='
for c in (19,22):
    for r in range(17,21): fu[r][c]='|'
for c in range(41,46): fr[16][c]='='
for c in (42,44):
    for r in range(17,21): fu[r][c]='|'
for c in range(62,73):
    fr[16][c]='#';fr[17][c]='#'
for c in range(42,45): fr[13][c]='='
for c in range(33,38): fr[11][c]='='
fr[15][52]='c';fr[15][53]='c';fr[14][53]='c';fr[15][60]='Q';fr[15][61]='Q'
for r in range(10,16): fu[r][66]='C'
for c in range(68,74): fr[12][c]='='
fr[15][7]='c'
rows=lambda g:[''.join(r) for r in g]
O=[]
def o(i,x,y,f=0):O.append({'id':i,'x':x,'y':y,'f':f})
o('cabana',10,16);o('inicio',3.2,16);o('barril',15,16);o('caixa_p',16.5,16);o('corda_rolo',5.5,16)
o('veleiro',21,17.2);o('raio_luz',20.5,17);o('alga',19.5,21);o('coral',22,21);o('alga',21.5,21);o('bolhas',20,21);o('cardume',21,19.5);o('estrela_mar',18.8,21);
o('poste_pier',17.8,16);o('gaivota',12,10.6);
o('arbusto',25,16);o('grama',26.5,16);o('pedra',27,16)
o('checkpoint',34,15);o('barraca',31.5,15)
o('lampiao',36.5,11);o('caixa',39,15)
o('ancora',40,15);o('bandeira',30.5,15)
o('raio_luz',43,17);o('medusa',43,19);o('concha',42,21);o('coral',44,21);o('bolhas',44.5,21)
o('guindaste',50,16);o('pilha_caixas',56,16);o('barril',58.5,16);o('boia',49,13,0)
o('arbusto',63,16);o('pedra',64.5,16);o('grama',62,16)
o('farol',72,16);o('bandeira',76.8,16);o('fim',77.8,16);o('gaivota',68.5,11.6);o('poste_pier',46.5,16)
for i,(x,y) in enumerate([(20,11.6),(21,11),(22,11.6),(35,9.5),(36,9.5),(37,9.5),(42.5,11),(43.5,10.5),(44.5,11),(53,12),(69,10.4),(71,10.4)]):o('moeda',x,y)
o('diamante',66,8)
for x,y in[(22,19.2),(43,19.5)]:o('moeda',x,y)
mk=[{'c':3,'r':15,'tipo':'inicio'},{'c':34,'r':14,'tipo':'checkpoint'},{'c':77,'r':15,'tipo':'fim'},{'c':14,'r':15,'tipo':'inimigo'},{'c':32,'r':14,'tipo':'inimigo'},{'c':58,'r':15,'tipo':'inimigo'},{'c':66,'r':7,'tipo':'segredo'}]
for x,y in[(20,11),(21,10),(22,11),(35,9),(36,9),(37,9)]:mk.append({'c':x,'r':int(y),'tipo':'moeda'})
fase={'objetos':O,'nome':'Mundo 1 · Pier da Vila (demo)','cols':C,'rows':R,'camadas':{'agua':rows(ag),'fundo':rows(fu),'frente':rows(fr)},'marcadores':mk}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1500,'height':950},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/seamless-tile-maker.html')
    pg.click('#welcomeGrid .wcard[data-w=w1]');pg.click('#welcomeGo');pg.click('.fstep[data-s=fase]');pg.wait_for_timeout(600)
    pj=pg.evaluate("window.__lvl.projJson()");pj['fases']=[fase];pj['atual']=0
    json.dump(pj,open('/home/claude/fase_demo_mundo1.json','w'),ensure_ascii=False)
    pg.evaluate("p=>window.__lvl.loadProject(p)",pj);pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#lAnim').click()");pg.click('text=Enquadrar');pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('#lMk').click()")
    box=pg.locator('#lCanvas').bounding_box()
    pg.mouse.move(box['x']+box['width']*.2,box['y']+box['height']*.62)
    for _ in range(6):pg.mouse.wheel(0,-300);pg.wait_for_timeout(120)
    pg.wait_for_timeout(500);pg.locator('#lCanvas').screenshot(path='shots/demo_zoom.png')
    pg.click('text=Enquadrar');pg.wait_for_timeout(400)
    pg.locator('#lCanvas').screenshot(path='shots/demo_full.png')
    from PIL import Image
    im=Image.open('shots/demo_full.png');w,h=im.size;print(w,h);im.crop((0,int(h*.30),w//2,int(h*.72))).save('shots/demoL.png');im.crop((w//2,int(h*.30),w,int(h*.72))).save('shots/demoR.png');print(errs)
