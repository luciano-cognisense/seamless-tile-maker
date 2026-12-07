from rl import *
S=256
def crate(seed=3):
    h=w=S;m=int(S*.06);pad=14
    Y,X=np.mgrid[0:h,0:w]
    inner=(X>pad)&(X<w-pad)&(Y>pad)&(Y<h-pad)
    H=np.zeros((h,w));col=np.zeros((h,w,3))
    fr=int(S*.15)
    isf=((X<pad+fr)|(X>w-pad-fr)|(Y<pad+fr)|(Y>h-pad-fr))&inner
    # painéis internos: tábuas verticais com frestas
    pan=inner&~isf
    pw=(w-2*(pad+fr))/4.0
    idx=np.clip(((X-(pad+fr))/pw).astype(int),0,3)
    px=(X-(pad+fr))-idx*pw
    gap=(px<2.5)|(px>pw-2.5)
    # diagonais em X
    d1=np.abs((X-(pad+fr))-(Y-(pad+fr)))<fr*.38
    d2=np.abs((X-(pad+fr))-((h-pad-fr)-Y))<fr*.38
    diag=pan&(d1|d2)
    Hp=.5+0*X
    H=np.where(pan,.35,0).astype(float)
    H=np.where(pan&gap,.05,H)
    H=np.where(diag,.62+.05*np.sin(X*0),H)
    H=np.where(isf,.8,H)
    # parafusos nos cantos
    for cx,cy in[(pad+fr/2,pad+fr/2),(w-pad-fr/2,pad+fr/2),(pad+fr/2,h-pad-fr/2),(w-pad-fr/2,h-pad-fr/2)]:
        r=np.hypot(X-cx,Y-cy);H=np.where(r<7,1.0-(r/7)**2*.25,H)
    wv=wood(h,w,seed,vertical=True);wh=wood(h,w,seed+5,vertical=False)
    g=np.where(isf&((X<pad+fr)|(X>w-pad-fr)),wv,np.where(isf,wh,wood(h,w,seed+7,True)))
    g=np.where(diag,wood(h,w,seed+11,False),g)
    # variação por tábua
    var=(np.sin(idx*7.3+seed)*.07)
    base=ramp(np.clip(g+var-.0,0,1),WOOD)
    base=np.where(gap[...,None]&pan[...,None],base*.35,base)
    lit=light(base,H*14,hs=2.2,amb=.58)
    lit*=ao(H*14,5,.9)[...,None]
    # parafusos metal
    for cx,cy in[(pad+fr/2,pad+fr/2),(w-pad-fr/2,pad+fr/2),(pad+fr/2,h-pad-fr/2),(w-pad-fr/2,h-pad-fr/2)]:
        r=np.hypot(X-cx,Y-cy);mk=r<7;lit[mk]=lit[mk]*0+np.array([70,72,80])*(1.0)+ (np.clip(1-np.hypot(X-cx+2,Y-cy+2),0,1)[mk,None]*150)
    # bordas escurecidas/quentes
    edge=ndi.binary_erosion(inner,iterations=2);lit[inner&~edge]=lit[inner&~edge]*.5
    lit=outline(inner,lit,3)
    # luz de borda quente no topo
    top=np.clip(1-(Y-pad)/18,0,1)*inner*.18;lit+=top[...,None]*np.array([255,200,120])*.5
    img=finish(lit,ndi.binary_dilation(inner,iterations=3))
    return compose(img,shadow(ndi.binary_dilation(inner,iterations=3)))
def barrel(seed=5):
    h,w=300,230;Y,X=np.mgrid[0:h,0:w];cx=w/2
    t=(X-cx)/(w/2)
    # silhueta: bojo
    half=(w/2-8)*(1-.16*((Y-h*.5)/(h*.5))**2)
    top=24;bot=h-14
    ins=(np.abs(X-cx)<half)&(Y>top)&(Y<bot)
    # tampa elíptica
    ell=((X-cx)/(half*.97))**2+((Y-top-10)/18.0)**2<1
    ins|=ell
    bw=ins&~(((Y<top+10)&ell))
    u=np.clip((X-cx)/np.maximum(half,1),-1,1)
    tab=np.floor((u+1)*5.5);tabf=((u+1)*5.5)%1
    gap=(tabf<.06)|(tabf>.94)
    H=np.sqrt(np.clip(1-u**2,0,1))*.9;H=np.where(gap,H-.18,H)
    wv=wood(h,w,seed,True,1.2);var=np.sin(tab*5.1+seed)*.09
    base=ramp(np.clip(wv+var,0,1),WOOD)
    base[gap]*=.4
    # aros de ferro
    bands=[.2,.5,.8];iron=np.zeros((h,w),bool)
    for b in bands:
        yc=top+(bot-top)*b+ (np.abs(u)**2)*10*(1 if b>.5 else -1)*.0 + 8*u**2*(1 if True else 0)
        iron|=np.abs(Y-yc)<10
    iron&=bw
    ih=np.where(iron,H+.25,H)
    lit=light(base,ih*16,hs=2.0,amb=.5,spec=.25)
    # iluminação cilíndrica
    cyl=np.clip(.55+.55*(-u*.8+.35),0,1.15)[...,None]
    lit=lit*(.65+.55*cyl)
    metal=ramp(np.clip(.35+.5*np.sqrt(np.clip(1-(u+.35)**2,0,1))-.2*u,0,1),[(0,(40,44,56)),(.5,(108,116,132)),(1,(200,208,222))])
    ydist=np.zeros((h,w))
    for b in bands:
        yc=top+(bot-top)*b+8*u**2;ydist=np.where(np.abs(Y-yc)<10,np.abs(Y-yc)/10,ydist)
    mt=metal*(1-.35*ydist[...,None]**2)
    lit=np.where(iron[...,None],mt,lit)
    lit=np.where(ell[...,None]&~bw[...,None],ramp(np.clip(wood(h,w,seed+2,False)*.9+.1,0,1),WOOD)*.9,lit)
    lit*=ao(ih*16,5,.6)[...,None]
    # borda escura lateral
    lit*=(1-.3*np.clip(np.abs(u)**4,0,1))[...,None]
    lit=outline(ins,lit,3)
    img=finish(lit,ndi.binary_dilation(ins,iterations=3))
    return compose(img,shadow(ndi.binary_dilation(ins,iterations=3)))
def sack(seed=2):
    h,w=280,260;Y,X=np.mgrid[0:h,0:w];cx=w/2
    # silhueta de saco
    body=((X-cx)/(w*.44))**2+((Y-h*.64)/(h*.34))**2<1
    neck=(np.abs(X-cx)<(w*.14)*(1+(Y-60)/200))&(Y>70)&(Y<150)
    top=((X-cx)/(w*.2))**2+((Y-60)/22.0)**2<1
    flap=((X-cx-10)/(w*.16))**2+((Y-38)/24.0)**2<1
    m=body|neck|top|flap
    d=ndi.distance_transform_edt(m)
    H=np.clip(d/40,0,1)**.6
    fab=fbm(h,w,seed,3,3);fab2=np.sin(X*.8+fbm(h,w,seed+1,6,2)*8)*np.sin(Y*.8+fbm(h,w,seed+4,6,2)*8)
    H=H*14+fab*2+fab2*.6
    folds=np.sin((X-cx)*.09+fbm(h,w,seed+5,40,2)*5)*1.6
    H+=folds
    base=ramp(np.clip(.55+.25*fab+.12*fab2,0,1),[(0,(120,84,44)),(.5,(196,150,88)),(1,(236,200,138))])
    lit=light(base,H,hs=.35,amb=.55,spec=.12,shin=8)
    # corda no pescoço
    rope=(np.abs(Y-(118+ (X-cx)*.02))<7)&(np.abs(X-cx)<w*.2)&m
    lit=np.where(rope[...,None],ramp(.4+.4*(np.sin(X*.9)*.5+.5)[...]*1,[(0,(90,60,30)),(1,(190,150,90))]),lit)
    lit=outline(m,lit,3,(52,30,12))
    img=finish(lit,ndi.binary_dilation(m,iterations=3))
    return compose(img,shadow(ndi.binary_dilation(m,iterations=3)))
if __name__=='__main__':
    ims=[crate(),barrel(),sack()]
    W=sum(i.width for i in ims)+40;Hh=max(i.height for i in ims)+20
    c=Image.new('RGBA',(W,Hh),(246,232,204,255));x=10
    for i in ims:c.alpha_composite(i,(x,Hh-i.height-5));x+=i.width+10
    c.convert('RGB').save('/home/claude/shots/proto_props.png');print(c.size)
