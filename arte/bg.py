import numpy as np,io,base64,json
from scipy import ndimage as ndi
from PIL import Image
from tex import pn,fbmw,ramp
import tex
W,H=3072,1280
def per(seed,sy,sx,h=H,w=W):
    r=np.random.default_rng(seed);a=r.random((max(2,h//sy),max(2,w//sx)))
    yy,xx=np.mgrid[0:h,0:w];return ndi.map_coordinates(a,[yy*a.shape[0]/h,xx*a.shape[1]/w],order=3,mode='grid-wrap')
def fb(seed,base,oct=4,ax=1.0):
    o=np.zeros((H,W));amp=1;t=0
    for i in range(oct):
        s=max(2,int(base/2**i));o+=amp*per(seed+i,max(2,int(s/ax)),max(2,int(s*ax)));t+=amp;amp*=.5
    return o/t
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def save(rgba,name):return Image.fromarray(np.clip(rgba,0,255).astype(np.uint8),'RGBA')
def clouds():
    Y,X=np.mgrid[0:H,0:W]
    d=fb(1,260,5,2.2);d2=fb(9,90,3,2.0)
    band=np.exp(-((Y-420)/260.0)**2)
    dens=smooth(d*.8+d2*.25+band*.35,.62,.86)*(Y<760)
    # luz de cima: gradiente vertical local
    gy=np.gradient(ndi.gaussian_filter(dens,6),axis=0)
    shade=np.clip(.5-gy*40,0,1)
    top=np.array([255,255,255.]);bot=np.array([176,204,232.])
    k=np.clip(.35+.9*(1-shade)*.0+ (1-np.clip(dens*1.0,0,1))*.0+ (Y-300)/500.0,0,1)
    col=top*(1-k[...,None]*.55)+bot*k[...,None]*.55
    col+=np.clip(-gy*60,0,1)[...,None]*np.array([255,236,200])*.12
    a=dens*.92
    return np.dstack([col,a*255])
def hazeit(im,hz,t):
    a=np.asarray(im).astype(float);rgb=a[...,:3]*(1-t)+np.array(hz)*t;a[...,:3]=rgb;return Image.fromarray(a.astype(np.uint8),'RGBA')
def ilhas():
    Y,X=np.mgrid[0:H,0:W];base=int(.55*H)
    # silhueta 1D periódica
    xs=np.arange(W);prof=np.zeros(W)
    for seed,amp,sc in((3,150,520),(4,70,200),(5,26,70)):
        r=np.random.default_rng(seed);a=r.random(W//sc+3);prof+=amp*ndi.zoom(a,sc,order=3,mode='grid-wrap')[:W] if False else amp*np.interp(xs/sc,np.arange(len(a)),a)
    # periodicidade: espelha mistura nas bordas
    w=np.minimum(xs,W-1-xs)/300.0;w=np.clip(w,0,1);prof=prof*w+prof[::-1]*(1-w)*0+prof*0
    prof=np.maximum(prof-prof.min(),0);prof=prof*(prof>0)
    # pequenas ilhas separadas: máscara de picos
    isl=np.clip(np.sin(xs/W*2*np.pi*3+.6)*.5+.5,0,1)**2.4*np.clip(.5+.5*np.sin(xs/W*2*np.pi*7),0,1)
    hh=(isl*260)+np.clip(prof*.0,0,0)
    top=base-hh
    mask=Y>top[None,:]
    nz=fb(11,60,3)
    rock=ramp(np.clip(.45+.5*nz-.3*(Y-top[None,:])/np.maximum(hh[None,:],1),0,1),[(0,(70,96,92)),(.5,(132,150,132)),(1,(190,206,176))])
    gras=ramp(np.clip(.5+.5*nz,0,1),[(0,(70,130,70)),(1,(150,206,100))])
    topband=(Y-top[None,:])<22
    col=np.where(topband[...,None],gras,rock)
    # luz lateral
    gx=np.gradient(ndi.gaussian_filter(top,3))
    col=col*(1+np.clip(-gx*.04,-.2,.25))[None,:,None]
    hz=np.array([196,222,238.]);col=col*.52+hz*.48
    a=ndi.gaussian_filter(mask.astype(float),1.2)
    return np.dstack([col,a*255]),top
def mar():
    Y,X=np.mgrid[0:H,0:W];base=int(.58*H)
    t=np.clip((Y-base)/(H-base),0,1)
    col=ramp(t**.7,[(0,(176,226,238)),(.25,(94,190,224)),(1,(26,118,182))])
    n=fb(21,70,4,3.5);n2=fb(22,24,3,5.0)
    streak=smooth(n2,.62,.78)*(.6+.8*t)
    col=col+streak[...,None]*np.array([230,248,255])*.55*(1-t[...,None]*.3)
    glint=smooth(fb(23,8,2,6.0),.74,.84)*np.exp(-((Y-base-60)/220.0)**2)
    col=col+glint[...,None]*255*.8
    # linha de horizonte clara e névoa
    hz=np.exp(-((Y-base)/16.0)**2)
    col=col*(1-hz[...,None]*.5)+np.array([236,248,255])*hz[...,None]*.5
    a=(Y>=base).astype(float);a=ndi.gaussian_filter(a,1.1)
    return np.dstack([col,a*255])
def paste(canvas,im,x,y,scale=1.0):
    if scale!=1:im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    for dx in(-W,0,W):canvas.alpha_composite(im,(0,0)) if False else None
    for ox in(-W,0,W):
        px=x+ox-im.width//2
        if px>W or px+im.width<0:continue
        # recorte
        sx0=max(0,-px);dx0=max(0,px);w=min(im.width-sx0,W-dx0)
        if w<=0:continue
        canvas.alpha_composite(im.crop((sx0,0,sx0+w,im.height)),(dx0,y-im.height))
def veleiros():
    from items3 import veleiro
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.62*H)
    for x,sc,hz in((560,.5,.36),(1500,.38,.46),(2380,.46,.4)):
        im=hazeit(veleiro(1),(190,218,236),hz);paste(c,im,x,base+int(sc*40),sc)
    return np.asarray(c).astype(float)
def pier():
    from items2 import cabana,poste_pier,barril
    from items3 import rede
    c=Image.new('RGBA',(W,H),(0,0,0,0));base=int(.8*H)
    # deck longo
    deck_y=base-60
    dk=np.zeros((120,W,4));
    tex_w=tex.planks(3,rows=2)
    for i in range(0,W,512):
        pass
    # estacas
    for x in range(100,W,200):
        im=hazeit(poste_pier(),(178,206,224),.30);paste(c,im,x,base+60,.95)
    # deck: faixa de tábuas
    deck=Image.new('RGBA',(W,44),(0,0,0,0));tw=Image.fromarray(tex_w).convert('RGBA').resize((256,44))
    for x in range(0,W,256):deck.alpha_composite(tw,(x,0))
    deck=hazeit(deck,(178,206,224),.28)
    # sombra sob o deck
    c.alpha_composite(deck,(0,base-44))
    # cabanas e props sobre o deck
    for x,s in((420,1.05),(1350,.9),(2250,1.0)):
        im=hazeit(cabana(),(178,206,224),.30);paste(c,im,x,base-44,s*.5)
    for x in(820,1800,2700):
        im=hazeit(barril(),(178,206,224),.30);paste(c,im,x,base-44,.62)
    return np.asarray(c).astype(float)
def enc(a):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA');b=io.BytesIO();im.save(b,'WEBP',quality=88,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),im
if __name__=='__main__':
    out={};ims={}
    isl,top=ilhas()
    from items2 import farol
    fx=int(W*.5+np.argmax(top[int(W*.5):int(W*.8)]*-1+ (np.arange(int(W*.5),int(W*.8))*0)))
    hh=int(.55*H)-top;fx=int(W*.5+np.argmax(hh[int(W*.5):int(W*.8)]))
    ci=Image.fromarray(np.clip(isl,0,255).astype(np.uint8),'RGBA');fl=hazeit(farol(1),(190,218,236),.40)
    paste(ci,fl,fx,int(top[fx])+int(.07*H),.62);isl=np.asarray(ci).astype(float)
    for name,arr in(('nuvens',clouds()),('ilhas',isl),('mar',mar())):
        d,im=enc(arr);out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    # farol sobre uma ilha
    from items2 import farol
    fl=hazeit(farol(1),(190,218,236),.42)
    ilhasim=ims['ilhas'].copy()
    fx=int(W*.62);ytop=int(top[fx]) if top[fx]<int(.55*H)-40 else int(.55*H)-120
    base=int(.55*H)-int(top[fx]*0)
    out['_farol_x']=fx
    for name,fn in(('veleiros',veleiros),('pier',pier)):
        d,im=enc(fn());out[name]=d;ims[name]=im;print(name,len(d)//1024,'KB')
    json.dump({'w1':{k:v for k,v in out.items() if not k.startswith('_')}},open('/home/claude/art/bg_w1.json','w'))
    # prévia
    prev=Image.new('RGBA',(W,H),(143,211,244,255))
    for n in('nuvens','ilhas','mar','veleiros','pier'):prev.alpha_composite(ims[n])
    prev.convert('RGB').resize((1536,640)).save('/home/claude/shots/bg_prev.png')
