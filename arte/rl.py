import numpy as np
from scipy import ndimage as ndi
from PIL import Image
rng=np.random.default_rng(7)
def noise(h,w,s,seed=0):
    r=np.random.default_rng(seed);a=r.random((h//s+3,w//s+3));return ndi.zoom(a,s,order=3)[:h,:w]
def fbm(h,w,seed=0,base=16,oct=4):
    o=np.zeros((h,w));amp=1;tot=0
    for i in range(oct):
        s=max(1,base>>i);o+=amp*noise(h,w,s,seed+i);tot+=amp;amp*=.5
    return o/tot
def wood(h,w,seed=0,vertical=False,scale=1.0):
    # veio: ruído esticado ao longo da fibra + anéis
    if vertical:
        a=ndi.zoom(np.random.default_rng(seed).random((h//int(40*scale)+3,w//int(3*scale)+3)),(int(40*scale),int(3*scale)),order=3)[:h,:w]
    else:
        a=ndi.zoom(np.random.default_rng(seed).random((h//int(3*scale)+3,w//int(40*scale)+3)),(int(3*scale),int(40*scale)),order=3)[:h,:w]
    b=fbm(h,w,seed+9,24,3)
    g=.6*a+.4*b
    ring=.5+.5*np.sin((g*14+b*3)*np.pi)
    return np.clip(.55*g+.25*ring+.2*fbm(h,w,seed+3,4,2),0,1)
def ramp(v,stops):
    xs=[s[0] for s in stops];out=np.zeros(v.shape+(3,))
    for c in range(3):out[...,c]=np.interp(v,xs,[s[1][c] for s in stops])
    return out
WOOD=[(0,(70,34,14)),(.35,(142,78,36)),(.6,(196,118,56)),(1,(238,170,92))]
def light(color,height,L=(-.5,-.6,.62),amb=.55,spec=.35,shin=18,mask=None,hs=3.0):
    gy,gx=np.gradient(ndi.gaussian_filter(height,.8))
    n=np.dstack([-gx*hs,-gy*hs,np.ones_like(height)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    L=np.array(L)/np.linalg.norm(L);d=np.clip((n*L).sum(2),0,1)
    H=L+np.array([0,0,1]);H/=np.linalg.norm(H);s=np.clip((n*H).sum(2),0,1)**shin*spec
    return np.clip(color*(amb+(1-amb)*d)[...,None]+s[...,None]*255*.9,0,255)
def ao(height,r=6,k=1.2):
    b=ndi.gaussian_filter(height,r);return np.clip(1-k*np.clip(b-height,0,None)/max(1e-6,height.max()),.35,1)
def outline(mask,rgb,w=3,col=(36,18,6)):
    m=mask>.5;ed=ndi.binary_dilation(m,iterations=w)&~ndi.binary_erosion(m,iterations=0)
    rgb[ed&~m]=col;return rgb
def finish(rgb,alpha,pad=0):
    a=ndi.gaussian_filter(alpha.astype(float),.7);a=np.clip(a,0,1)
    return Image.fromarray(np.dstack([np.clip(rgb,0,255),a*255]).astype(np.uint8),'RGBA')
def shadow(alpha,off=(0,6),blur=8,op=.38):
    s=ndi.shift(ndi.gaussian_filter(alpha.astype(float),blur),off,order=1)*op;return s
def compose(img,shadow_a):
    h,w=shadow_a.shape;base=np.zeros((h,w,4));base[...,3]=shadow_a*255;base[...,:3]=(20,10,4)
    B=Image.fromarray(base.astype(np.uint8),'RGBA');B.alpha_composite(img);return B
