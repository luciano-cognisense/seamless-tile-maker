from items9 import *
STEEL=(84,78,86);DARK=(52,46,52)
def stonedk(c,seed,sc=8):
    n=fbm(c.h,c.w,seed,sc,3);return ramp(np.clip(.3+.6*n,0,1),[(0,(22,16,18)),(.5,(62,50,52)),(1,(110,92,92))])
def met(c,tone=STEEL):return c.metal(tone=tone)
def rivets(c,pts,r=2):
    for x,y in pts:c.put(c.mask('ell',x,y,r,r),(150,140,138),height=1.5,bevel=r*K*.9)
def fire(base,cx,cy,w,h,f,glowr=40):
    fl=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(fl)
    for i,(ww,hh,col) in enumerate(((w,h,(230,60,16,235)),(w*.7,h*.8,(255,140,30,240)),(w*.4,h*.55,(255,236,130,250)))):
        H_=hh*(1+.18*math.sin(f*1.3+i))*K;W_=ww*K;x=cx*K+math.sin(f*.9+i)*2.4*K;y=cy*K
        d.polygon([(x-W_/2,y),(x-W_*.3,y-H_*.5),(x+math.sin(f)*3*K,y-H_),(x+W_*.35,y-H_*.45),(x+W_/2,y)],fill=col)
    fl=fl.filter(ImageFilter.GaussianBlur(1.8));g=Image.new('RGBA',base.size,(0,0,0,0));gd=ImageDraw.Draw(g)
    gd.ellipse([(cx-glowr)*K,(cy-glowr)*K,(cx+glowr)*K,(cy+glowr*.7)*K],fill=(255,110,30,80));g=g.filter(ImageFilter.GaussianBlur(14))
    g.alpha_composite(base);g.alpha_composite(fl);return g
def bigorna():
    c=new(120,90)
    c.put(c.mask('rect',34,56,52,30,r=3),c.wood('c',True,3),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('poly',[(10,30),(100,30),(112,22),(112,38),(90,44),(84,56),(36,56),(30,44),(10,40)]),met(c,(70,66,76)),height=1.1,bevel=6*K,rim=1)
    c.put(c.mask('rect',12,26,88,6,r=2),met(c,(120,114,126)),height=1.4,bevel=2*K,rim=1)
    c.put(c.mask('ell',104,30,3,3),(255,120,30),height=1.5,emit=(40,16,0))
    return c.finish()
def forja(f=0):
    c=new(160,150)
    for x,y,w,h in((14,44,132,100),):
        c.put(c.mask('rect',x,y,w,h,r=4),stonedk(c,3)*np.array([.7,.65,.65]),height=1.0,bevel=6*K,rim=1)
    c.put(c.mask('poly',[(26,44),(134,44),(120,6),(40,6)]),stonedk(c,5)*np.array([.65,.6,.6]),height=1.1,bevel=5*K,rim=1)
    c.put(c.mask('rect',34,70,92,56,r=22),(30,10,6),height=.1)
    c.put(c.mask('rect',34,70,92,56,r=22),ramp(np.clip((c.Y/K-70)/56,0,1)*.9,[(0,(60,10,4)),(.6,(220,70,14)),(1,(255,200,60))]),height=.1,emit=(60,20,4))
    for x in(14,134):c.put(c.mask('rect',x,40,14,104,r=2),met(c,DARK),height=1.2,bevel=3*K,rim=1)
    rivets(c,[(21,52),(21,90),(21,130),(141,52),(141,90),(141,130)])
    c.put(c.mask('rect',24,126,112,12,r=2),met(c,(100,94,104)),height=1.2,bevel=3*K,rim=1)
    base=c.finish();return fire(base,80,128,64,52,f,48)
def chamine(f=0):
    c=new(90,230)
    c.put(c.mask('poly',[(22,226),(30,40),(60,40),(68,226)]),stonedk(c,4)*np.array([.6,.55,.55]),height=1.0,bevel=8*K,rim=1)
    for y in(80,130,180):c.put(c.mask('rect',22+ (y-40)*.04,y,48,8,r=1),met(c,DARK),height=1.3,bevel=2*K,rim=1)
    c.put(c.mask('rect',24,32,42,12,r=2),met(c,(100,94,104)),height=1.3,bevel=3*K,rim=1)
    base=c.finish()
    sm=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(sm)
    for i in range(5):
        t=((f/6)+i/5)%1;y=(30-t*28)*K;x=(45+math.sin(t*6+i)*8)*K;r=(8+t*16)*K
        d.ellipse([x-r,y-r,x+r,y+r],fill=(70,64,70,int(180*(1-t))))
    sm=sm.filter(ImageFilter.GaussianBlur(5));base.alpha_composite(sm);return base
def engrenagem(f=0):
    c=new(110,110);ang=f/8*(2*math.pi/10)
    pts=[]
    for i in range(10):
        a=ang+i*2*math.pi/10
        for da,r in((-.16,40),(-.1,48),(.1,48),(.16,40)):pts.append((55+r*math.cos(a+da),55+r*math.sin(a+da)))
    c.put(c.mask('poly',pts),met(c,(96,88,100)),height=1.0,bevel=5*K,rim=1)
    c.put(np.clip(c.mask('ell',55,55,28,28)-c.mask('ell',55,55,12,12),0,1),met(c,(120,112,126)),height=1.3,bevel=3*K,rim=1)
    for i in range(5):
        a=ang+i*2*math.pi/5;c.put(c.mask('line',[(55+12*math.cos(a),55+12*math.sin(a)),(55+28*math.cos(a),55+28*math.sin(a))],5),met(c,(80,74,86)),height=1.1,bevel=2*K,rim=1)
    c.put(c.mask('ell',55,55,6,6),(160,150,150),height=1.6,bevel=4*K)
    return c.finish()
def cano_vapor(f=0):
    c=new(110,120)
    c.put(c.mask('rect',4,80,100,22,r=8),met(c,(90,84,96)),height=1.0,bevel=9*K,rim=1)
    c.put(c.mask('rect',40,40,22,50,r=4),met(c,(90,84,96)),height=1.0,bevel=8*K,rim=1)
    for x in(12,94):c.put(c.mask('rect',x-2,76,8,30,r=1),met(c,DARK),height=1.3,bevel=2*K,rim=1)
    c.put(c.mask('rect',36,36,30,8,r=2),met(c,DARK),height=1.3,bevel=2*K,rim=1)
    rivets(c,[(14,84),(14,98),(92,84),(92,98)],1.8)
    base=c.finish();sm=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(sm)
    for i in range(5):
        t=((f/6)+i/5)%1;y=(36-t*34)*K;x=(51+math.sin(t*5+i)*7)*K;r=(5+t*13)*K
        d.ellipse([x-r,y-r,x+r,y+r],fill=(236,240,246,int(200*(1-t))))
    sm=sm.filter(ImageFilter.GaussianBlur(4));base.alpha_composite(sm);return base
def cristal_azul(f=0):
    c=new(100,92);BL=[(0,(8,30,90)),(.4,(30,110,220)),(.75,(100,190,255)),(1,(230,248,255))]
    for x,h,w,s in((22,52,13,1),(44,78,17,2),(68,62,14,3),(84,36,9,4),(10,30,8,5)):
        fa=[(x-w,86),(x-w*.75,86-h*.76),(x,86-h),(x+w*.75,86-h*.76),(x+w,86)]
        c.put(c.mask('poly',fa),ramp(np.clip(.3+.6*np.clip((c.X/K-(x-w))/(2*w),0,1)+.15*(1-(c.Y/K-(86-h))/h)+.08*fbm(c.h,c.w,s,5,2),0,1),BL),height=1.1,bevel=w*K*.5,rim=1,emit=(6,24,60))
    return halo(c.finish(),[(44,50),(68,56)],col=(80,180,255),a=.5,sg=18)
def barril_hazard():
    c=new(64,86);barrel(c,32,14,78,27,5,'c')
    im=c.finish();d=ImageDraw.Draw(im)
    for i,y in enumerate((30,58)):
        for x in range(-40,130,28):d.polygon([(x,y*K),(x+14,y*K),(x+30,(y+14)*K),(x+16,(y+14)*K)],fill=(250,200,20,200))
    # recorta ao corpo
    a=np.asarray(im.copy());orig=barril() if False else None
    return im
def correntes():
    c=new(60,160)
    for x in(16,44):
        for i,y in enumerate(range(4,150,14)):
            if i%2==0:c.put(np.clip(c.mask('rect',x-5,y,10,16,r=5)-c.mask('rect',x-2.4,y+3,4.8,10,r=2.4),0,1),met(c,(110,104,116)),height=1.2,bevel=2*K,rim=1)
            else:c.put(c.mask('rect',x-2.5,y,5,16,r=2),met(c,(96,90,102)),height=1.2,bevel=2*K,rim=1)
    return c.finish()
def placa_perigo():
    c=new(70,100);cyl(c,32,40,36,96,'c',2)
    c.put(c.mask('poly',[(35,6),(66,58),(4,58)]),(240,190,20),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('poly',[(35,16),(56,52),(14,52)]),(30,26,28),height=1.2,bevel=2*K)
    c.put(c.mask('rect',32,26,6,16,r=2),(250,200,30),height=1.5);c.put(c.mask('ell',35,47,3,3),(250,200,30),height=1.5)
    return c.finish()
def portao():
    c=new(240,230)
    for x in(8,184):
        c.put(c.mask('rect',x,40,48,186,r=3),stonedk(c,x)*np.array([.62,.58,.6]),height=1.0,bevel=6*K,rim=1)
    c.put(c.mask('rect',0,14,240,34,r=3),met(c,DARK),height=1.1,bevel=5*K,rim=1)
    for y in range(24,48,12):pass
    for x in range(10,232,40):c.put(c.mask('rect',x,14,20,34),(240,190,20),height=1.2,bevel=2*K);c.put(c.mask('poly',[(x,14),(x+20,14),(x+10,48),(x-10,48)]),(30,26,28),height=1.3)
    c.put(c.mask('rect',56,64,128,162,r=3),(14,8,10),height=.1)
    for i in range(7):c.put(c.mask('rect',60+i*18,64,8,162,r=2),met(c,(90,84,96)),height=1.2,bevel=3*K,rim=1)
    for y in(90,150,206):c.put(c.mask('rect',56,y,128,8,r=2),met(c,DARK),height=1.3,bevel=2*K,rim=1)
    rivets(c,[(20,60),(20,120),(20,190),(212,60),(212,120),(212,190)],3)
    c.put(c.mask('ell',120,36,14,14),(255,120,30),height=1.3,bevel=5*K,rim=1,emit=(60,24,0))
    return halo(c.finish(),[(120,36)],col=(255,120,30),a=.5,sg=26)
ITEMS10={'bigorna':bigorna,'forja':forja,'chamine':chamine,'engrenagem':engrenagem,'cano_vapor':cano_vapor,'cristal_azul':cristal_azul,'correntes':correntes,'placa_perigo':placa_perigo,'portao':portao}
ANIM10={'forja':6,'chamine':6,'engrenagem':8,'cano_vapor':6}
