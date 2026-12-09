import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import bg
from bg import W,H,fb,smooth,paste,hazeit,enc,ramp
from items10 import *
HZ=(120,40,24)
def fumaca():
    Y,X=np.mgrid[0:H,0:W];d=fb(31,280,5,2.4);d2=fb(33,90,3,2.0)
    dens=smooth(d*.8+d2*.25+np.exp(-((Y-300)/220.0)**2)*.35,.55,.82)*(Y<760)
    gy=np.gradient(ndi.gaussian_filter(dens,6),axis=0)
    col=np.dstack([np.full((H,W),56.),np.full((H,W),30.),np.full((H,W),34.)])+np.clip(-gy*70,0,1)[...,None]*np.array([200,90,40])*.5+np.clip((Y-420)/400,0,1)[...,None]*np.array([90,30,10])
    return np.dstack([col,dens*.9*255])
def vulcoes():
    Y,X=np.mgrid[0:H,0:W];base=int(.78*H);xs=np.arange(W)
    p=sum(a*np.abs(np.sin(2*np.pi*k*xs/W+ph)) for a,k,ph in((190,3,.4),(80,5,1.3),(30,11,2.1)))
    top=base-p;mask=Y>top[None,:]
    nz=fb(81,50,3)
    col=ramp(np.clip(.2+.5*nz,0,1),[(0,(26,12,14)),(.5,(70,34,34)),(1,(120,60,48))])
    col=col*.8+np.array(HZ)*.2
    im=Image.fromarray(np.dstack([col,ndi.gaussian_filter(mask.astype(float),1.2)*255]).astype(np.uint8),'RGBA')
    d=ImageDraw.Draw(im);rg=np.random.default_rng(3)
    lv=Image.new('RGBA',(W,H),(0,0,0,0));ld=ImageDraw.Draw(lv)
    for x in range(100,W,230):
        t=int(top[x]);ld.line([x,t,x+int(rg.integers(-30,30)),t+int(rg.integers(80,200)),x+int(rg.integers(-50,50)),base],fill=(255,120,30,220),width=int(rg.integers(4,9)))
        ld.ellipse([x-12,t-6,x+12,t+8],fill=(255,200,60,240))
    gl=lv.filter(ImageFilter.GaussianBlur(7));im.alpha_composite(gl);im.alpha_composite(lv.filter(ImageFilter.GaussianBlur(1.2)))
    return np.asarray(im).astype(float)
def fortaleza():
    rg=np.random.default_rng(4);im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);base=int(.9*H)
    x=0
    while x<W:
        w=int(80+rg.random()*120)
        if W-(x+w)<100:w=W-x
        h=int(140+rg.random()*320);col=(int(36+rg.random()*10),int(24+rg.random()*8),int(28+rg.random()*8),255)
        d.rectangle([x,base-h,x+w,base+40],fill=col)
        for tx in range(x,x+w,24):d.rectangle([tx,base-h-16,tx+12,base-h],fill=col)
        for wy in range(base-h+30,base-20,40):
            for wx in range(x+14,x+w-14,28):
                if rg.random()<.4:d.rectangle([wx,wy,wx+8,wy+16],fill=(255,int(120+rg.random()*60),30,255))
        x+=w
    a=np.asarray(im).astype(float);a[...,:3]=np.where(a[...,:3].max(2,keepdims=True)>200,a[...,:3],a[...,:3]*.78+np.array(HZ)*.22)
    out=Image.fromarray(a.astype(np.uint8),'RGBA')
    cv.NIGHT[0]=(.7,.55,.55)
    for xx in(400,1500,2500):paste(out,chamine(1),xx,base+10,1.0)
    cv.NIGHT[0]=None
    return np.asarray(out).astype(float)
def frente():
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.97*H)
    for x in(300,1100,1900,2700):paste(c,portao(),x,base,.9)
    for x in(700,1500,2300):paste(c,forja(2),x,base,.8)
    for x in(520,1700,2900):paste(c,engrenagem(2),x,int(.45*H),1.4)
    for x in(900,2100):paste(c,cristal_azul(),x,base,1.0)
    for x in range(200,W,480):paste(c,correntes(),x,330,1.0)
    d=ImageDraw.Draw(c);d.rectangle([0,base-16,W,H],fill=(40,30,34,255))
    return np.asarray(c).astype(float)
def brasas():
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);rg=np.random.default_rng(9)
    for _ in range(220):
        x=rg.integers(0,W);y=int(rg.random()*H*.9);r=rg.uniform(1,3.2);d.ellipse([x-r,y-r,x+r,y+r],fill=(255,int(120+rg.random()*100),40,int(120+rg.random()*120)))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(.8))).astype(float)
if __name__=='__main__':
    out={};ims={}
    for name,fn in(('fumaca',fumaca),('vulcoes',vulcoes),('fortaleza',fortaleza),('frente',frente),('brasas',brasas)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w8':out},open('/home/claude/art/bg_w8.json','w'))
    g=np.linspace(0,1,H)[:,None,None];grad=(np.array([53,22,30])*(1-g)+np.array([168,64,27])*g)*np.ones((H,W,3));prev=Image.fromarray(grad.astype(np.uint8)).convert('RGBA')
    for n in('fumaca','vulcoes','fortaleza','frente','brasas'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_w8_prev.png')
