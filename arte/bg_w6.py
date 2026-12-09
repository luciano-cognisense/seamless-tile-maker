import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,fb,smooth,paste,hazeit,enc,ramp
from items8 import *
import cv
def glowdots(img,n,seed,cols,ymax,r=(1,3)):
    rg=np.random.default_rng(seed);d=ImageDraw.Draw(img)
    for _ in range(n):
        x=rg.integers(0,W);y=int(rg.random()*ymax);c=cols[rg.integers(0,len(cols))];rr=rg.uniform(*r)
        d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=c+(220,))
def parede():
    Y,X=np.mgrid[0:H,0:W];n=fb(91,120,4,1.3);n2=fb(92,30,3)
    col=ramp(np.clip(.25+.55*n+.15*n2,0,1),[(0,(14,10,30)),(.5,(34,26,64)),(1,(66,54,110))])
    vig=np.clip(1-((Y-H*.55)/(H*.7))**2,0.3,1)[...,None];col=col*vig
    im=Image.fromarray(np.dstack([col,np.full((H,W),255.)]).astype(np.uint8),'RGBA')
    glowdots(im,160,3,[(190,120,255),(120,200,255),(255,160,230)],H*.8)
    g=im.filter(ImageFilter.GaussianBlur(6));
    out=Image.blend(im,g,.35);return np.asarray(out).astype(float)
def teto():
    rg=np.random.default_rng(5);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    for x in range(-20,W+40,64):
        w=int(26+rg.random()*30);h=int(120+rg.random()*320)
        d.polygon([(x-w,0),(x+w,0),(x+w*.3,h*.7),(x,h),(x-w*.3,h*.7)],fill=(int(24+rg.random()*14),int(18+rg.random()*10),int(48+rg.random()*20),255))
    d.rectangle([0,0,W,60],fill=(14,10,28,255))
    im=im.filter(ImageFilter.GaussianBlur(.8))
    for x in range(200,W,520):paste_top(im,x)
    return np.asarray(im).astype(float)
def paste_top(im,x):
    cr=estalactite();cr=cr.transpose(Image.FLIP_TOP_BOTTOM) if False else cr
    im.alpha_composite(cr,(x,40))
def colunas():
    rg=np.random.default_rng(8);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);base=int(.9*H)
    for x in range(-30,W+60,150):
        w=int(30+rg.random()*40);h=int(160+rg.random()*220)
        d.polygon([(x-w,base+60),(x-w*.35,base-h*.7),(x,base-h),(x+w*.35,base-h*.7),(x+w,base+60)],fill=(int(30+rg.random()*10),int(24+rg.random()*8),int(56+rg.random()*14),255))
    a=np.asarray(im).astype(float);a[...,:3]=a[...,:3]*.9+np.array([40,30,80])*.1
    im=Image.fromarray(a.astype(np.uint8),'RGBA')
    cv.NIGHT[0]=(.7,.66,.9)
    for x in(300,1100,1900,2600):paste(im,cristal_roxo(),x,base+30,1.5)
    for x in(700,2300):paste(im,cogumelo_luz(1),x,base+20,1.2)
    cv.NIGHT[0]=None
    return np.asarray(im).astype(float)
def minas():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.95*H)
    cv.NIGHT[0]=(.82,.76,.96)
    for x in(250,1000,1800,2600):paste(c,suporte_mina(),x,base-20,1.5)
    for x in(620,1500,2350):paste(c,vagoneta(),x,base-24,.8)
    for x in(900,2000):paste(c,entrada_mina(),x,base-24,.9)
    for x in(450,1300,2200,2900):paste(c,lanterna_teto(1),x,int(.3*H),1.2)
    for x in(750,1650):paste(c,ouro_pilha(),x,base-24,.8)
    d=ImageDraw.Draw(c);d.rectangle([0,base-22,W,base-14],fill=(90,86,110,255))
    for x in range(0,W,40):d.rectangle([x,base-14,x+26,base-6],fill=(80,48,20,255))
    cv.NIGHT[0]=None
    return np.asarray(c).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('parede',parede),('teto',teto),('colunas',colunas),('minas',minas)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w6':out},open('/home/claude/art/bg_w6.json','w'))
    prev=Image.new('RGBA',(W,H),(20,14,40,255))
    for n in('parede','teto','colunas','minas'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w6_prev.png')
