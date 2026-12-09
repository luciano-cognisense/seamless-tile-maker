from tex import *
import tex
def metal(seed=71):
    Y,X=np.mgrid[0:N,0:N];P=N//2;lx=X%P;ly=Y%P
    ed=np.minimum(np.minimum(lx,P-1-lx),np.minimum(ly,P-1-ly))
    inside=ed>5;bev=np.clip((ed-5)/18,0,1);H=np.sqrt(1-(1-bev)**2)
    n=fbmw(seed,40,3)*.5+fbmw(seed+1,6,2,3.0)*.3+pn(N,N,2,64,seed+2)*.25
    pid=(X//P)+2*(Y//P);var=np.array([0,.06,-.05,.03])[pid]
    v=np.clip(.35+.5*n+var,0,1)
    col=ramp(v,[(0,(24,18,20)),(.45,(66,58,62)),(.75,(100,90,92)),(1,(150,136,132))])
    # ferrugem laranja nas bordas
    rust=np.clip((fbmw(seed+5,30,3)-.6)*5,0,1)*np.clip(1-ed/40,0,1)
    col=col*(1-rust[...,None]*.5)+np.array([120,52,20])*rust[...,None]*.5
    col[~inside]=(10,7,8)
    for cx in(14,P-15):
        for cy in(14,P-15):
            for ox in(0,P):
                for oy in(0,P):
                    dx=X-(cx+ox);dy=Y-(cy+oy);m=np.hypot(dx,dy)<5;col[m]=(150,140,136);H[m]=1.4
    out=light(col,H*6,hs=1.0,amb=.55);out[~inside]*=.5
    return np.clip(out,0,255).astype(np.uint8)
A=metal()
B=stone(73,pal=((18,13,15),(47,38,41),(72,59,62),(110,94,88)),mort=(150,52,14),mossk=0)
d=json.load(open('/home/claude/art/tex_all.json'));d['w8']={'A':tex.enc(A),'B':tex.enc(B),'P':tex.enc(A)}
Image.fromarray(np.hstack([np.vstack([A,A]),np.vstack([B,B])])).save('/home/claude/shots/tex_w8.png')
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
