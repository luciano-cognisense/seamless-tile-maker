from cv import *
from scipy.ndimage import gaussian_filter as gf
K=2
def new(fw,fh):return Cv(fw*K,fh*K)
def box(c,x,y,w,h,dx=14,dy=-12,seed=1,tone='a',t=None):
    x,y,w,h,dx,dy=[v*K for v in(x,y,w,h,dx,dy)];t=(t or 8)*K;s=seed
    side=c.maskpx('poly',[(x+w,y),(x+w+dx,y+dy),(x+w+dx,y+h+dy),(x+w,y+h)])
    c.put(side,c.wood('b',True,s+1)*.78,height=.55,bevel=3)
    top=c.maskpx('poly',[(x,y),(x+dx,y+dy),(x+w+dx,y+dy),(x+w,y)])
    c.put(top,c.wood('a',False,s+2),height=.7,bevel=3,rim=1)
    inner=c.maskpx('poly',[(x+t*.8+dx*.2,y+dy*.2-1),(x+dx*.9-t*.2,y+dy*.9+t*.25),(x+w+dx*.7-t*.9,y+dy*.9+t*.25),(x+w-t*.7+dx*.2,y-1)])
    c.put(inner,c.wood('c',False,s+3)*.9,height=.42,bevel=2)
    fr=c.maskpx('rect',x,y,w,h)
    c.put(fr,c.wood(tone,True,s+4),height=.46,bevel=2)
    n=4;pw=(w-2*t)/n
    for i in range(1,n):
        g=c.maskpx('rect',x+t+i*pw-1.2*K,y+t,2.4*K,h-2*t);c.put(g,(26,12,5),height=.04)
    for (a,b) in[((x+t,y+t),(x+w-t,y+h-t)),((x+w-t,y+t),(x+t,y+h-t))]:
        ln=c.maskpx('line',[a,b],t*.78);c.put(ln,c.wood('a',False,s+7,var=.05),height=.72,bevel=t*.32)
    for r in[(x,y,w,t),(x,y+h-t,w,t),(x,y,t,h),(x+w-t,y,t,h)]:
        m=c.maskpx('rect',*r);vert=r[2]<r[3]
        c.put(m,c.wood('a',vert,s+11+int(r[0]+r[1]),var=.04),height=.95,bevel=t*.4)
    for (bx,by) in[(x+t/2,y+t/2),(x+w-t/2,y+t/2),(x+t/2,y+h-t/2),(x+w-t/2,y+h-t/2)]:
        m=c.maskpx('ell',bx,by,t*.2,t*.2);c.put(m,(80,84,94),height=1.2,bevel=t*.2)
def caixa(seed=3,S=84):
    c=new(100,100);box(c,3,14,80,78,14,-12,seed,t=11);return c.finish()
def barrel(c,cx,top,bot,half,seed=5,tone='a',n=6):
    cx,top,bot,half=[v*K for v in(cx,top,bot,half)]
    Y,X=c.Y,c.X;t=(Y-top)/(bot-top);hw=half*(1-.14*(2*t-1)**2)
    body=gf(((np.abs(X-cx)<hw)&(Y>top)&(Y<bot)).astype(float),.6)
    u=np.clip((X-cx)/np.maximum(hw,1),-1,1)
    tabf=((u+1)*n/2)%1;gap=(tabf<.05)|(tabf>.95)
    H=np.sqrt(np.clip(1-u**2,0,1))*.95
    col=c.wood(tone,True,seed,sc=1.2)*(1+.08*np.sin(np.floor((u+1)*n/2)*5.3+seed))[...,None]
    col=np.where(gap[...,None],col*.35,col)
    col=col*np.clip(.62+.5*(-u*.55+.45),0,1.25)[...,None]
    H=np.where(gap,H-.22,H)
    c.put(body,col,height=H,bevel=0)
    ell=c.mask('ell',cx/K,top/K+2,half*.93/K,10)
    c.put(ell,c.wood('b',False,seed+3)*1.05,height=.9,bevel=3,rim=1)
    in_=c.mask('ell',cx/K,top/K+2,half*.62/K,6.0);c.put(in_,c.wood('a',False,seed+4)*1.02,height=1.0,bevel=2,rim=1)
    for f in[.16,.5,.84]:
        yc=top+(bot-top)*f;bh=6*K
        sw=(Y-(yc+(u**2)*5*K))
        band=gf(((np.abs(sw)<bh)&(np.abs(X-cx)<hw+1)).astype(float),.6)
        bp=np.clip(1-np.abs(sw)/bh,0,1)
        mc=ramp(np.clip(.28+.55*np.sqrt(np.clip(1-(u+.4)**2,0,1))+.2*bp,0,1),[(0,(38,42,54)),(.55,(112,120,138)),(1,(214,222,236))])
        c.put(band,mc,height=(H+.3+.25*bp),bevel=0,rim=1)
def barril(seed=5):
    c=new(64,86);barrel(c,32,14,78,27,seed);return c.finish()
def pilha():
    c=new(140,130);box(c,3,74,54,46,10,-9,11,t=7);box(c,66,74,56,46,10,-9,12,t=7);box(c,32,24,56,50,12,-10,13,t=7)
    pano=c.mask('poly',[(x,y) for x,y in[(58,24),(92,18),(112,28),(108,42),(100,38),(94,50),(86,42),(80,52),(68,46),(58,52)]])
    nz=fbm(c.h,c.w,3,10,3);col=ramp(np.clip(.4+.25*np.sin(c.X*.05+nz*5)+.35*nz,0,1),[(0,(26,52,128)),(.5,(58,98,200)),(1,(132,170,246))])
    c.put(pano,col,height=1.1+nz*.3,bevel=2);return c.finish()
def rolo_corda():
    c=new(70,54)
    for i in range(4):
        y=36-i*8;m=c.mask('ell',35,y,26-i*1.3,10);twist=.5+.5*np.sin(c.X*.5+i)
        c.put(m,ramp(np.clip(.35+.4*twist+.25*np.clip(1-(c.Y-(y*K-10*K))/(20*K),0,1),0,1),ROPE),height=1.0+i*.1,bevel=5,rim=1)
    c.put(c.mask('ell',35,10,18,7),ramp(np.clip(.5+.4*fbm(c.h,c.w,3,4,2),0,1),ROPE),height=1.6,bevel=4,rim=1)
    c.put(c.mask('ell',35,10,8,3),(60,40,20),height=.8);return c.finish()
def ancora():
    c=new(80,98)
    def met():return ramp(np.clip(.3+.45*fbm(c.h,c.w,2,4,2)+.25*np.clip(1-np.abs(c.X-c.w*.42)/(c.w*.3),0,1),0,1),[(0,(26,30,42)),(.5,(88,96,112)),(1,(200,210,226))])
    parts=[c.mask('line',[(40,24),(40,82)],9),c.mask('line',[(22,38),(58,38)],8),c.mask('line',[(10,62),(18,78),(40,86),(62,78),(70,62)],9),np.clip(c.mask('ell',40,14,10,10)-c.mask('ell',40,14,5.2,5.2),0,1)]
    for m in parts:c.put(np.clip(m,0,1),met(),height=1.0,bevel=4,rim=1)
    for dx,sg in[(8,-1),(72,1)]:
        c.put(c.mask('poly',[(dx-sg*5,52),(dx+sg*13,64),(dx+sg*1,72)]),met()*.9,height=1.1,bevel=2)
    return c.finish()
def lampiao_img(fl=0.0):
    c=new(50,76)
    c.put(c.mask('line',[(25,0),(25,12)],2.4),(60,44,32),height=.8,bevel=1)
    c.put(c.mask('poly',[(16,14),(34,14),(30,8),(20,8)]),c.metal(tone=(70,54,40)),height=1.0,bevel=2,rim=1)
    glow=ramp(np.clip(.55+.3*np.cos((c.X-25*K)/(10*K))*.5+.2*fl,0,1),[(0,(255,140,30)),(.6,(255,206,90)),(1,(255,250,200))])
    c.put(c.mask('rect',16,15,18,34,r=4),glow,height=.8,bevel=4,emit=np.array([90,50,8])*(1+.25*fl))
    for m in[c.mask('rect',24,15,2,34),c.mask('rect',16,28,18,2)]:c.put(m,(52,38,28),height=1.1,bevel=1)
    c.put(c.mask('ell',25,33,4+fl,7),(255,246,190),height=.9,emit=(120,90,20))
    c.put(c.mask('rect',14,48,22,6,r=2),c.metal(tone=(70,54,40)),height=1.0,bevel=2,rim=1)
    im=c.finish(noshadow=True)
    g=np.zeros((c.h,c.w));g[int(32*K),int(25*K)]=1;g=gf(g,9*K);g=g/g.max()*(.55+.12*fl)
    halo=np.zeros((c.h,c.w,4));halo[...,:3]=(255,190,90);halo[...,3]=g*255*(1-np.clip(c.A,0,1))
    H=Image.fromarray(halo.astype(np.uint8),'RGBA');H.alpha_composite(im);return H
