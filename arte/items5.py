from items4 import *
GRN=[(0,(30,78,34)),(.45,(76,150,60)),(.75,(130,206,90)),(1,(204,244,150))]
def flow(c,seed,f,n=8):
    return fbm(c.h,c.w,seed+f,6,2)
def cachoeira(f=0):
    c=new(80,200);h,w=c.h,c.w;Y,X=np.mgrid[0:h,0:w]
    def pw(sd,sy,sx,sh):
        r=np.random.default_rng(sd);a=r.random((max(2,h//sy),max(2,w//sx)));yy=(Y+sh)%h
        return ndi.map_coordinates(a,[yy*a.shape[0]/h,X*a.shape[1]/w],order=3,mode='grid-wrap')
    sh=f*(h//6)
    s=.55*pw(1,90,4,sh)+.3*pw(2,40,6,sh*2)+.15*pw(3,16,3,sh*3)
    u=(X/K-40)/36;edge=np.clip(1-np.abs(u)**3,0,1)
    top=np.clip((Y/K)/10,0,1)
    a=np.clip((s-.35)*2.2,0,1)*edge*top*.9+.25*edge*top
    col=np.dstack([170+85*s,215+40*s,235+20*s])
    out=np.dstack([col,np.clip(a,0,1)*255]).astype(np.uint8)
    im=Image.fromarray(out,'RGBA')
    sp=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(sp)
    r=np.random.default_rng(5+f)
    for i in range(16):
        x=w/2+(r.random()-.5)*w*.8;y=h-14*K+r.random()*10*K;rr=(6+r.random()*9)*K
        d.ellipse([x-rr,y-rr*.5,x+rr,y+rr*.5],fill=(240,252,255,int(110+r.random()*90)))
    sp=sp.filter(ImageFilter.GaussianBlur(3));im.alpha_composite(sp);return im
def moinho(f=0):
    c=new(240,230)
    # casa
    for k in range(10):plank(c,100,98+k*11.5,120,11.5,('a','b','a')[k%3],k+4,bevel=1.6)
    for x in(100,214):cyl(c,x-3,x+9,96,214,'c',x)
    for k in range(8):
        y0=40+k*7.2;yb=y0+7.2;hw=lambda y:(y-34)*1.18+8
        c.put(c.mask('poly',[(160-hw(y0),y0),(160+hw(y0),y0),(160+hw(yb)+1,yb),(160-hw(yb)-1,yb)]),c.wood('b' if k%2 else 'c',False,k+40),height=.7+.04*k,bevel=2.2*K,rim=1)
    c.put(c.mask('poly',[(86,100),(234,100),(224,90),(96,90)]),c.wood('c',False,77),height=1.0,bevel=3*K,rim=1)
    window(c,128,128,26,30,5);c.put(c.mask('rect',168,160,34,54,r=8),c.wood('c',True,8)*.85,height=.7,bevel=4*K)
    # base de pedra
    brick(c,86,204,148,16,bw=24,bh=8,tone=((50,62,46),(98,116,82),(150,170,120)),seed=3)
    # roda
    cx,cy,R=68,138,52;ang=f/8*(math.pi/4)
    c.put(c.mask('ell',cx,cy,R+2,R+2)-c.mask('ell',cx,cy,R-8,R-8),c.wood('c',False,3),height=1.0,bevel=3*K,rim=1)
    for i in range(8):
        a=ang+i*math.pi/4;ca,sa=math.cos(a),math.sin(a)
        c.put(c.mask('line',[(cx,cy),(cx+ca*(R-3),cy+sa*(R-3))],5),c.wood('a',False,i+3),height=1.0,bevel=2.4*K,rim=1)
        px,py=cx+ca*(R+1),cy+sa*(R+1);nx,ny=-sa,ca
        c.put(c.mask('poly',[(px+nx*9-ca*3,py+ny*9-sa*3),(px-nx*9-ca*3,py-ny*9-sa*3),(px-nx*9+ca*9,py-ny*9+sa*9),(px+nx*9+ca*9,py+ny*9+sa*9)]),c.wood('b',False,i+9),height=1.1,bevel=2*K,rim=1)
    c.put(c.mask('ell',cx,cy,8,8),c.metal(tone=(110,118,132)),height=1.4,bevel=5*K,rim=1)
    return c.finish()
def comporta():
    c=new(110,150)
    for x in(4,84):brick(c,x,20,22,126,bw=22,bh=14,tone=((50,62,46),(98,116,82),(150,170,120)),seed=x)
    c.put(c.mask('rect',0,14,110,12,r=2),c.wood('a',False,6),height=1.1,bevel=3*K,rim=1)
    for k in range(7):c.put(c.mask('rect',27,40+k*15,56,15),c.wood(('a','b')[k%2],False,k+2),height=.8,bevel=1.6*K,rim=1)
    for x in(34,76):c.put(c.mask('line',[(x,26),(x,40)],3),c.metal(tone=(100,106,120)),height=1.2,bevel=2,rim=1)
    c.put(c.mask('ell',55,12,13,13),c.wood('b',False,3),height=1.2,bevel=6*K,rim=1)
    for a in range(4):
        q=a*math.pi/2+.4;c.put(c.mask('line',[(55,12),(55+17*math.cos(q),12+17*math.sin(q))],3),c.wood('a',False,a),height=1.4,bevel=1.6,rim=1)
    return c.finish()
def barco(f=0):
    c=new(150,70);b=math.sin(f/4*math.tau)*2
    hull=[(8,26+b),(140,22+b),(126,52+b),(100,60+b),(48,60+b),(22,52+b)]
    c.put(c.mask('poly',hull),c.wood('b',False,9),height=1.0,bevel=5*K,rim=1)
    c.put(c.mask('poly',[(14,28+b),(134,24+b),(128,34+b),(20,38+b)]),c.wood('c',False,5)*.8,height=.4,bevel=2)
    c.put(c.mask('rect',10,22+b,128,5,r=2),c.wood('a',False,4),height=1.2,bevel=2*K,rim=1)
    for x in(50,90):c.put(c.mask('rect',x,28+b,10,6),c.wood('a',False,x),height=1.0,bevel=1.5*K)
    c.put(c.mask('line',[(40,30+b),(100,8+b+f%2)],2.8),c.wood('a',False,8),height=1.3,bevel=1.5,rim=1);c.put(c.mask('ell',100,8+b,6,2.6),c.wood('a',False,2),height=1.3,bevel=2)
    return c.finish()
def nenufar():
    c=new(80,34)
    for x,y,rx,ry,s in((20,22,16,6,1),(52,24,20,7,2),(40,14,12,4.6,3)):
        m=c.mask('ell',x,y,rx,ry)-c.mask('poly',[(x,y),(x+rx*1.2,y-ry*.9),(x+rx*1.2,y-ry*.1)])*.0
        c.put(np.clip(m,0,1),fab(c,GRN,s,6),height=.6,bevel=3*K,rim=1)
    for dx,dy,w in((-5,-3,5),(5,-3,5),(0,-5,5),(-8,0,4),(8,0,4)):
        x,y=40+dx,15+dy;c.put(c.mask('poly',[(x,y),(x-w*.5,y-6),(x,y-11),(x+w*.5,y-6)]),ramp(np.full(c.Y.shape,.6)+.3*fbm(c.h,c.w,3,4,2),[(0,(210,80,130)),(.6,(250,150,190)),(1,(255,226,236))]),height=1.0,bevel=2,rim=1)
    c.put(c.mask('ell',40,12,3,2.4),(255,214,70),height=1.3)
    return c.finish(shadow=.15)
def junco(f=0):
    c=new(60,110);sw=math.sin(f/4*math.tau)*3
    r=np.random.default_rng(4)
    for i,(x0,h,t) in enumerate(((16,90,1),(28,104,1),(40,84,1),(22,70,0),(34,64,0),(46,56,0))):
        tx=x0+sw*h/100;pts=[(x0,106),(x0+(tx-x0)*.5,106-h*.5),(tx,106-h)]
        c.put(c.mask('line',pts,2.2),fab(c,GRN,i+3,6),height=1.0,bevel=2,rim=1)
        if t:
            c.put(c.mask('ell',tx,106-h+4,3.6,10),ramp(np.clip(.3+.5*fbm(c.h,c.w,i,3,2),0,1),[(0,(60,32,16)),(.6,(120,70,34)),(1,(190,130,70))]),height=1.2,bevel=3*K,rim=1)
            c.put(c.mask('line',[(tx,106-h-8),(tx,106-h-14)],1.4),(190,150,90),height=1.1)
    return c.finish(shadow=.15)
def tronco():
    c=new(130,44);cyl(c,10,122,8,38,'b',3,vert=False)
    for x in(30,62,96):c.put(c.mask('line',[(x,10),(x+3,36)],1.4),(40,22,10),height=.2)
    c.put(c.mask('ell',12,23,8,15),c.wood('a',False,5)*1.1,height=1.2,bevel=5*K,rim=1)
    for rr in(11,7,3):c.put(np.clip(c.mask('ell',12,23,rr*.55,rr*1.2)-c.mask('ell',12,23,rr*.55-1,rr*1.2-1),0,1),(120,70,30),height=1.4)
    c.put(c.mask('ell',70,12,26,5),fab(c,GRN,4,5),height=1.2,bevel=3*K,rim=1)
    return c.finish()
def placa():
    c=new(80,100);cyl(c,34,46,24,96,'b',2)
    pts=[(8,10),(58,10),(72,22),(58,34),(8,34)]
    c.put(c.mask('poly',pts),c.wood('a',False,6),height=1.0,bevel=3*K,rim=1)
    for y in(16,28):c.put(c.mask('line',[(14,y),(52,y)],1.2),(70,40,16),height=.3)
    c.put(c.mask('poly',[(20,18),(44,18),(44,14),(54,22),(44,30),(44,26),(20,26)]),(250,236,200),height=1.3,bevel=2)
    return c.finish()
ITEMS5={'cachoeira':cachoeira,'moinho':moinho,'comporta':comporta,'barco':barco,'nenufar':nenufar,'junco':junco,'tronco':tronco,'placa':placa}
ANIM5={'cachoeira':6,'moinho':8,'barco':4,'junco':4}
