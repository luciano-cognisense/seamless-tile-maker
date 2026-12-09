import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,fb,smooth,paste,hazeit,enc,ramp,clouds
from items6 import *
HZ=(214,236,214)
def conifer(d,x,y,s,tones,rg):
    d.rectangle([x-3*s,y-14*s,x+3*s,y],fill=(70,52,34,255))
    for i in range(5):
        w=(46-i*7)*s;yy=y-14*s-i*20*s;t=tones[rg.integers(0,len(tones))]
        d.polygon([(x-w,yy),(x+w,yy),(x,yy-30*s)],fill=t+(255,))
def wrapdraw(fn,im):
    pass
def forest(seed,base,step,s0,s1,tones,haze,tint=.3):
    rg=np.random.default_rng(seed);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    for x in range(-60,W+120,step):
        conifer(d,x+int(rg.integers(-12,12)),base+int(rg.integers(-14,14)),s0+rg.random()*(s1-s0),tones,rg)
    a=np.asarray(im).astype(float);a[...,:3]=a[...,:3]*(1-tint)+np.array(haze)*tint
    return Image.fromarray(a.astype(np.uint8),'RGBA')
def serra():
    Y,X=np.mgrid[0:H,0:W];base=int(.62*H);xs=np.arange(W)
    p=sum(a*np.sin(2*np.pi*k*xs/W+ph) for a,k,ph in((70,3,.4),(34,8,1.3),(14,19,2.1)))
    top=base-140-p;mask=Y>top[None,:]
    col=np.dstack([np.full((H,W),118.),np.full((H,W),172.),np.full((H,W),150.)])*(1-.4)+np.array(HZ)*.4
    im=Image.fromarray(np.dstack([col,ndi.gaussian_filter(mask.astype(float),1.2)*255]).astype(np.uint8),'RGBA')
    f=forest(2,base-60,22,.5,.8,[(78,140,110),(92,156,120)],HZ,.45);f2=Image.new('RGBA',(W,H));
    im.alpha_composite(f);return np.asarray(im).astype(float)
def pinheiros():
    im=forest(5,int(.74*H),34,.9,1.4,[(46,110,70),(60,130,78),(38,96,64)],HZ,.18)
    g=np.zeros((H,W,4));Y,X=np.mgrid[0:H,0:W];b=int(.74*H)
    g[...,:3]=HZ;g[...,3]=np.exp(-((Y-b+30)/60.0)**2)*110
    im.alpha_composite(Image.fromarray(g.astype(np.uint8),'RGBA'))
    # chao base
    a=np.asarray(im).astype(float);return a
def copas():
    rg=np.random.default_rng(12);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    tones=[(36,98,50),(52,124,60),(72,150,72),(30,82,46),(96,170,84)]
    for x in range(-80,W+160,52):
        for k in range(3):
            r=40+rg.random()*46;y=-10+rg.random()*140
            t=tones[rg.integers(0,len(tones))];d.ellipse([x+rg.random()*40-r,y-r,x+rg.random()*40+r,y+r],fill=t+(255,))
    im=im.filter(ImageFilter.GaussianBlur(1.2))
    # luz
    sh=Image.new('RGBA',(W,H),(0,0,0,0));sd=ImageDraw.Draw(sh)
    for x in range(100,W,260):sd.polygon([(x,0),(x+60,0),(x+260,H*.85),(x+120,H*.85)],fill=(255,244,170,38))
    sh=sh.filter(ImageFilter.GaussianBlur(18));im.alpha_composite(sh)
    return np.asarray(im).astype(float)
def troncos():
    rg=np.random.default_rng(3);c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.95*H);hz=(206,230,206)
    d=ImageDraw.Draw(c)
    import tex
    n1=tex.pn(512,512,128,4,1);n2=tex.pn(512,512,32,8,2);n3=tex.pn(512,512,8,3,3);v=np.clip(.5*n1+.3*n2+.3*n3-.1,0,1)
    A=np.clip(tex.ramp(v,[(0,(40,28,20)),(.5,(96,70,48)),(1,(150,116,80))]),0,255).astype(np.uint8)
    for x in(180,820,1560,2300,2860):
        w=int(60+rg.random()*30);tx=Image.fromarray(A).convert('RGBA').resize((w*2,512))
        tr=Image.new('RGBA',(w*2,base),(0,0,0,0));
        for y in range(0,base,512):tr.alpha_composite(tx,(0,y))
        a=np.asarray(tr).astype(float);u=np.linspace(-1,1,w*2)[None,:,None];a[...,:3]*=np.clip(.55+.5*(-u*.6+.5),0,1.2);tr=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
        c.alpha_composite(hazeit(tr,hz,.12),(x-w,0))
        for dx in(-1,1):
            c.alpha_composite(Image.new('RGBA',(1,1)),(0,0))
    for x,k in((500,'casa_arvore'),(1900,'casa_arvore')):
        im=hazeit(ITEMS6[k](),hz,.2);paste(c,im,x,base-90,.9)
    for x in(1200,2650):paste(c,hazeit(cabana_log(),hz,.15),x,base-20,.8)
    for x in(330,1050,2100):paste(c,pilha_toras(),x,base-12,.8)
    for x in(700,1750,2500):paste(c,hazeit(cerca(),hz,.1),x,base-8,.8)
    return np.asarray(c).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('nuvens',clouds),('serra',serra),('pinheiros',pinheiros),('copas',copas),('troncos',troncos)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w4':out},open('/home/claude/art/bg_w4.json','w'))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([143,214,242])*(1-g)+np.array([233,248,207])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('nuvens','serra','pinheiros','troncos','copas'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w4_prev.png')
