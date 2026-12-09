import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,fb,smooth,paste,hazeit,enc,ramp,clouds
from items7 import *
from bg_w4 import forest,conifer
HZ=(226,240,252)
def picos():
    Y,X=np.mgrid[0:H,0:W];base=int(.66*H);xs=np.arange(W)
    p=sum(a*np.sin(2*np.pi*k*xs/W+ph) for a,k,ph in((150,3,.4),(70,5,1.3),(34,11,2.1),(14,29,.7)))
    p=np.abs(p)*1.5
    top=base-60-p;mask=Y>top[None,:]
    nz=fb(81,50,3)
    depth=np.clip((Y-top[None,:])/260,0,1)
    snow=np.clip(1-depth*3.2+.2*(nz-.5),0,1)[...,None]
    rock=ramp(np.clip(.3+.5*nz,0,1),[(0,(76,98,140)),(1,(130,154,192))])
    col=snow*np.array([246,250,255.])+(1-snow)*rock
    gx=np.gradient(ndi.gaussian_filter(top,2));col=col*(1+np.clip(-gx*.05,-.18,.22))[None,:,None]
    col=col*.62+np.array(HZ)*.38
    return np.dstack([col,ndi.gaussian_filter(mask.astype(float),1.2)*255])
def pinos():
    im=forest(7,int(.76*H),30,.9,1.5,[(34,90,76),(44,108,86),(28,76,70)],HZ,.16)
    a=np.asarray(im).astype(float)
    # neve nos galhos: clareia
    a[...,:3]=a[...,:3]*.8+np.array([230,244,255])*.2
    return a
def neve():
    rg=np.random.default_rng(3);c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.94*H);hz=(218,234,250)
    d=ImageDraw.Draw(c)
    for x in range(-100,W+200,260):
        r=120+rg.random()*70;d.ellipse([x-r*1.6,base-r*.5,x+r*1.6,base+r*1.2],fill=(246,250,255,255))
    for x in(200,900,1700,2500):paste(c,pinheiro_neve(),x,base-26,1.05)
    for x in(520,1450,2300):paste(c,hazeit(cabana_neve(),hz,.1),x,base-30,.85)
    for x in(1150,2800):paste(c,iglu(),x,base-26,.8)
    for x in(760,2000):paste(c,boneco_neve(),x,base-24,.8)
    for x in(300,1300,2200):paste(c,fogueira(1),x,base-24,.7)
    return np.asarray(c).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('nuvens',clouds),('picos',picos),('pinos',pinos),('neve',neve)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w5':out},open('/home/claude/art/bg_w5.json','w'))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([127,176,230])*(1-g)+np.array([234,245,255])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('nuvens','picos','pinos','neve'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w5_prev.png')
