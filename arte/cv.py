import numpy as np
from scipy import ndimage as ndi
from PIL import Image,ImageDraw
from rl import noise,fbm,ramp
WOODS={'a':[(0,(74,36,16)),(.4,(150,84,40)),(.7,(204,124,60)),(1,(244,178,98))],
 'b':[(0,(58,28,12)),(.4,(118,64,30)),(.7,(168,100,48)),(1,(214,146,78))],
 'c':[(0,(44,22,10)),(.4,(92,50,24)),(.7,(134,78,38)),(1,(176,112,60))]}
NIGHT=[None]
ROPE=[(0,(110,80,44)),(.5,(190,150,92)),(1,(242,214,150))]
def stretch(h,w,seed,sx,sy):
    r=np.random.default_rng(seed);a=r.random((h//sy+3,w//sx+3));return ndi.zoom(a,(sy,sx),order=3)[:h,:w]
class Cv:
    def __init__(s,w,h):
        s.w,s.h=w,h;s.col=np.zeros((h,w,3));s.H=np.zeros((h,w));s.A=np.zeros((h,w));s.E=np.zeros((h,w,3));s.rim=np.zeros((h,w))
        s.Y,s.X=np.mgrid[0:h,0:w];s.sd=1
    def mask(s,kind,*a,**k):
        K=2
        if kind=='rect':a=[v*K for v in a];k['r']=k.get('r',0)/K
        elif kind=='poly':a=([(x*K,y*K) for x,y in a[0]],)
        elif kind=='ell':a=[v*K for v in a]
        elif kind=='line':a=([(x*K,y*K) for x,y in a[0]],a[1]*K)
        return s.maskpx(kind,*a,**k)
    def maskpx(s,kind,*a,**k):
        im=Image.new('L',(s.w*3,s.h*3),0);d=ImageDraw.Draw(im)
        if kind=='rect':x,y,w,h=a;d.rounded_rectangle([x*3,y*3,(x+w)*3,(y+h)*3],radius=k.get('r',0)*3,fill=255)
        elif kind=='poly':d.polygon([(px*3,py*3) for px,py in a[0]],fill=255)
        elif kind=='ell':x,y,rx,ry=a;d.ellipse([(x-rx)*3,(y-ry)*3,(x+rx)*3,(y+ry)*3],fill=255)
        elif kind=='line':
            pts,wd=a;d.line([(px*3,py*3) for px,py in pts],fill=255,width=int(wd*3),joint='curve')
            for px,py in pts:d.ellipse([px*3-wd*1.5,py*3-wd*1.5,px*3+wd*1.5,py*3+wd*1.5],fill=255)
        return np.asarray(im.resize((s.w,s.h),Image.LANCZOS),dtype=float)/255
    def wood(s,tone='a',vert=False,seed=1,sc=1.0,var=0):
        sx,sy=(max(1,int(4*sc)),max(1,int(46*sc))) if vert else (max(1,int(46*sc)),max(1,int(4*sc)))
        a=stretch(s.h,s.w,seed,sx,sy);b=fbm(s.h,s.w,seed+9,28,3);c=fbm(s.h,s.w,seed+4,5,2)
        g=.55*a+.3*b+.15*c;ring=.5+.5*np.sin((g*16+b*4)*np.pi);v=np.clip(.62*g+.22*ring+.16*c+var,0,1)
        return ramp(v,WOODS[tone])
    def put(s,m,color,height=0.0,bevel=0,prof='round',emit=None,over=True,rim=0.0):
        m=np.clip(m,0,1);
        if bevel>0:
            d=ndi.distance_transform_edt(m>.5);t=np.clip(d/bevel,0,1)
            hp=np.sqrt(1-(1-t)**2) if prof=='round' else t
        else:hp=np.ones_like(m)
        hh=height*hp if np.isscalar(height) else height
        w=m[...,None]
        s.col=s.col*(1-w)+np.asarray(color)*w if np.ndim(color)==3 else s.col*(1-w)+np.asarray(color,float)*w
        s.H=s.H*(1-m)+hh*m if over else np.maximum(s.H,hh*m)
        s.A=np.maximum(s.A,m)
        if emit is not None:s.E=s.E+np.asarray(emit,float)[None,None,:]*m[...,None] if np.ndim(emit)==1 else s.E+emit*m[...,None]
        if rim:s.rim=np.maximum(s.rim,m*rim)
    def metal(s,u=None,tone=(96,104,120)):
        X=s.X;b=.5+.5*np.sin(X*.05)*.0
        base=ramp(np.clip(.45+.3*fbm(s.h,s.w,5,6,2),0,1),[(0,tuple(.45*np.array(tone))),(.6,tone),(1,tuple(np.minimum(255,1.6*np.array(tone))))])
        return base
    def finish(s,amb=.52,spec=.28,hs=1.0,L=(-.55,-.65,.55),ao_k=.85,ao_r=5,ol=2.4,olcol=(34,16,6),shadow=.4,shoff=(0,0),warm=.14,noshadow=False,glow=0):
        H=ndi.gaussian_filter(s.H,.7)
        gy,gx=np.gradient(H);n=np.dstack([-gx*hs,-gy*hs,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
        L=np.array(L,float);L/=np.linalg.norm(L);d=np.clip((n*L).sum(2),0,1)
        Hh=L+np.array([0,0,1.]);Hh/=np.linalg.norm(Hh);sp=np.clip((n*Hh).sum(2),0,1)**22*spec
        c=s.col*(amb+(1-amb)*d)[...,None]
        b=ndi.gaussian_filter(s.H,ao_r);occ=np.clip(1-ao_k*np.clip(b-s.H,0,None)/max(1e-6,s.H.max()),.38,1)
        c*=occ[...,None]
        c+=sp[...,None]*np.array([255,235,200])*.9
        c+=warm*np.clip(-gy*hs*6,0,1)[...,None]*np.array([255,190,110])*.5
        top=np.clip(-gy*hs*3,0,1)*s.rim;c+=top[...,None]*np.array([255,220,150])*.4
        if NIGHT[0] is not None:c=c*np.array(NIGHT[0])
        c+=s.E
        m=s.A>.5;a=np.clip(ndi.gaussian_filter(s.A,.6),0,1)
        if ol:
            dm=ndi.distance_transform_edt(~m);ring=(dm>0)&(dm<=ol);
            a=np.maximum(a,ring.astype(float)*np.clip(ol+.5-dm,0,1));c[ring&~m]=olcol
            edge=ndi.distance_transform_edt(m)<=1.6;c[edge&m]=c[edge&m]*.72+np.array(olcol)*.28
        A=a
        if glow:
            gl=ndi.gaussian_filter((s.E.sum(2)>20).astype(float),glow)*.9;gc=np.clip(s.E/ max(1,s.E.max())*255,0,255)
        out=np.dstack([np.clip(c,0,255),A*255])
        im=Image.fromarray(out.astype(np.uint8),'RGBA')
        if not noshadow:
            sh=ndi.shift(ndi.gaussian_filter(A,7),(8,2),order=1)*shadow;base=np.zeros((s.h,s.w,4));base[...,:3]=(14,8,4);base[...,3]=sh*255
            B=Image.fromarray(base.astype(np.uint8),'RGBA');B.alpha_composite(im);im=B
        return im
