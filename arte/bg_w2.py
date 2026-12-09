import numpy as np,io,base64,json,math
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,per,fb,smooth,paste,hazeit,enc,ramp
from items4 import *
import items4
HZ=(46,60,118)
MX,MY=2200,250
def sky():
    Y,X=np.mgrid[0:H,0:W];rg=np.random.default_rng(4)
    out=np.zeros((H,W,4))
    # nuvens escuras iluminadas pela lua
    d=fb(31,300,5,2.4);d2=fb(33,100,3,2.0);band=np.exp(-((Y-380)/230.0)**2)
    dens=smooth(d*.8+d2*.25+band*.3,.60,.84)*(Y<780)
    dm=np.hypot(((X-MX+W//2)%W)-W//2,(Y-MY)*1.0)
    lit=np.exp(-(dm/520.0)**2)
    gy=np.gradient(ndi.gaussian_filter(dens,6),axis=0)
    base=np.array([30,38,84.]);hi=np.array([150,168,226.])
    col=base[None,None,:]*(1-lit[...,None]*.0)+hi*(lit[...,None]*.55)+np.clip(-gy*60,0,1)[...,None]*np.array([120,140,210])*.25
    out[...,:3]=col;out[...,3]=dens*.8*255
    img=Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
    # estrelas
    d=ImageDraw.Draw(img)
    for _ in range(620):
        x=rg.integers(0,W);y=int(abs(rg.normal(0,330)))%720;b=int(120+rg.random()*135);r=rg.random()
        if np.hypot(x-MX,y-MY)<170:continue
        s=1 if r<.8 else 2
        d.ellipse([x-s,y-s,x+s,y+s],fill=(b,b,min(255,b+30),int(b*.9+20)))
    for _ in range(24):
        x=rg.integers(0,W);y=int(abs(rg.normal(0,250)))%560
        if np.hypot(x-MX,y-MY)<190:continue
        for dx,dy in((1,0),(0,1)):d.line([x-7*dx,y-7*dy,x+7*dx,y+7*dy],fill=(235,240,255,170),width=1)
        d.ellipse([x-2,y-2,x+2,y+2],fill=(255,255,255,255))
    # lua
    glow=Image.new('RGBA',(W,H),(0,0,0,0));gd=ImageDraw.Draw(glow);gd.ellipse([MX-210,MY-210,MX+210,MY+210],fill=(150,175,255,120))
    glow=glow.filter(ImageFilter.GaussianBlur(70));img.alpha_composite(glow)
    Y2,X2=np.mgrid[0:H,0:W];r=np.hypot(X2-MX,Y2-MY);R=92
    mm=ndi.gaussian_filter((r<R).astype(float),1.2)
    cr=fb(41,40,3,1.0)
    mc=np.dstack([np.full((H,W),246.)-cr*34,np.full((H,W),246.)-cr*30,np.full((H,W),228.)-cr*14,mm*255])
    # crateras
    for cx,cy,rr in((-30,-20,16),(24,-30,11),(30,16,20),(-14,34,12),(-44,18,8)):
        e=np.hypot(X2-(MX+cx),Y2-(MY+cy));k=np.exp(-(e/rr)**2*1.6)*.55
        mc[...,:3]-=k[...,None]*np.array([46,46,34])
    img.alpha_composite(Image.fromarray(np.clip(mc,0,255).astype(np.uint8),'RGBA'))
    return np.asarray(img).astype(float)
def skyline():
    rg=np.random.default_rng(8);base=int(.56*H)
    img=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(img)
    x=0;segs=[]
    while x<W:
        w=int(rg.integers(70,190));
        if W-(x+w)<120:w=W-x
        segs.append((x,w,int(rg.integers(120,330))));x+=w
    for x,w,h in segs:
        col=(int(26+rg.integers(0,10)),int(34+rg.integers(0,10)),int(72+rg.integers(0,16)),255)
        top=base-h
        d.rectangle([x,top,x+w,base+40],fill=col)
        kind=rg.integers(0,3)
        if kind==0:d.polygon([(x-4,top),(x+w/2,top-int(w*.55)),(x+w+4,top)],fill=(int(col[0]*.8),int(col[1]*.8),int(col[2]*.9),255))
        elif kind==1:d.rectangle([x+w*.35,top-34,x+w*.62,top],fill=col)
        # janelas
        for wy in range(top+22,base-12,34):
            for wx in range(int(x+14),int(x+w-22),30):
                if rg.random()<.42:
                    c=(255,int(190+rg.integers(0,50)),int(90+rg.integers(0,40)),255);d.rectangle([wx,wy,wx+12,wy+16],fill=c)
    img=img.filter(ImageFilter.GaussianBlur(.8))
    a=np.asarray(img).astype(float)
    # névoa para o céu
    Y,X=np.mgrid[0:H,0:W];k=np.clip((Y-(base-340))/340,0,1)[...,None]*.0+.28
    lit=(a[...,0]>200)[...,None]
    a[...,:3]=np.where(lit,a[...,:3],a[...,:3]*(1-k)+np.array(HZ)*k)
    img=Image.fromarray(a.astype(np.uint8),'RGBA')
    # farol com facho
    night(True);fl=hazeit(farol(1),(60,76,140),.35);night(False)
    fx=int(W*.5);paste(img,fl,fx,base+10,.78)
    beam=Image.new('RGBA',(W,H),(0,0,0,0));bd=ImageDraw.Draw(beam)
    ly=base+10-int(fl.height*.78*.84)
    bd.polygon([(fx,ly),(fx+620,ly-70),(fx+620,ly+36)],fill=(255,226,140,70));bd.polygon([(fx,ly),(fx-620,ly-60),(fx-620,ly+30)],fill=(255,226,140,46))
    beam=beam.filter(ImageFilter.GaussianBlur(14));img.alpha_composite(beam)
    return np.asarray(img).astype(float)
def mar():
    Y,X=np.mgrid[0:H,0:W];base=int(.6*H);t=np.clip((Y-base)/(H-base),0,1)
    col=ramp(t**.6,[(0,(58,74,138)),(.2,(30,44,104)),(1,(8,14,44))])
    n2=fb(52,24,3,5.0);streak=smooth(n2,.6,.78)*(.4+.9*t)
    col=col+streak[...,None]*np.array([60,84,150])*.5
    # reflexo da lua
    dx=np.abs(((X-MX+W//2)%W)-W//2);wid=26+170*t
    refl=np.exp(-(dx/wid)**2)*smooth(fb(53,10,2,7.0),.5,.78)*(.25+.75*np.clip(t*3,0,1))
    col=col+refl[...,None]*np.array([210,224,255])*.95
    # reflexos quentes (lampiões do cais)
    for sx in(300,900,1500,2650,2950):
        d2=np.abs(((X-sx+W//2)%W)-W//2);w2=14+60*t
        wr=np.exp(-(d2/w2)**2)*smooth(fb(54+sx,8,2,7.0),.55,.8)*np.clip(t*2.5,0,1)*.7
        col=col+wr[...,None]*np.array([255,170,70])*.8
    hz=np.exp(-((Y-base)/14.0)**2);col=col*(1-hz[...,None]*.4)+np.array([120,140,210])*hz[...,None]*.4
    a=ndi.gaussian_filter((Y>=base).astype(float),1.1)
    return np.dstack([col,a*255])
def navios():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.64*H)
    night(True)
    for x,sc,hz,fl in((420,.62,.5,0),(1180,.46,.62,2),(1900,.58,.5,1),(2600,.5,.58,3)):
        im=hazeit(galeao(fl),(40,54,108),hz);paste(c,im,x,base+int(sc*20),sc)
    night(False)
    return np.asarray(c).astype(float)
def cais():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.86*H);hzc=(30,40,86)
    night(True)
    for x in range(80,W,180):
        paste(c,hazeit(poste_pier(),hzc,.22),x,base+80,.9)
    # deck
    tw=Image.fromarray(tex_planks()).convert('RGBA').resize((256,48));deck=Image.new('RGBA',(W,48),(0,0,0,0))
    for x in range(0,W,256):deck.alpha_composite(tw,(x,0))
    deck=hazeit(deck,hzc,.12);c.alpha_composite(deck,(0,base-48))
    for x,s in((360,.62),(1560,.55),(2540,.6)):paste(c,hazeit(armazem(),hzc,.2),x,base-48,s)
    for x in(900,1950,2900):paste(c,hazeit(barril(),hzc,.15),x,base-48,.7)
    for x in(640,1290,2230):paste(c,hazeit(cabeco(),hzc,.15),x,base-48,.7)
    for x in(150,1100,2000,2750):paste(c,poste_luz(1),x,base-48,.85)
    night(False)
    return np.asarray(c).astype(float)
def tex_planks():
    import tex;return np.asarray(Image.open('/home/claude/shots/tex_w2.png').convert('RGB'))[:512,:512]
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('nuvens',sky),('cidade',skyline),('mar',mar),('navios',navios),('cais',cais)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w2':out},open('/home/claude/art/bg_w2.json','w'))
    prev=Image.new('RGBA',(W,H),(23,32,63,255))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([23,32,63])*(1-g)+np.array([60,75,138])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('nuvens','cidade','mar','navios','cais'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w2_prev.png')
