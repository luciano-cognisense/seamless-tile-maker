import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,fb,smooth,paste,hazeit,enc,ramp,clouds
from items9 import *
from bg_w3 import tree
HZ=(214,240,222)
def bosque():
    rg=np.random.default_rng(2);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);base=int(.72*H)
    tones=[(70,150,120),(84,168,130),(60,134,110)]
    for x in range(-60,W+120,70):
        tree(d,x,base+int(rg.integers(-20,10)),1.6+rg.random()*1.1,rg,tones)
    a=np.asarray(im).astype(float);a[...,:3]=a[...,:3]*.6+np.array(HZ)*.4
    return a
def ruinas():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.86*H);hz=(190,224,206)
    for x in(300,1350,2400):paste(c,hazeit(templo(),hz,.3),x,base,.9)
    for x in(800,1800,2800):paste(c,hazeit(arco_ruina(),hz,.25),x,base,.8)
    for x in(560,1600,2650):paste(c,hazeit(estatua(),hz,.25),x,base,.9)
    rg=np.random.default_rng(7);d=ImageDraw.Draw(c)
    for x in(130,1100,2100,2950):tree(d,x,base,2.2,rg,[(54,128,86),(70,150,96),(44,108,78)])
    return np.asarray(c).astype(float)
def frente():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.96*H)
    for x in(400,1400,2300):paste(c,tocha_azul(1),x,base,1.0)
    for x in(900,1950,2850):paste(c,cristal_turquesa(),x,base,1.0)
    for x in(650,1650,2550):paste(c,pedra_runa(1),x,base,1.0)
    return np.asarray(c).astype(float)
def raios():
    sh=Image.new('RGBA',(W,H),(0,0,0,0));sd=ImageDraw.Draw(sh)
    for x in range(60,W,300):sd.polygon([(x,0),(x+70,0),(x+300,H*.8),(x+140,H*.8)],fill=(255,250,190,44))
    sh=sh.filter(ImageFilter.GaussianBlur(22))
    for x in range(150,W,430):paste(sh,cipos(),x,330,1.0)
    return np.asarray(sh).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('nuvens',clouds),('bosque',bosque),('ruinas',ruinas),('frente',frente),('raios',raios)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w7':out},open('/home/claude/art/bg_w7.json','w'))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([159,220,200])*(1-g)+np.array([242,248,220])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('nuvens','bosque','ruinas','frente','raios'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w7_prev.png')
