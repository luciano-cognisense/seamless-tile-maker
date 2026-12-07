from items1 import *
import math
def cyl(c,x0,x1,y0,y1,tone='a',seed=1,vert=True,wrap=None):
    m=c.mask('rect',x0,y0,x1-x0,y1-y0)
    if vert:u=np.clip((c.X/K-(x0+x1)/2)/((x1-x0)/2),-1,1)
    else:u=np.clip((c.Y/K-(y0+y1)/2)/((y1-y0)/2),-1,1)
    H=np.sqrt(np.clip(1-u**2,0,1))
    col=c.wood(tone,vert,seed)*np.clip(.62+.5*(-u*.55+.45),0,1.25)[...,None]
    c.put(m,col,height=H*1.0,bevel=0,rim=1)
def plank(c,x,y,w,h,tone='a',seed=1,vert=False,bevel=2.5):
    c.put(c.mask('rect',x,y,w,h),c.wood(tone,vert,seed,var=.02*((seed*7)%5-2)),height=.9,bevel=bevel*K,rim=1)
def bolt(c,x,y,r=2.2):c.put(c.mask('ell',x,y,r,r),(84,88,98),height=1.25,bevel=r*K*.9)
def rope_line(c,pts,w=3.2):
    nz=fbm(c.h,c.w,13,3,2);tw=.5+.5*np.sin((c.X+c.Y)*.55)
    c.put(c.mask('line',pts,w),ramp(np.clip(.4+.35*tw+.2*nz,0,1),ROPE),height=1.0,bevel=w*K*.45,rim=1)
def fab(c,tones,seed,sc=10):
    nz=fbm(c.h,c.w,seed,sc,3);return ramp(np.clip(.42+.4*nz+.12*np.sin(c.X*.4+nz*4),0,1),tones)
RED=[(0,(110,18,16)),(.5,(202,46,38)),(1,(246,110,90))];CREAM=[(0,(180,164,130)),(.5,(236,226,200)),(1,(255,250,236))];BLUE=[(0,(22,44,112)),(.5,(52,92,190)),(1,(132,170,244))]
def poste_pier():
    c=new(60,150);cyl(c,19,41,18,146,'b',3)
    c.put(c.mask('ell',30,18,11,5),c.wood('a',False,5)*1.1,height=1.1,bevel=3,rim=1)
    for y in(42,52):rope_line(c,[(17,y),(30,y+5),(43,y)],4.5)
    rope_line(c,[(43,46),(54,62),(50,88)],3.6);return c.finish()
def guind_final(f=0):
    sw=math.sin(f/6*math.tau)*6
    c=new(210,250)
    cyl(c,26,42,40,246,'a',2);plank(c,14,226,40,20,'b',4);plank(c,18,34,32,12,'b',5)
    plank(c,2,28,170,16,'a',7)
    c.put(c.mask('line',[(40,100),(116,30)],9),c.wood('a',False,9),height=.9,bevel=4*K*.9,rim=1)
    bolt(c,114,36);bolt(c,40,100);bolt(c,164,36)
    c.put(c.mask('ell',160,38,7,7),c.metal(tone=(120,128,144)),height=1.3,bevel=5,rim=1)
    rope_line(c,[(160,40),(160+sw*.5,100)],3.6);rope_line(c,[(160,44),(140+sw,134)],2.8);rope_line(c,[(160,44),(184+sw,134)],2.8)
    box(c,134+sw,114,52,48,9,-8,5,t=7)
    return c.finish()
def barraca():
    c=new(150,140)
    for x in(18,124):cyl(c,x-4,x+4,50,136,'b',x)
    # balcão
    plank(c,14,92,122,10,'a',5);plank(c,18,102,114,30,'b',6,vert=True)
    for x in(40,66,92,114):bolt(c,x,118,1.8)
    c.put(c.mask('rect',26,84,98,10,r=3),(236,226,204),height=.5,bevel=3)
    for x,cl in((34,(110,150,186)),(60,(132,168,198)),(86,(98,138,176))):
        c.put(c.mask('ell',x+10,89,11,4.4),np.array(cl)*1.0,height=.9,bevel=4,rim=1);c.put(c.mask('ell',x+16,88,1.2,1.2),(250,246,230),height=1.1)
    # toldo: triângulo listrado
    apex=(75,16);L=(2,54);R=(148,54);n=8
    for i in range(n):
        x0=L[0]+(R[0]-L[0])*i/n;x1=L[0]+(R[0]-L[0])*(i+1)/n
        ton=RED if i%2==0 else CREAM
        m=c.mask('poly',[apex,(x0,54),(x1,54)]);c.put(m,fab(c,ton,i+3),height=.95,bevel=3,rim=1)
    # franja ondulada
    for i in range(8):
        x0=6+i*17.8;ton=RED if i%2==0 else CREAM
        pts=[(x0,52),(x0+17.8,52),(x0+17.8,70)]+[(x0+17.8-17.8*t/8,70+7*math.sin(t/8*math.pi)) for t in range(1,9)]+[(x0,70)]
        c.put(c.mask('poly',pts),fab(c,ton,i+20),height=1.0,bevel=3,rim=1)
    return c.finish()
def cabana():
    c=new(280,250)
    for x in(34,226):cyl(c,x-7,x+7,170,246,'c',x)
    # parede
    for k in range(9):plank(c,30,100+k*14.2,220,14.2,('a','b','a')[k%3],k+2,bevel=1.8)
    cyl(c,24,36,96,232,'b',5);cyl(c,244,256,96,232,'b',6)
    # janelas com luz
    for x in(58,178):
        plank(c,x-4,124,52,52,'c',x);c.put(c.mask('rect',x,128,44,44),ramp(np.clip(.4+.6*(c.Y/K-128)/44,0,1),[(0,(255,236,170)),(1,(255,160,40))]),height=.4,bevel=2,emit=(70,46,10))
        for m in(c.mask('rect',x+21,128,3,44),c.mask('rect',x,148,44,3)):c.put(m,(70,42,20),height=1.0,bevel=1.5)
    # porta
    c.put(c.mask('rect',112,152,56,74,r=10),c.wood('c',True,8)*.85,height=.7,bevel=4*K)
    c.put(c.mask('rect',139,152,2.2,74),(26,12,5),height=.2)
    # telhado: fileiras de telhas
    for k in range(8):
        y0=20+k*11;yb=y0+11;hw=lambda y:(y-14)*1.36+6
        xl,xr=140-hw(y0),140+hw(yb)
        pts=[(140-hw(y0),y0),(140+hw(y0),y0),(140+hw(yb)+1,yb),(140-hw(yb)-1,yb)]
        c.put(c.mask('poly',pts),c.wood('a' if k%2 else 'b',False,k+30)*(1.0-.05*k%2),height=.7+.04*k,bevel=2.2*K,rim=1)
        for j in range(int((xr-xl)/22)):
            sx=xl+j*22+(k%2)*11;c.put(c.mask('line',[(sx,y0+1),(sx,yb)],1),(40,18,8),height=.1)
    c.put(c.mask('poly',[(8,108),(272,108),(264,98),(16,98)]),c.wood('b',False,77)*.9,height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('poly',[(112,98),(168,98),(168,118),(154,124),(140,118),(126,124),(112,118)]),fab(c,RED,9),height=1.0,bevel=3,rim=1)
    rope_line(c,[(34,176),(70,188),(110,176)],3)
    return c.finish()
def farol(f=0):
    c=new(150,360);Y,X=c.Y/K,c.X/K
    hwid=lambda y:np.interp(y,[88,350],[25,41])
    cx=75;u=np.clip((X-cx)/hwid(Y),-1,1)
    body=gf(((np.abs(X-cx)<hwid(Y))&(Y>88)&(Y<350)).astype(float),.6)
    band=((Y-110)//52).astype(int)%2==0;band=band&(Y>=110)
    base=np.where(band[...,None],fab(c,RED,3,18),fab(c,CREAM,4,18))
    base=base*np.clip(.55+.6*(-u*.5+.5),0,1.2)[...,None]
    c.put(body,base,height=np.sqrt(np.clip(1-u**2,0,1))*1.0,bevel=0,rim=1)
    c.put(c.mask('rect',38,340,74,16,r=2),c.wood('b',False,9),height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('rect',64,300,22,50,r=11),(60,34,18),height=.6,bevel=5*K)
    c.put(c.mask('poly',[(44,88),(106,88),(112,76),(38,76)]),c.metal(tone=(70,78,92)),height=1.2,bevel=3*K,rim=1)
    p=[0,.5,1,.5][f%4]
    c.put(c.mask('rect',52,36,46,40),ramp(np.clip(.4+.6*(c.Y/K-36)/40,0,1),[(0,(255,248,200)),(1,(255,190,70))]),height=.5,bevel=3,emit=(60+40*p,50+30*p,10))
    for m in(c.mask('rect',74,36,3,40),c.mask('rect',52,54,46,3)):c.put(m,(50,56,70),height=1.2,bevel=1.5)
    c.put(c.mask('poly',[(44,38),(75,8),(106,38)]),fab(c,RED,5,20),height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('ell',75,8,4,4),(60,66,80),height=1.3,bevel=6)
    im=c.finish(noshadow=False)
    g=np.zeros((c.h,c.w));g[int(56*K),int(75*K)]=1;g=gf(g,26*K/2);g=g/g.max()*(.4+.25*p)
    halo=np.zeros((c.h,c.w,4));halo[...,:3]=(255,226,120);halo[...,3]=g*255*(1-np.clip(c.A,0,1))
    Hh=Image.fromarray(halo.astype(np.uint8),'RGBA');Hh.alpha_composite(im);return Hh
def checkpoint(f=0):
    c=new(80,130);cyl(c,19,29,22,126,'b',2);plank(c,10,14,28,10,'a',5);bolt(c,24,46);bolt(c,24,100)
    w=math.sin(f/4*math.tau)*3;pts=[(29,28)]+[(29+i*5.2,28+ (2*math.sin(i*.6+f/4*6.28)+ i*.2)) for i in range(1,10)]+[(76,30+w)]+[(70-i*4.6,52+w*.6+1.5*math.sin(i*.7+f)) for i in range(0,10)]+[(29,54)]
    c.put(c.mask('poly',pts),fab(c,BLUE,3,8),height=1.0,bevel=3,rim=1)
    c.put(c.mask('line',[(52,33),(52,48)],2),(244,240,224),height=1.2,bevel=1.5);c.put(c.mask('line',[(46,38),(58,38)],2),(244,240,224),height=1.2,bevel=1.5)
    c.put(c.mask('line',[(45,44),(52,51),(59,44)],2),(244,240,224),height=1.2,bevel=1.5)
    return c.finish()
def moeda(f=0):
    c=new(44,44);k=abs(math.cos(f/8*math.tau));rx=max(3,17*k)
    m=c.mask('ell',22,22,rx,17)
    d=ndi.distance_transform_edt(m>.5);gold=ramp(np.clip(.35+.55*np.clip(1-((c.X/K-22)/max(rx,1)*.6+(c.Y/K-22)/17*.6+.5)/1.4,0,1)+.1*fbm(c.h,c.w,f+3,4,2),0,1),[(0,(150,84,20)),(.5,(246,176,36)),(1,(255,246,170))])
    c.put(m,gold,height=1.0,bevel=5,rim=1)
    ring=np.clip(c.mask('ell',22,22,rx*.74,12.6)-c.mask('ell',22,22,rx*.62,10.6),0,1);c.put(ring,(210,130,24),height=1.2,bevel=1.5)
    if k>.35:
        st=[(0,-8),(2.4,-2.5),(8,-2.5),(3.5,1.5),(5,7.5),(0,4),(-5,7.5),(-3.5,1.5),(-8,-2.5),(-2.4,-2.5)]
        c.put(c.mask('poly',[(22+x*k,22+y) for x,y in st]),(255,240,160),height=1.5,bevel=2,emit=(30,24,0))
    im=c.finish(shadow=0,noshadow=True);return im
def diamante(f=0):
    c=new(56,64);p=.5+.5*math.sin(f/6*math.tau);cx,cy=28,34
    P=lambda x,y:(cx+x,cy+y)
    F=[([P(0,-24),P(18,-8),P(7,-8)],(236,252,255)),([P(0,-24),P(-18,-8),P(-7,-8)],(150,222,255)),([P(-7,-8),P(7,-8),P(0,22)],(76,182,255)),([P(7,-8),P(18,-8),P(0,22)],(34,104,226)),([P(-18,-8),P(-7,-8),P(0,22)],(110,200,255))]
    for pts,col in F:c.put(c.mask('poly',pts),np.array(col)*(.9+.2*fbm(c.h,c.w,5,6,2))[...,None],height=1.0,bevel=1.5,rim=1,emit=np.array(col)*.12*p)
    im=c.finish(noshadow=True)
    g=np.zeros((c.h,c.w));g[int(34*K),int(28*K)]=1;g=gf(g,14*K/2);g=g/g.max()*(.35+.3*p)
    halo=np.zeros((c.h,c.w,4));halo[...,:3]=(90,200,255);halo[...,3]=g*255*(1-np.clip(c.A,0,1))
    H=Image.fromarray(halo.astype(np.uint8),'RGBA');H.alpha_composite(im);return H
def pedra():
    c=new(90,60);nz=fbm(c.h,c.w,8,14,3)
    m=gf((((((c.X/K-45)/41)**2+((c.Y/K-37)/23)**2)+(nz-.5)*.35)<1).astype(float),.8)
    d=ndi.distance_transform_edt(m>.5)
    n2=fbm(c.h,c.w,9,22,3);n3=fbm(c.h,c.w,13,5,2)
    fac=np.floor(n2*5)/5
    col=ramp(np.clip(.35+.55*fac+.1*n3+.12*np.clip(1-(c.Y/K)/55,0,1),0,1),[(0,(62,62,66)),(.5,(138,134,126)),(1,(214,210,200))])
    c.put(m,col,height=(np.clip(d/24,0,1)**.7)*1.0+fac*.25,bevel=0,rim=1)
    c.put(c.mask('ell',66,50,13,4.4),fab(c,[(0,(40,90,36)),(.5,(88,160,66)),(1,(170,220,110))],5,5),height=1.0,bevel=3,rim=1)
    c.put(c.mask('ell',20,52,8,3),fab(c,[(0,(40,90,36)),(.5,(88,160,66)),(1,(170,220,110))],6,5),height=1.0,bevel=3,rim=1)
    return c.finish()
def caixa_p():
    c=new(64,64);box(c,2,14,48,46,10,-9,9,t=7);return c.finish()
ITEMS={'caixa_p':caixa_p,'caixa':caixa,'barril':barril,'pilha_caixas':pilha,'corda_rolo':rolo_corda,'ancora':ancora,'poste_pier':poste_pier,'guindaste':guind_final,'barraca':barraca,'cabana':cabana,'pedra':pedra,
 'lampiao':lambda f=0:lampiao_img([0,1,-.5,.8][f]),'farol':farol,'checkpoint':checkpoint,'moeda':moeda,'diamante':diamante}
