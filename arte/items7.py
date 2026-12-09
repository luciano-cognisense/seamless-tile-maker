from items6 import *
SNOW=[(0,(188,212,240)),(.45,(232,244,255)),(1,(255,255,255))]
ICE=[(0,(40,110,170)),(.5,(120,196,238)),(1,(236,252,255))]
def snowcap(c,pts,seed=1,t=3):
    c.put(c.mask('poly',pts),fab(c,SNOW,seed,6),height=1.2,bevel=t*K,rim=1)
def pinheiro_neve():
    c=new(120,200)
    cyl(c,52,68,150,196,'b',3)
    for i,(w,y) in enumerate(((54,150),(46,118),(38,88),(28,60),(18,36))):
        c.put(c.mask('poly',[(60-w,y),(60+w,y),(60,y-38)]),fab(c,[(0,(18,56,48)),(.5,(34,96,70)),(1,(70,150,100))],i+3,8),height=1.0,bevel=4*K,rim=1)
        snowcap(c,[(60-w*.8,y-6),(60+w*.8,y-6),(60+w*.25,y-28),(60,y-38),(60-w*.25,y-28)],i,2.4)
    return c.finish()
def boneco_neve():
    c=new(90,110)
    for x,y,r,s in((45,88,22,1),(45,56,16,2),(45,32,12,3)):
        c.put(c.mask('ell',x,y,r,r),fab(c,SNOW,s,6),height=1.0,bevel=r*K*.8,rim=1)
    for dx in(-4,4):c.put(c.mask('ell',45+dx,30,1.6,1.8),(20,24,36),height=1.4)
    c.put(c.mask('poly',[(45,34),(62,37),(45,38)]),(240,130,40),height=1.5,bevel=1.5)
    for y in(52,62,72):c.put(c.mask('ell',45,y,2,2),(30,34,44),height=1.5)
    for s in(-1,1):c.put(c.mask('line',[(45+s*14,52),(45+s*36,40),(45+s*40,34)],2.2),(90,56,30),height=1.3,bevel=1.5,rim=1)
    c.put(c.mask('rect',32,16,26,5,r=1),(40,44,70),height=1.3,bevel=1.5);c.put(c.mask('rect',36,2,18,16,r=2),(40,44,70),height=1.3,bevel=2*K,rim=1)
    c.put(c.mask('rect',34,44,22,6,r=2),(200,40,50),height=1.5,bevel=2*K,rim=1)
    return c.finish()
def iglu():
    c=new(150,100)
    m=c.mask('poly',[(8,92)]+[(75-67*math.cos(t),92-78*math.sin(t)) for t in np.linspace(0,math.pi,24)][::1]+[(142,92)])
    m=np.clip(c.mask('ell',75,92,67,80)*(c.Y<92*K),0,1)
    c.put(m,fab(c,SNOW,3,6),height=1.0,bevel=0,rim=1)
    H=np.sqrt(np.clip(1-((c.X/K-75)/67)**2-((c.Y/K-92)/80)**2,0,1));c.H=np.where(c.A>.5,H*1.0,c.H)
    for r in range(5):
        y=88-r*15
        c.put(c.mask('line',[(75-67*math.sqrt(max(0,1-((92-y)/80)**2)),y),(75+67*math.sqrt(max(0,1-((92-y)/80)**2)),y)],1),(130,160,200),height=.1)
    c.put(c.mask('rect',58,60,34,32,r=15),(30,50,86),height=.2,bevel=4*K)
    c.put(c.mask('rect',50,84,50,10,r=3),fab(c,SNOW,4,6),height=1.3,bevel=4*K,rim=1)
    return c.finish()
def treno():
    c=new(140,70)
    for y in(56,64):c.put(c.mask('line',[(10,y),(118,y),(134,y-14)],3.4),c.metal(tone=(110,118,134)),height=1.2,bevel=3,rim=1)
    c.put(c.mask('poly',[(20,22),(120,22),(112,52),(28,52)]),c.wood('a',False,5),height=1.0,bevel=4*K,rim=1)
    for x in(44,70,96):c.put(c.mask('rect',x,22,4,30),c.wood('c',True,x),height=1.1,bevel=1.5)
    for x in(36,104):c.put(c.mask('rect',x,50,6,12),c.wood('b',True,x),height=1.0,bevel=2)
    c.put(c.mask('ell',60,22,30,6),fab(c,SNOW,3,6),height=1.2,bevel=4*K,rim=1)
    return c.finish()
def pingentes():
    c=new(120,90)
    c.put(c.mask('rect',0,0,120,10,r=2),fab(c,SNOW,2,6),height=1.2,bevel=3*K,rim=1)
    for x,h in((10,40),(24,62),(40,34),(56,78),(72,46),(88,66),(104,30)):
        w=6+h*.06
        c.put(c.mask('poly',[(x-w,6),(x+w,6),(x,6+h)]),ramp(np.clip(.4+.5*(1-(c.Y/K-6)/h)+.1*fbm(c.h,c.w,int(x),4,2),0,1),ICE),height=1.1,bevel=w*K*.5,rim=1)
    return c.finish()
def cristal_gelo():
    c=new(90,90)
    for x,h,w,s in((20,50,12,1),(40,76,16,2),(62,60,13,3),(76,36,9,4)):
        fa=[(x-w,86),(x-w*.7,86-h*.78),(x,86-h),(x+w*.7,86-h*.78),(x+w,86)]
        c.put(c.mask('poly',fa),ramp(np.clip(.35+.55*np.clip((c.X/K-(x-w))/(2*w),0,1)+.1*fbm(c.h,c.w,s,5,2),0,1),ICE),height=1.1,bevel=w*K*.5,rim=1,emit=(8,20,34))
        c.put(c.mask('poly',[(x-w*.2,86),(x-w*.15,86-h*.7),(x+w*.1,86-h*.85),(x+w*.05,86)]),(240,252,255),height=1.4,bevel=1.5)
    return c.finish()
def cabana_neve():
    c=new(240,190)
    for k in range(7):
        y=84+k*15;cyl(c,28,212,y,y+15,'b' if k%2 else 'c',k+3,vert=False)
        for x in(28,212):c.put(c.mask('ell',x,y+7.5,8,7.5),c.wood('a',False,k)*1.1,height=1.2,bevel=3*K,rim=1)
    for k in range(5):
        y0=34+k*10;yb=y0+10;hw=lambda y:(y-26)*1.3+6
        c.put(c.mask('poly',[(120-hw(y0),y0),(120+hw(y0),y0),(120+hw(yb)+1,yb),(120-hw(yb)-1,yb)]),c.wood('b',False,k+50),height=.7,bevel=2*K,rim=1)
    snowcap(c,[(120,18),(120+68,86),(120+78,92),(120-78,92),(120-68,86)],3,4)
    c.put(c.mask('rect',168,34,16,34,r=1),(110,106,112),height=1.1,bevel=3*K,rim=1);snowcap(c,[(166,32),(186,32),(184,26),(168,26)],2,2)
    window(c,56,116,32,32,4);window(c,152,116,32,32,5)
    c.put(c.mask('rect',100,134,42,56,r=8),c.wood('c',True,8)*.85,height=.7,bevel=4*K)
    return c.finish()
def fogueira(f=0):
    c=new(70,80)
    for a in(-.5,.5):c.put(c.mask('line',[(35-26*math.cos(a),66+10*math.sin(a)),(35+26*math.cos(a),66-10*math.sin(a))],7),c.wood('b',False,3),height=1.1,bevel=3*K,rim=1)
    for x in(18,28,42,52):c.put(c.mask('ell',x,66,7,5),(90,96,110),height=1.2,bevel=3*K,rim=1)
    base=c.finish()
    fl=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(fl);r=np.random.default_rng(f+3)
    for i,(w,h,col) in enumerate(((20,50,(230,70,20,230)),(14,40,(255,150,30,235)),(8,28,(255,230,120,245)))):
        hh=h*(1+.15*math.sin(f*1.1+i))*K;ww=w*K;x=35*K+math.sin(f*.9+i)*3*K;y=62*K
        d.polygon([(x-ww/2,y),(x-ww*.3,y-hh*.5),(x+math.sin(f)*4*K,y-hh),(x+ww*.35,y-hh*.45),(x+ww/2,y)],fill=col)
    fl=fl.filter(ImageFilter.GaussianBlur(2));g=Image.new('RGBA',base.size,(0,0,0,0));gd=ImageDraw.Draw(g);gd.ellipse([-5*K,20*K,75*K,95*K],fill=(255,170,60,70));g=g.filter(ImageFilter.GaussianBlur(16))
    g.alpha_composite(base);g.alpha_composite(fl);return g
def tenda_neve():
    c=new(160,110)
    c.put(c.mask('poly',[(80,10),(150,100),(10,100)]),fab(c,[(0,(150,50,40)),(.5,(220,86,70)),(1,(255,160,130))],4,8),height=1.0,bevel=6*K,rim=1)
    c.put(c.mask('poly',[(80,40),(104,100),(56,100)]),(36,26,28),height=.2,bevel=3*K)
    snowcap(c,[(80,6),(104,36),(80,30),(56,36)],2,3)
    c.put(c.mask('ell',80,100,70,6),fab(c,SNOW,3,6),height=.8,bevel=4*K,rim=1)
    return c.finish()
ITEMS7={'pinheiro_neve':pinheiro_neve,'boneco_neve':boneco_neve,'iglu':iglu,'treno':treno,'pingentes':pingentes,'cristal_gelo':cristal_gelo,'cabana_neve':cabana_neve,'fogueira':fogueira,'tenda_neve':tenda_neve}
ANIM7={'fogueira':6}
