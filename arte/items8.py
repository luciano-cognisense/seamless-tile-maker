from items7 import *
VIO=[(0,(40,14,84)),(.4,(120,52,200)),(.75,(190,120,250)),(1,(246,226,255))]
def halo(im,pts,col=(180,90,255),a=.5,sg=14):
    g=np.zeros((im.height,im.width))
    for x,y in pts:g[int(y*K),int(x*K)]=1
    g=ndi.gaussian_filter(g,sg*K/2);g=g/max(g.max(),1e-6)*a
    h=np.zeros((im.height,im.width,4));h[...,:3]=col;h[...,3]=g*255*(1-np.asarray(im)[...,3]/255.)
    H=Image.fromarray(h.astype(np.uint8),'RGBA');H.alpha_composite(im);return H
def cluster(c,spec,seed=1):
    for x,h,w,s in spec:
        fa=[(x-w,86),(x-w*.75,86-h*.76),(x,86-h),(x+w*.75,86-h*.76),(x+w,86)]
        c.put(c.mask('poly',fa),ramp(np.clip(.3+.6*np.clip((c.X/K-(x-w))/(2*w),0,1)+.15*(1-(c.Y/K-(86-h))/h)+.08*fbm(c.h,c.w,s,5,2),0,1),VIO),height=1.1,bevel=w*K*.5,rim=1,emit=(34,8,60))
        c.put(c.mask('poly',[(x-w*.25,86),(x-w*.2,86-h*.72),(x+w*.1,86-h*.88),(x+w*.05,86)]),(240,220,255),height=1.4,bevel=1.5,emit=(40,30,60))
def cristal_roxo(f=0):
    c=new(100,92);cluster(c,((22,52,13,1),(44,78,17,2),(68,62,14,3),(84,36,9,4),(10,30,8,5)))
    return halo(c.finish(),[(44,50),(68,56),(22,60)],a=.55,sg=18)
def estalactite():
    c=new(110,110)
    for x,h,w,s in((14,50,9,1),(32,86,12,2),(54,60,10,3),(74,96,13,4),(94,44,8,5)):
        c.put(c.mask('poly',[(x-w,0),(x+w,0),(x+w*.3,h*.7),(x,h),(x-w*.3,h*.7)]),ramp(np.clip(.2+.5*np.clip((c.X/K-(x-w))/(2*w),0,1)+.1*fbm(c.h,c.w,s,5,2),0,1),[(0,(18,14,32)),(.5,(70,62,100)),(1,(140,130,176))]),height=1.0,bevel=w*K*.5,rim=1)
    return c.finish()
def vagoneta(f=0):
    c=new(130,90)
    c.put(c.mask('poly',[(10,30),(120,30),(110,66),(20,66)]),c.metal(tone=(92,86,110)),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('rect',6,26,118,8,r=2),c.metal(tone=(120,112,140)),height=1.3,bevel=3*K,rim=1)
    for x in(30,60,90):c.put(c.mask('rect',x,34,3,32),(50,46,66),height=1.2,bevel=1)
    for x,y,r in((30,24,10),(52,18,12),(76,22,11),(96,24,9)):
        c.put(c.mask('ell',x,y,r,r*.8),ramp(np.clip(.4+.5*fbm(c.h,c.w,int(x),4,2),0,1),[(0,(70,44,10)),(.5,(220,160,30)),(1,(255,236,140))]),height=1.3,bevel=r*K*.5,rim=1,emit=(20,14,0))
    for x in(32,98):
        c.put(c.mask('ell',x,74,11,11),c.metal(tone=(70,66,86)),height=1.1,bevel=4*K,rim=1)
        c.put(c.mask('ell',x,74,4,4),(150,146,170),height=1.5,bevel=3)
    return c.finish()
def entrada_mina():
    c=new(200,190)
    c.put(c.mask('poly',[(10,186),(10,60),(40,18),(160,18),(190,60),(190,186)]),(30,22,44),height=.5,bevel=6*K)
    c.put(c.mask('rect',34,46,132,140,r=2),(8,6,16),height=.1)
    for x in(26,164):c.put(c.mask('rect',x,48,12,140),c.wood('b',True,x),height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('rect',20,38,160,16,r=2),c.wood('a',False,5),height=1.1,bevel=3*K,rim=1)
    for x in(34,152):c.put(c.mask('poly',[(x,54),(x+14,54),(x,70)]),c.wood('c',False,x),height=1.0,bevel=2*K,rim=1)
    c.put(c.mask('rect',70,10,60,18,r=2),c.wood('c',False,7),height=1.1,bevel=3*K,rim=1)
    for y in(176,):
        for x in range(36,164,16):c.put(c.mask('rect',x,y,12,5),c.wood('b',False,x),height=1.0,bevel=1.5)
    c.put(c.mask('line',[(36,184),(164,184)],2.4),c.metal(tone=(120,112,140)),height=1.3,bevel=2,rim=1)
    return c.finish()
def suporte_mina():
    c=new(110,150)
    for x in(8,92):c.put(c.mask('rect',x,16,12,134),c.wood('b',True,x),height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('rect',2,6,106,16,r=2),c.wood('a',False,4),height=1.1,bevel=3*K,rim=1)
    for x,s in((20,1),(90,-1)):c.put(c.mask('poly',[(x,22),(x+s*22,22),(x,44)]),c.wood('c',False,x),height=1.0,bevel=2*K,rim=1)
    return c.finish()
def lanterna_teto(f=0):
    c=new(60,100)
    c.put(c.mask('line',[(30,0),(30,40)],1.8),c.metal(tone=(80,76,96)),height=1.0,bevel=1)
    base=c.finish();lamp=lampiao_img([0,1,-.5,.8][f%4]);comp(base,lamp,30-25,36);return base
def picareta_pedra():
    c=new(100,70)
    nz=fbm(c.h,c.w,3,10,3)
    for x,y,rx,ry in((30,52,24,15),(62,56,26,12),(48,40,18,14)):
        m=c.mask('ell',x,y,rx,ry);c.put(m,ramp(np.clip(.25+.5*nz+.2*(1-(c.Y/K-y+ry)/(2*ry)),0,1),[(0,(26,22,40)),(.5,(80,72,108)),(1,(150,140,180))]),height=1.0,bevel=ry*K*.6,rim=1)
    c.put(c.mask('line',[(40,64),(76,10)],4),c.wood('a',False,6),height=1.5,bevel=2,rim=1)
    c.put(c.mask('poly',[(58,10),(90,2),(86,16),(74,16)]),c.metal(tone=(160,166,182)),height=1.7,bevel=3*K,rim=1)
    return c.finish()
def ouro_pilha():
    c=new(90,60)
    for x,y,r in((20,48,12),(40,46,14),(60,48,12),(30,34,11),(50,32,12),(40,20,9)):
        c.put(c.mask('ell',x,y,r,r*.8),ramp(np.clip(.35+.55*np.clip(1-((c.X/K-x)*.5+(c.Y/K-y)*.5)/r,0,1)+.1*fbm(c.h,c.w,int(x),4,2),0,1),[(0,(130,76,14)),(.5,(246,176,36)),(1,(255,246,170))]),height=1.1,bevel=r*K*.6,rim=1,emit=(24,16,0))
    return halo(c.finish(),[(40,36)],col=(255,200,80),a=.35,sg=16)
def cogumelo_luz(f=0):
    c=new(70,60);p=.5+.5*math.sin(f/4*math.tau)
    for x,y,r,h in((16,54,9,14),(36,54,13,22),(54,54,8,10)):
        c.put(c.mask('rect',x-2.5,y-h,5,h,r=2),(190,200,230),height=1.0,bevel=2*K,rim=1)
        c.put(c.mask('poly',[(x-r,y-h+3),(x-r*.7,y-h-r*.6),(x,y-h-r),(x+r*.7,y-h-r*.6),(x+r,y-h+3)]),ramp(np.clip(.4+.5*np.clip(1-(c.Y/K-(y-h-r))/(r+3),0,1),0,1),[(0,(30,120,160)),(.5,(80,210,230)),(1,(200,255,250))]),height=1.2,bevel=r*K*.6,rim=1,emit=np.array((10,50,60))*(1+p))
    return halo(c.finish(),[(36,34),(16,44)],col=(80,220,240),a=.45+.15*p,sg=16)
ITEMS8={'cristal_roxo':cristal_roxo,'estalactite':estalactite,'vagoneta':vagoneta,'entrada_mina':entrada_mina,'suporte_mina':suporte_mina,'lanterna_teto':lanterna_teto,'picareta_pedra':picareta_pedra,'ouro_pilha':ouro_pilha,'cogumelo_luz':cogumelo_luz}
ANIM8={'lanterna_teto':4,'cogumelo_luz':4}
