import numpy as np,io,base64,json
from scipy import ndimage as ndi
from PIL import Image
N=512
def pn(h,w,sy,sx,seed):
    r=np.random.default_rng(seed);a=r.random((max(2,h//sy),max(2,w//sx)))
    yy,xx=np.mgrid[0:h,0:w];return ndi.map_coordinates(a,[yy*a.shape[0]/h,xx*a.shape[1]/w],order=3,mode='grid-wrap')
def fbmw(seed,base=64,oct=4,ax=1.0):
    o=np.zeros((N,N));amp=1;t=0
    for i in range(oct):
        s=max(2,int(base/2**i));o+=amp*pn(N,N,int(s/ax) or 1,int(s*ax) or 1,seed+i);t+=amp;amp*=.5
    return o/t
def ramp(v,stops):
    out=np.zeros(v.shape+(3,))
    for c in range(3):out[...,c]=np.interp(v,[s[0] for s in stops],[s[1][c] for s in stops])
    return out
def wdist(mask):
    # distância ao fundo (False) com wrap
    big=np.tile(mask,(3,3));d=ndi.distance_transform_edt(big);return d[N:2*N,N:2*N]
def light(col,H,hs=2.2,amb=.56,spec=.2,L=(-.5,-.65,.57)):
    gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2;gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2
    n=np.dstack([-gx*hs,-gy*hs,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    L=np.array(L,float);L/=np.linalg.norm(L);d=np.clip((n*L).sum(2),0,1)
    Hh=L+np.array([0,0,1.]);Hh/=np.linalg.norm(Hh);sp=np.clip((n*Hh).sum(2),0,1)**20*spec
    c=col*(amb+(1-amb)*d)[...,None]+sp[...,None]*np.array([255,235,200])*.8
    b=ndi.gaussian_filter(H,6,mode='wrap');occ=np.clip(1-.9*np.clip(b-H,0,None)/H.max(),.4,1)
    return c*occ[...,None]
def planks(seed=3,rows=4,tone=((92,50,22),(176,108,52),(222,152,80),(252,204,124))):
    Y,X=np.mgrid[0:N,0:N];rh=N//rows;row=Y//rh;ly=Y%rh
    r=np.random.default_rng(seed);col=np.zeros((N,N,3));H=np.zeros((N,N));edge=np.zeros((N,N),bool)
    pid=np.zeros((N,N),int)
    for i in range(rows):
        off=int(r.integers(0,N));cut=[off%N,(off+int(N*(.38+.24*r.random())))%N]
        xs=(X-off)%N
        seg=(xs>=int(N*.0))*1;b1=(cut[1]-off)%N
        pid[row==i]=((xs>=b1)*1+i*2)[row==i]
    gap=np.zeros((N,N),bool)
    gap|=(ly<3)|(ly>=rh-2)
    for p in np.unique(pid):
        m=pid==p
        # borda lateral das tábuas
        pass
    # separa por mudança de pid
    for dx in(1,):
        gap|=(pid!=np.roll(pid,dx,1))|(pid!=np.roll(pid,-dx,1))
    inside=~gap
    d=wdist(inside);bev=np.clip(d/16,0,1);H=np.sqrt(1-(1-bev)**2)
    # madeira: fibras alongadas em x, tons por tábua
    g=.55*pn(N,N,3,48,seed+1)+.3*fbmw(seed+2,40,3,2.5)+.15*fbmw(seed+3,10,2)
    ring=.5+.5*np.sin((g*14+fbmw(seed+4,30,2))*np.pi)
    v=np.clip(.58*g+.22*ring+.2*fbmw(seed+5,6,2),0,1)
    var=(r.random(pid.max()+1)-.5)*.16;v=np.clip(v+var[pid],0,1)
    col=ramp(v,[(0,tone[0]),(.4,tone[1]),(.72,tone[2]),(1,tone[3])])
    # nós
    for k in range(5):
        cx,cy=int(r.integers(0,N)),int(r.integers(0,N));
        dx=((X-cx+N//2)%N)-N//2;dy=((Y-cy+N//2)%N)-N//2;rr=np.hypot(dx/9,dy/5)
        kn=np.exp(-rr**2);col=col*(1-.45*kn[...,None])+np.array([60,28,10])*.45*kn[...,None];H-=kn*.12
    # pregos nas pontas
    for i in range(rows):
        for xcut in np.unique(X[(pid!=np.roll(pid,1,1))&(row==i)]):
            for yy in(i*rh+rh*.28,i*rh+rh*.72):
                for sx in(-12,12):
                    cx=(xcut+sx)%N;dx=((X-cx+N//2)%N)-N//2;dy=Y-yy;m=np.hypot(dx,dy)<3.2;col[m]=(78,80,90);H[m]=1.3
    col[gap]=(30,14,6);H[gap]=0
    out=light(col,H*6,hs=1.0,amb=.54)
    out[gap]=out[gap]*.6
    return np.clip(out,0,255).astype(np.uint8)
def stone(seed=5,n=11):
    r=np.random.default_rng(seed);g4=4;pts=np.array([[( (i+.5+(r.random()-.5)*.55)/g4)*N,((j+.5+(r.random()-.5)*.55)/g4)*N] for i in range(g4) for j in range(g4)]);n=len(pts)
    P=np.concatenate([pts+np.array([i*N,j*N]) for i in(-1,0,1) for j in(-1,0,1)])
    Y,X=np.mgrid[0:N,0:N]
    best=np.full((N,N),1e9);second=best.copy();idx=np.zeros((N,N),int)
    for k,(px,py) in enumerate(P):
        d=np.hypot((X-px)*1.0,(Y-py)*1.25)
        m=d<best;second=np.where(m,best,np.minimum(second,d));idx=np.where(m,k%n,idx);best=np.where(m,d,best)
    edge=second-best;inside=edge>4
    bev=np.clip((edge-4)/20,0,1);H=np.sqrt(1-(1-bev)**2)
    g=.5*fbmw(seed+1,50,3)+.3*fbmw(seed+2,14,3)+.2*fbmw(seed+3,5,2)
    var=(r.random(n)-.5)*.2;v=np.clip(.45+.55*g+var[idx],0,1)
    col=ramp(v,[(0,(96,84,66)),(.45,(170,150,116)),(.75,(214,196,158)),(1,(246,232,200))])
    col[~inside]=(46,38,30)
    out=light(col,(H*7+g*1.5),hs=1.0,amb=.55)
    out[~inside]*=.55
    return np.clip(out,0,255).astype(np.uint8)
def enc(a):
    b=io.BytesIO();Image.fromarray(a).save(b,'WEBP',quality=92,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    A=planks(3,rows=2);B=stone(5)
    Image.fromarray(np.vstack([np.hstack([A,A]),np.hstack([A,A])])).resize((512,512)).save('/home/claude/shots/tex_A_tiled.png')
    Image.fromarray(np.hstack([A,B])).save('/home/claude/shots/tex_AB.png')
    json.dump({'w1':{'A':enc(A),'B':enc(B)}},open('/home/claude/art/tex_w1.json','w'));print('ok')
