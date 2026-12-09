import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,per,fb,smooth,paste,hazeit,enc,ramp,clouds
from items5 import *
HZ=(196,226,226)
def montanhas():
    Y,X=np.mgrid[0:H,0:W];base=int(.62*H);xs=np.arange(W)
    p=sum(a*np.sin(2*np.pi*k*xs/W+ph) for a,k,ph in((120,3,.4),(60,7,1.3),(26,16,2.1),(12,31,.7)))
    top=base-230-p
    mask=Y>top[None,:]
    nz=fb(61,60,3)
    col=ramp(np.clip(.4+.5*nz+.4*(1-(Y-top[None,:])/300).clip(0,1)*.5,0,1),[(0,(76,132,124)),(.6,(124,176,160)),(1,(176,214,190))])
    col=col*.6+np.array(HZ)*.4
    img=np.dstack([col,ndi.gaussian_filter(mask.astype(float),1.2)*255])
    im=Image.fromarray(img.astype(np.uint8),'RGBA');d=ImageDraw.Draw(im)
    wf=Image.new('RGBA',(W,H),(0,0,0,0));wd=ImageDraw.Draw(wf)
    for fx in(420,1300,2250,2800):
        t=int(top[fx])+14
        wd.polygon([(fx-7,t),(fx+7,t),(fx+16,base+4),(fx-16,base+4)],fill=(240,252,255,170))
        for k in range(4):wd.line([fx-4+k*3,t,fx-9+k*6,base+4],fill=(255,255,255,200),width=2)
        wd.ellipse([fx-34,base-8,fx+34,base+14],fill=(255,255,255,150))
    wf=wf.filter(ImageFilter.GaussianBlur(2.2));im.alpha_composite(wf)
    im=im.filter(ImageFilter.GaussianBlur(.8));return np.asarray(im).astype(float)
def tree(d,x,y,s,rg,tones):
    d.rectangle([x-4*s,y-30*s,x+4*s,y],fill=(70,48,28,255))
    for i in range(7):
        ox=(rg.random()-.5)*46*s;oy=-30*s-rg.random()*46*s;r=(16+rg.random()*12)*s;t=tones[rg.integers(0,len(tones))]
        d.ellipse([x+ox-r,y+oy-r,x+ox+r,y+oy+r],fill=t+(255,))
def floresta():
    rg=np.random.default_rng(9);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);base=int(.68*H)
    tones=[(50,120,84),(66,142,92),(86,164,104),(40,100,76)]
    for x in range(-40,W+80,46):
        for ox in(0,):
            s=.9+rg.random()*.9;y=base+int(rg.integers(-30,10))
            tree(d,x,y,s,rg,tones)
    a=np.asarray(im).astype(float);a[...,:3]=a[...,:3]*.72+np.array(HZ)*.28
    im=Image.fromarray(a.astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(1.0))
    # ajuste periodicidade: copia faixa esquerda sobre a direita
    out=np.asarray(im).astype(float);return out
def lago():
    Y,X=np.mgrid[0:H,0:W];base=int(.72*H);t=np.clip((Y-base)/(H-base),0,1)
    col=ramp(t**.7,[(0,(150,226,226)),(.3,(70,200,214)),(1,(24,130,170))])
    n2=fb(71,24,3,5.0);streak=smooth(n2,.62,.78)*(.5+.8*t)
    col=col+streak[...,None]*np.array([230,252,255])*.5
    col=col+smooth(fb(72,8,2,6.0),.76,.86)[...,None]*255*.5*np.exp(-((Y-base-80)/250.0)**2)[...,None]
    hz=np.exp(-((Y-base)/14.0)**2);col=col*(1-hz[...,None]*.4)+np.array([240,252,250])*hz[...,None]*.4
    return np.dstack([col,ndi.gaussian_filter((Y>=base).astype(float),1.1)*255])
def margem():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.9*H);hz=(190,222,222)
    for x in range(80,W,200):paste(c,hazeit(poste_pier(),hz,.15),x,base+80,.9)
    tw=Image.fromarray(np.asarray(Image.open('/home/claude/shots/tex_w3.png').convert('RGB'))[:512,:512]).convert('RGBA').resize((256,48));deck=Image.new('RGBA',(W,48),(0,0,0,0))
    for x in range(0,W,256):deck.alpha_composite(tw,(x,0))
    c.alpha_composite(hazeit(deck,hz,.08),(0,base-48))
    for x,s in((380,.6),(1500,.58),(2500,.6)):paste(c,hazeit(cabana(),hz,.18),x,base-48,s)
    paste(c,hazeit(moinho(3),hz,.15),1000,base-48,.9);paste(c,hazeit(moinho(1),hz,.15),2050,base-48,.8)
    for x in(760,1800,2850):paste(c,hazeit(barril(),hz,.12),x,base-48,.7)
    for x in(250,1250,2300):paste(c,junco(1),x,base-48,.8)
    rg=np.random.default_rng(3);d=ImageDraw.Draw(c)
    for x in(640,1700,2700):tree(d,x,base-48,1.6,rg,[(56,130,70),(80,158,86),(104,180,100)])
    return np.asarray(c).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('nuvens',clouds),('montanhas',montanhas),('floresta',floresta),('lago',lago),('margem',margem)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w3':out},open('/home/claude/art/bg_w3.json','w'))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([127,208,232])*(1-g)+np.array([220,245,240])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('nuvens','montanhas','floresta','lago','margem'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w3_prev.png')
