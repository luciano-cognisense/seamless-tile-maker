from PIL import ImageFilter
from items3 import *
import items2,cv
def comp(base,im,x,y):
    base.alpha_composite(im,(int(x*K),int(y*K)));return base
def night(on=True):cv.NIGHT[0]=(.74,.80,1.0) if on else None
NAVY=[(0,(10,12,30)),(.5,(30,38,78)),(1,(66,80,140))]
SAIL=[(0,(8,10,24)),(.5,(20,26,56)),(1,(50,62,112))]
BONE=(236,230,212)
def sack():
    c=new(70,80)
    pts=[]
    import math
    def bez(p0,p1,p2,p3,n=14):
        return [tuple((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(p1)+3*(1-t)*t*t*np.array(p2)+t**3*np.array(p3)) for t in np.linspace(0,1,n)]
    pts=bez((14,72),(2,56),(6,30),(22,22))+[(18,10)]+bez((18,10),(30,3),(40,3),(52,10),8)+[(48,22)]+bez((48,22),(64,30),(68,56),(56,72))+[(14,72)]
    m=c.mask('poly',pts);d=ndi.distance_transform_edt(m>.5)
    nz=fbm(c.h,c.w,3,8,3);weave=.5+.5*np.sin(c.X*.9)*np.sin(c.Y*.9)
    col=ramp(np.clip(.45+.3*nz+.1*weave+.15*np.clip(1-(c.X/K-24)/30,0,1),0,1),[(0,(110,84,48)),(.5,(190,156,104)),(1,(236,214,164))])
    c.put(m,col,height=np.clip(d/26,0,1)**.6*1.0+.3*nz,bevel=0,rim=1)
    c.put(c.mask('line',[(19,23),(35,29),(51,23)],3.4),(120,80,36),height=1.4,bevel=3,rim=1)
    for dx in(-1,1):c.put(c.mask('line',[(35,28),(35+dx*5,40)],1.8),(120,80,36),height=1.3,bevel=1.5)
    c.put(c.mask('ell',35,52,10,8),(60,40,24),height=1.05,bevel=2)
    c.put(c.mask('line',[(30,52),(40,52)],2.2),(232,208,150),height=1.2,bevel=1)
    return c.finish()
def bau(f=0):
    c=new(90,70)
    c.put(c.mask('rect',10,34,70,30,r=2),c.wood('c',True,4)*1.0,height=.9,bevel=3*K,rim=1)
    lid=[(10,36),(12,24),(22,14),(45,10),(68,14),(78,24),(80,36)]
    c.put(c.mask('poly',lid),c.wood('b',False,7),height=1.1,bevel=7*K,rim=1)
    iron=lambda:c.metal(tone=(92,98,114))
    for x in(16,64):
        c.put(c.mask('rect',x,12,8,52),iron(),height=1.3,bevel=2.4*K,rim=1)
    c.put(c.mask('rect',8,34,74,5,r=1),iron(),height=1.4,bevel=2*K,rim=1)
    gold=ramp(np.clip(.4+.5*fbm(c.h,c.w,3,4,2),0,1),[(0,(170,100,20)),(.5,(250,190,50)),(1,(255,248,180))])
    c.put(c.mask('rect',38,30,14,16,r=3),gold,height=1.5,bevel=3*K,rim=1,emit=(24,16,0))
    c.put(c.mask('ell',45,38,2.4,2.4),(70,40,10),height=.8)
    for x,y in((20,50),(70,50),(20,24),(70,24)):c.put(c.mask('ell',x,y,1.6,1.6),(190,196,210),height=1.6,bevel=2)
    im=c.finish()
    if f:
        s=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(s)
        for (x,y,r) in((72,16,9),(24,18,6)):
            X=x*K;Y=y*K;R=r*K;d.polygon([(X,Y-R),(X+R*.18,Y-R*.18),(X+R,Y),(X+R*.18,Y+R*.18),(X,Y+R),(X-R*.18,Y+R*.18),(X-R,Y),(X-R*.18,Y-R*.18)],fill=(255,240,170,255))
        g=s.filter(ImageFilter.GaussianBlur(6));g.alpha_composite(s);im.alpha_composite(g)
    return im
def pilha_pano():
    c=new(130,120);box(c,8,60,56,50,10,-9,21,t=7);box(c,66,60,56,50,10,-9,22,t=7);box(c,30,10,58,50,12,-10,23,t=7)
    pano=c.mask('poly',[(x,y) for x,y in[(28,14),(60,6),(92,12),(96,28),(86,26),(78,40),(68,28),(60,38),(48,28),(40,36),(34,26),(28,30)]])
    nz=fbm(c.h,c.w,3,10,3);col=ramp(np.clip(.4+.25*np.sin(c.X*.05+nz*5)+.35*nz,0,1),[(0,(70,18,24)),(.5,(150,44,48)),(1,(224,110,100))])
    c.put(pano,col,height=1.1+nz*.3,bevel=2,rim=1);return c.finish()
def poste_luz(f=0):
    c=new(90,190)
    cyl(c,34,46,56,186,'b',2);plank(c,26,176,28,10,'a',7)
    c.put(c.mask('poly',[(34,70),(46,70),(50,60),(30,60)]),c.metal(tone=(70,74,88)),height=1.1,bevel=2*K,rim=1)
    c.put(c.mask('line',[(40,64),(40,44),(56,34),(68,34)],3.2),c.metal(tone=(60,64,78)),height=1.2,bevel=3,rim=1)
    base=c.finish()
    lamp=lampiao_img([0,1,-.5,.8][f%4]);comp(base,lamp,68-25,34-4)
    return base
def lampiao_g(f=0):
    c=new(70,100)
    c.put(c.mask('rect',4,6,10,34,r=2),c.wood('c',True,3),height=.9,bevel=3*K,rim=1)
    c.put(c.mask('line',[(10,18),(28,14),(40,14),(40,22)],2.8),c.metal(tone=(60,64,78)),height=1.2,bevel=3,rim=1)
    base=c.finish();lamp=lampiao_img([0,1,-.5,.8][f%4]);comp(base,lamp,40-25,18-2);return base
def bandeira_pirata(f=0):
    c=new(90,150);cyl(c,12,20,12,146,'b',4);c.put(c.mask('ell',16,12,6,6),c.wood('a',False,4)*1.1,height=1.1,bevel=5,rim=1)
    w=math.sin(f/4*math.tau)*3
    top=[(20+i*6.2,14+2*math.sin(i*.7+f*1.6)+w*i/10*.5) for i in range(11)]
    bot=[(82-i*6.2,60+2*math.sin(i*.7+f*1.6+1)+w*(10-i)/10*.4) for i in range(11)]
    c.put(c.mask('poly',top+bot),fab(c,[(0,(6,8,20)),(.5,(22,26,52)),(1,(58,66,110))],5,8),height=1.0,bevel=2.4,rim=1)
    cx,cy=51,32+w*.3
    c.put(c.mask('ell',cx,cy,7.5,7),BONE,height=1.4,bevel=3);c.put(c.mask('rect',cx-4.5,cy+4,9,6,r=1.5),BONE,height=1.4,bevel=1.5)
    for ex in(-3,3):c.put(c.mask('ell',cx+ex,cy,1.8,2.2),(10,12,24),height=1.2)
    for a in(((cx-12,cy+10),(cx+12,cy+19)),((cx+12,cy+10),(cx-12,cy+19))):c.put(c.mask('line',list(a),2.4),BONE,height=1.4,bevel=1.5)
    return c.finish()
def canhao():
    c=new(120,80)
    # carreta
    c.put(c.mask('poly',[(20,54),(98,54),(104,66),(16,66)]),c.wood('b',False,3),height=1.0,bevel=3*K,rim=1)
    # cano (cilindro inclinado leve)
    pts=[(14,38),(98,30),(108,33),(108,52),(98,55),(14,54)]
    m=c.mask('poly',pts);v=np.clip((c.Y/K-(42-(c.X/K-14)*.09))/12,-1,1)
    u=v;H=np.sqrt(np.clip(1-u**2,0,1))
    col=ramp(np.clip(.28+.5*(-u*.5+.5)+.2*fbm(c.h,c.w,4,6,2),0,1),[(0,(14,16,22)),(.5,(62,68,84)),(1,(176,186,206))])
    c.put(m,col,height=H*1.2,bevel=0,rim=1)
    for x in(40,70):c.put(c.mask('rect',x,29,5,27),c.metal(tone=(90,96,110)),height=1.4,bevel=2*K,rim=1)
    c.put(c.mask('ell',108,42,3,9),(6,6,10),height=.3)
    c.put(c.mask('ell',14,46,5,9),col.mean(axis=(0,1))*np.array([1,1,1.0]),height=1.3,bevel=4,rim=1)
    for x in(34,86):
        c.put(c.mask('ell',x,68,10,10),c.wood('a',False,x),height=1.0,bevel=4*K,rim=1)
        c.put(c.mask('ell',x,68,4.2,4.2),(40,44,56),height=1.4,bevel=3)
        for a in range(4):
            q=a*math.pi/4;c.put(c.mask('line',[(x-8*math.cos(q),68-8*math.sin(q)),(x+8*math.cos(q),68+8*math.sin(q))],1.4),c.wood('c',False,a),height=1.15,bevel=1)
    return c.finish()
def cabeco():
    c=new(60,70)
    m=c.mask('poly',[(14,64),(18,34),(42,34),(46,64)]);u=np.clip((c.X/K-30)/16,-1,1)
    iron=ramp(np.clip(.3+.5*(-u*.5+.5)+.15*fbm(c.h,c.w,3,5,2),0,1),[(0,(10,12,18)),(.5,(58,64,80)),(1,(180,190,212))])
    c.put(m,iron,height=np.sqrt(np.clip(1-u**2,0,1))*1.0,bevel=0,rim=1)
    c.put(c.mask('ell',30,32,19,8),c.metal(tone=(120,128,148)),height=1.3,bevel=5*K,rim=1)
    c.put(c.mask('ell',30,30,13,4),(150,158,176),height=1.5,bevel=3)
    c.put(c.mask('rect',10,60,40,6,r=2),c.metal(tone=(60,66,80)),height=1.0,bevel=2*K,rim=1)
    rope_line(c,[(16,46),(30,52),(44,46)],4.6);rope_line(c,[(16,52),(30,58),(44,52)],4.6);rope_line(c,[(44,50),(56,60)],3.4)
    return c.finish()
def barraca_n():
    items2.RED=[(0,(14,22,60)),(.5,(34,56,128)),(1,(80,112,200))];items2.CREAM=[(0,(150,118,64)),(.5,(226,190,110)),(1,(255,236,170))]
    im=items2.barraca();items2.RED=RED;items2.CREAM=CREAM
    return im
def brick(c,x0,y0,w,h,bw=40,bh=22,tone=((22,26,44),(52,60,92),(96,108,148)),seed=5):
    Y=c.Y/K;X=c.X/K;m=c.mask('rect',x0,y0,w,h)
    row=np.floor((Y-y0)/bh).astype(int);off=(row%2)*bw/2;colx=np.floor((X-x0+off)/bw).astype(int)
    r=np.random.default_rng(seed);tab=r.random((200,200))
    rid=tab[np.clip(row,0,199),np.clip(colx+50,0,199)]
    fx=((X-x0+off)%bw)/bw;fy=((Y-y0)%bh)/bh
    ed=np.minimum(np.minimum(fx,1-fx)*bw,np.minimum(fy,1-fy)*bh);mort=ed<1.6
    bev=np.clip(ed/5,0,1);H=np.sqrt(1-(1-bev)**2)
    nz=fbm(c.h,c.w,seed,8,3)
    v=np.clip(.35+.45*rid+.25*nz-.1*(Y-y0)/h,0,1)
    col=ramp(v,[(0,tone[0]),(.5,tone[1]),(1,tone[2])]);col[mort]=(14,16,26)
    c.put(m,col,height=np.where(mort,0,H)*.8+.1,bevel=0,rim=1)
def window(c,x,y,w,h,seed=1):
    c.put(c.mask('rect',x-3,y-3,w+6,h+6,r=2),c.wood('c',False,seed),height=1.0,bevel=2*K,rim=1)
    c.put(c.mask('rect',x,y,w,h),ramp(np.clip((c.Y/K-y)/h*.8+.1,0,1),[(0,(255,238,170)),(1,(255,150,40))]),height=.4,bevel=2,emit=(70,44,10))
    c.put(c.mask('rect',x+w/2-1.5,y,3,h),(60,36,18),height=1.1,bevel=1.5);c.put(c.mask('rect',x,y+h/2-1.5,w,3),(60,36,18),height=1.1,bevel=1.5)
def armazem():
    c=new(260,300)
    brick(c,24,76,212,220,seed=7)
    # telhado
    for k in range(8):
        y0=22+k*9.5;yb=y0+9.5;hw=lambda y:(y-12)*1.45+4
        pts=[(130-hw(y0),y0),(130+hw(y0),y0),(130+hw(yb)+1,yb),(130-hw(yb)-1,yb)]
        c.put(c.mask('poly',pts),ramp(np.full(c.Y.shape,.35+.25*(k%2))+.1*fbm(c.h,c.w,k,6,2),[(0,(40,14,16)),(.5,(98,40,38)),(1,(150,76,64))]),height=.7+.04*k,bevel=2.4*K,rim=1)
    c.put(c.mask('poly',[(6,82),(254,82),(246,72),(14,72)]),c.wood('c',False,77),height=1.0,bevel=3*K,rim=1)
    for x,y in((52,108),(118,108),(180,108)):window(c,x,y,28,34,x+y)
    c.put(c.mask('rect',92,222,76,74,r=12),c.wood('c',True,8)*.8,height=.7,bevel=5*K)
    c.put(c.mask('rect',129,222,2.4,74),(14,8,4),height=.2)
    for y in(236,262):c.put(c.mask('rect',92,y,76,5),c.metal(tone=(80,84,98)),height=1.2,bevel=2*K)
    c.put(c.mask('ell',130,44,9,9),BONE,height=1.3,bevel=4,rim=1)
    for ex in(-3,3):c.put(c.mask('ell',130+ex,43,2,2.4),(30,16,18),height=1.0)
    base=c.finish()
    comp(base,lampiao_img(0),64-25,172);comp(base,lampiao_img(.6),196-25,172);return base
def galeao(f=0):
    c=new(400,340);b=math.sin(f/4*math.tau)*3
    # mastros
    for x,h in((110,250),(200,290),(290,240)):cyl(c,x-5,x+5,300-h,238,'b',x)
    # velas
    for x,w,y,hh in((110,92,64,108),(200,116,34,140),(290,88,70,100)):
        top=[(x-w/2+i*w/8,y+4*math.sin(i*.8)) for i in range(9)]
        bot=[(x+w/2-6-i*(w-12)/8,y+hh-8*math.sin(i/8*math.pi)+b*.4*math.sin(i)) for i in range(9)]
        c.put(c.mask('poly',top+bot),fab(c,SAIL,int(x),9),height=1.0,bevel=3.4,rim=1)
        cyl(c,x-w/2-4,x+w/2+4,y-4,y+3,'a',x+1,vert=False)
        for yy in(y+hh*.35,y+hh*.7):c.put(c.mask('line',[(x-w/2+6,yy),(x+w/2-6,yy+2)],1.0),(8,10,22),height=.2)
    c.put(c.mask('ell',200,92,14,12),BONE,height=1.4,bevel=5,rim=1);c.put(c.mask('rect',194,98,12,8,r=2),BONE,height=1.4,bevel=2)
    for ex in(-4,4):c.put(c.mask('ell',200+ex,91,3.4,3.8),(10,12,26),height=1.2)
    for a in(((178,110),(222,128)),((222,110),(178,128))):c.put(c.mask('line',list(a),3),BONE,height=1.4,bevel=1.8)
    # casco
    hull=[(18,236)]+[(18+(i/20)*364,236) for i in range(1,20)]+[(382,236),(366,262),(340,300),(300,314)]+[(300-i*10,314+4*math.sin(i/12*math.pi)) for i in range(1,21)]+[(100,314),(60,300),(34,262)]
    hm=c.mask('poly',hull)
    c.put(hm,c.wood('c',False,12,sc=1.4),height=.9,bevel=6*K,rim=1)
    for y in(252,270,288,304):c.put(c.mask('line',[(30+(y-236)*.35,y),(370-(y-236)*.35,y)],1.3),(10,6,2),height=.15)
    c.put(c.mask('poly',[(14,226),(386,226),(382,238),(18,238)]),c.wood('a',False,31),height=1.2,bevel=3*K,rim=1)
    for i in range(6):
        x=72+i*52
        c.put(c.mask('rect',x-9,255,18,16,r=2),(8,8,12),height=.2)
        c.put(c.mask('ell',x,263,6,5),(255,176,64),height=.3,emit=(90,50,8))
    # castelo de popa
    c.put(c.mask('rect',330,190,56,40,r=2),c.wood('b',True,5),height=1.0,bevel=3*K,rim=1)
    for x in(340,362):window(c,x,198,14,16,x)
    c.put(c.mask('line',[(380,196),(396,170)],2.4),(6,8,16),height=.4)
    c.put(c.mask('line',[(18,232),(-4,208)],5),c.wood('a',False,9),height=1.0,bevel=4,rim=1)
    for x in range(40,320,40):c.put(c.mask('rect',x,214,3,14),c.wood('a',True,x),height=1.0,bevel=1.5)
    rope_line(c,[(110,60),(200,34),(290,70)],1.6);rope_line(c,[(20,226),(110,60)],1.6);rope_line(c,[(290,70),(366,226)],1.6)
    im=c.finish()
    sh=Image.new('RGBA',im.size,(0,0,0,0));sh.alpha_composite(im,(0,int(b*K)));return sh
def vela_negra(f=0):
    c=new(160,200);w=math.sin(f/6*math.tau)*4
    cyl(c,8,152,4,14,'b',3,vert=False)
    top=[(14+i*13.2,14+3*math.sin(i*.8)) for i in range(11)]
    bot=[(146-i*12.6+w*.6*math.sin(i/10*math.pi),150+w+14*math.sin(i/10*math.pi)*(-1)+ (24 if 0<i<10 else 0)) for i in range(11)]
    c.put(c.mask('poly',top+bot),fab(c,SAIL,4,9),height=1.0,bevel=3.6,rim=1)
    cx,cy=80+w*.4,88
    c.put(c.mask('ell',cx,cy-10,20,18),BONE,height=1.4,bevel=6,rim=1);c.put(c.mask('rect',cx-12,cy+2,24,12,r=3),BONE,height=1.4,bevel=3)
    for ex in(-8,8):c.put(c.mask('ell',cx+ex,cy-10,5,5.6),(10,12,26),height=1.2)
    for a in(((cx-28,cy+22),(cx+28,cy+36)),((cx+28,cy+22),(cx-28,cy+36))):c.put(c.mask('line',list(a),5),BONE,height=1.4,bevel=2)
    return c.finish()
ITEMS4={'saco':sack,'bau':bau,'pilha_pano':pilha_pano,'poste_luz':poste_luz,'lampiao_g':lampiao_g,'bandeira_pirata':bandeira_pirata,'canhao':canhao,'cabeco':cabeco,'barraca_n':barraca_n,'armazem':armazem,'galeao':galeao,'vela_negra':vela_negra}
ANIM4={'bau':2,'poste_luz':4,'lampiao_g':4,'bandeira_pirata':4,'galeao':4,'vela_negra':6}
