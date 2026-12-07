from items2 import *
rng=lambda s:np.random.default_rng(s)
GREEN=[(0,(30,78,34)),(.45,(80,160,62)),(.75,(130,206,90)),(1,(204,244,150))]
def boia():
    c=new(60,60);cx=cy=30*K;r=np.hypot(c.X-cx,c.Y-cy);r0=18.5*K;w=6.5*K
    ang=np.arctan2(c.Y-cy,c.X-cx);seg=((ang+np.pi)/(2*np.pi)*8).astype(int)%2
    m=gf((np.abs(r-r0)<w).astype(float),.7);t=np.clip((r-r0)/w,-1,1);H=np.sqrt(np.clip(1-t**2,0,1))
    col=np.where(seg[...,None]==0,fab(c,RED,2,10),fab(c,CREAM,3,10))
    c.put(m,col,height=H*1.0,bevel=0,rim=1)
    rope_line(c,[(10,22),(4,14),(11,6)],2.6);rope_line(c,[(50,22),(56,14),(49,6)],2.6)
    return c.finish()
def rede():
    c=new(120,110);Y,X=c.Y/K,c.X/K
    sh=np.zeros((c.h,c.w));
    xl=6+(X*0)+ (Y/110)*10;xr=114-(Y/110)*10;bag=((X>xl)&(X<xr)&(Y>6)&(Y<100+8*np.sin((X-60)/60*1.5+1.5)*.0)).astype(float)
    bag=gf(bag*(Y<(96+10*(1-((X-60)/50)**2).clip(0,1))),.6)
    c.put(bag,(0,0,0),height=0.0,over=False)
    c.A=np.zeros_like(c.A);c.col*=0
    for sgn in(1,-1):
        for k in range(-8,22):
            x0=k*12
            ln=c.mask('line',[(x0,0),(x0+sgn*60,110)],1.7)*bag
            c.put(ln,ramp(np.clip(.45+.4*fbm(c.h,c.w,abs(k)+3,5,2),0,1),ROPE),height=1.0,bevel=2,rim=1)
    rope_line(c,[(6,4),(34,10),(60,12),(88,10),(114,4)],3.6)
    for x,y in((22,98),(60,106),(98,98)):
        c.put(c.mask('ell',x,y,5,5),(240,232,206),height=1.0,bevel=5,rim=1)
    return c.finish(shadow=.15)
def flagpole(c,x,y0,y1):
    cyl(c,x-4,x+4,y0,y1,'b',x);c.put(c.mask('ell',x,y0,5.5,5.5),c.wood('a',False,4)*1.1,height=1.1,bevel=5,rim=1)
def banner(c,x0,y0,w,h,tone,f,seed,emblem=True):
    wv=math.sin(f/4*math.tau)*3
    top=[(x0+i*w/10,y0+2*math.sin(i*.7+f*1.6)+wv*i/10*.5) for i in range(11)]
    bot=[(x0+w-i*w/10,y0+h+2*math.sin(i*.7+f*1.6+1)+wv*(10-i)/10*.4) for i in range(11)]
    pts=top+[(x0+w,y0+h*1.0+wv*.3),(x0+w*.5,y0+h*.86),(x0,y0+h)]
    c.put(c.mask('poly',pts),fab(c,tone,seed,8),height=1.0,bevel=2.4,rim=1)
    if emblem:
        cx,cy=x0+w/2,y0+h*.34
        c.put(c.mask('ell',cx,cy,3.4,3.4),(244,240,224),height=1.4,bevel=1.5)
        for ln in([(cx,cy+3),(cx,cy+h*.34)],[(cx-8,cy+8),(cx+8,cy+8)],[(cx-11,cy+h*.2),(cx,cy+h*.38),(cx+11,cy+h*.2)]):
            c.put(c.mask('line',ln,2.2),(244,240,224),height=1.4,bevel=1)
def bandeira(f=0):
    c=new(70,140);flagpole(c,16,10,136);banner(c,20,16,46,60,BLUE,f,3);return c.finish()
def inicio():
    c=new(90,96);cyl(c,19,29,34,92,'b',3)
    plank(c,30,30,54,24,'a',4);c.put(c.mask('line',[(40,42),(64,42)],3.4),(60,36,16),height=1.2,bevel=1.5);c.put(c.mask('poly',[(60,34),(74,42),(60,50)]),(60,36,16),height=1.2,bevel=1)
    plank(c,10,14,30,16,'b',8);bolt(c,14,22,1.8);bolt(c,36,22,1.8);bolt(c,36,42,1.8);bolt(c,78,42,1.8);return c.finish()
def fim(f=0):
    c=new(110,170);p=.5+.5*math.sin(f/6*math.tau)
    cyl(c,29,39,34,166,'b',2);plank(c,16,150,36,14,'b',6);plank(c,20,24,28,10,'a',5)
    c.put(c.mask('rect',22,6,24,28,r=6),ramp(np.clip(.4+.6*(c.Y/K-6)/28,0,1),[(0,(255,244,176)),(1,(255,176,32))]),height=.8,bevel=5,emit=(60+40*p,40+30*p,0),rim=1)
    st=[(34+math.cos(-math.pi/2+i*math.pi/5)*(9 if i%2==0 else 4),20+math.sin(-math.pi/2+i*math.pi/5)*(9 if i%2==0 else 4)) for i in range(10)]
    c.put(c.mask('poly',st),(255,232,120),height=1.4,bevel=1.5,emit=(40,30,0))
    banner(c,39,46,60,34,RED,f%4,9,emblem=False)
    return c.finish()
def veleiro(f=0):
    b=math.sin(f/4*math.tau)*2;c=new(290,330)
    # casco
    hull=c.mask('poly',[(18,246+b),(272,246+b),(246,296+b),(190,308+b),(145,310+b),(100,308+b),(44,296+b)])
    gh=np.clip((c.Y/K-246)/62,0,1);cols=c.wood('b',False,5)*(1.0-.25*gh)[...,None]
    c.put(hull,cols,height=.9+.0*gh,bevel=7,rim=1)
    for y in(262,278):c.put(c.mask('line',[(30+(y-246)*.4,y+b),(260-(y-246)*.4,y+b)],1.6),(36,18,6),height=.2)
    c.put(c.mask('rect',18,242+b,254,9),fab(c,CREAM,4,8),height=1.1,bevel=3,rim=1)
    cyl(c,137,147,40+b,276+b,'b',2)
    def sail(pts,seed):
        c.put(c.mask('poly',pts),fab(c,CREAM,seed,14)*np.clip(.92+.0,0,1.1),height=.9+.15*np.sin(c.X*.03),bevel=4,rim=1)
    SC=[(0,(214,200,168)),(.5,(246,238,214)),(1,(255,255,246))]
    def sail(pts,seed):
        c.put(c.mask('poly',pts),fab(c,SC,seed,22),height=.9+.15*np.sin(c.X*.03),bevel=4,rim=1)
    sail([(152,48+b),(250,238+b),(152,248+b)],3);sail([(136,66+b),(52,236+b),(136,246+b)],4)
    c.put(c.mask('line',[(190,196+b),(190,222+b)],2.4),(48,104,208),height=1.3,bevel=1);c.put(c.mask('ell',190,190+b,7,7),(48,104,208),height=1.2,bevel=3)
    banner(c,143,22+b,34,18,RED,f,7,emblem=False)
    return c.finish()
def arbusto():
    c=new(90,64);r=rng(4)
    clumps=[(24,42,18),(64,42,19),(45,32,22),(36,48,15),(56,48,15)]
    pts=[]
    for cx,cy,rad in clumps:
        for _ in range(26):
            a=r.random()*6.283;d=rad*np.sqrt(r.random());pts.append((cx+d*math.cos(a)*.95,cy+d*math.sin(a)*.8,r.random()))
    pts.sort(key=lambda p:p[1])
    for x,y,t in pts:
        m=c.mask('ell',x,y,6.4,4.2);lum=np.clip((60-y)/50+.25*(t-.5),0,1)
        c.put(m,np.array(ramp(np.array([lum]),GREEN)[0]),height=1.0+y/60,bevel=4,rim=1)
    for x,y,col in((30,50,(255,224,102)),(58,48,(255,143,176)),(46,40,(255,255,255))):
        c.put(c.mask('ell',x,y,3,3),col,height=2.2,bevel=3,rim=1)
    return c.finish()
def grama(f=0):
    c=new(56,44);w=math.sin(f/4*math.tau)*2.5
    for x,h,t in((14,26,.3),(22,36,.6),(30,30,.8),(38,38,.5),(46,24,.35)):
        pts=[(x-3.5,42),(x+w*.4-1,42-h*.6),(x+w,42-h),(x+3+w*.4,42-h*.5),(x+3.5,42)]
        c.put(c.mask('poly',pts),np.array(ramp(np.array([t]),GREEN)[0]),height=1.0,bevel=2,rim=1)
    return c.finish(shadow=.15)
def alga(f=0):
    c=new(60,100);ph=f/6*math.tau
    for x0,h,t,off in((18,70,.35,0),(30,92,.55,1.3),(42,62,.45,2.4)):
        pts=[(x0+math.sin(ph+off+i/10*3)*6*(i/10),98-i/10*h) for i in range(11)]
        poly=[(px-5*(1-i/10)-1,py) for i,(px,py) in enumerate(pts)]+[(px+5*(1-i/10)+1,py) for i,(px,py) in reversed(list(enumerate(pts)))]
        c.put(c.mask('poly',poly),np.array(ramp(np.array([t]),GREEN)[0])*np.array([.8,.95,.85]),height=1.0,bevel=3,rim=1)
    return c.finish(shadow=.1)
def coral():
    c=new(70,70)
    def br(x,y,a,l,w,t):
        ca,sa=math.cos(a),math.sin(a);p=[(x+(-w/2)*ca-0*sa,y+(-w/2)*sa),(x+(-w*.35)*ca+l*sa,y+(-w*.35)*sa-l*ca),(x+(w*.35)*ca+l*sa,y+(w*.35)*sa-l*ca),(x+(w/2)*ca,y+(w/2)*sa)]
        c.put(c.mask('poly',p),np.array(ramp(np.array([t]),[(0,(160,40,90)),(.5,(236,100,150)),(1,(255,176,200))])[0]),height=1.0,bevel=4,rim=1)
        c.put(c.mask('ell',x+l*sa-0,y-l*ca,w*.4,w*.34),np.array(ramp(np.array([t+.1]),[(0,(160,40,90)),(.5,(236,100,150)),(1,(255,176,200))])[0]),height=1.2,bevel=3,rim=1)
    for x,a,l,w,t in((16,-.9,20,8,.4),(54,.95,22,8,.4),(24,-.5,34,10,.55),(46,.55,38,10,.5),(35,0,50,13,.7)):br(x,66,a,l,w,t)
    return c.finish(shadow=.12)
def gaivota(f=0):
    c=new(60,70)
    c.put(c.mask('ell',30,46,18,16),(250,248,242),height=1.0,bevel=8,rim=1)
    c.put(c.mask('poly',[(14,44),(26,58),(46,50),(34,36)]),(186,190,200),height=1.2,bevel=3,rim=1)
    c.put(c.mask('ell',38,26,10,10),(250,248,242),height=1.1,bevel=6,rim=1)
    c.put(c.mask('poly',[(46,24),(58,28+(1 if f else 0)),(46,31)]),(255,174,28),height=1.3,bevel=1.5)
    c.put(c.mask('ell',40,24,2,2),(24,24,24),height=1.6,bevel=1)
    for x in(26,34):c.put(c.mask('rect',x,60,3,8),(240,160,32),height=1.0)
    return c.finish()
def peixe(f=0):
    c=new(60,36);t=math.sin(f/4*math.tau)*4
    c.put(c.mask('poly',[(46,18),(58,8+t),(58,28+t)]),(255,154,42),height=1.0,bevel=2,rim=1)
    Y=c.Y/K;col=ramp(np.clip((Y-2)/32,0,1),[(0,(255,196,92)),(1,(250,120,26))])
    body=c.mask('ell',26,18,22,13);c.put(body,col,height=1.0,bevel=9,rim=1)
    c.put(c.mask('ell',14,15,3.6,3.6),(255,255,255),height=1.5,bevel=2);c.put(c.mask('ell',13.4,15,1.8,1.8),(24,24,24),height=1.8)
    return c.finish(shadow=.1)
ITEMS3={'boia':boia,'rede':rede,'bandeira':bandeira,'inicio':inicio,'fim':fim,'veleiro':veleiro,'arbusto':arbusto,'grama':grama,'alga':alga,'coral':coral,'gaivota':gaivota,'peixe':peixe}
