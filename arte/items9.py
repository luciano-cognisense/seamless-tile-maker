from items8 import *
TQ=[(0,(8,70,86)),(.4,(30,170,190)),(.75,(110,232,224)),(1,(230,255,250))]
STONE=[(0,(40,42,30)),(.5,(110,112,80)),(1,(190,188,140))]
def stonetex(c,seed,sc=8):
    n=fbm(c.h,c.w,seed,sc,3);mz=fbm(c.h,c.w,seed+5,14,3)
    col=ramp(np.clip(.3+.55*n,0,1),STONE)
    moss=np.clip((mz-.55)*5,0,1)[...,None]
    return col*(1-.0)+moss*(np.array([70,140,60])-col)*.7
def glyph(c,x,y,s=1,col=(110,240,226),emit=(20,50,46)):
    for ln in([(x-4*s,y-6*s),(x+4*s,y-6*s)],[(x,y-6*s),(x,y+6*s)],[(x-4*s,y+2*s),(x+4*s,y+2*s)],[(x-4*s,y+6*s),(x,y+2*s)]):
        c.put(c.mask('line',ln,1.3*s),col,height=.3,emit=emit)
def vinecover(c,x0,x1,y0,n,seed):
    rg=np.random.default_rng(seed)
    for i in range(n):
        x=x0+(x1-x0)*rg.random();L=10+rg.random()*30
        c.put(c.mask('line',[(x,y0),(x+rg.uniform(-3,3),y0+L)],1.8),fab(c,GRN,i,5),height=1.2,bevel=1.5,rim=1)
        c.put(c.mask('ell',x,y0+L,2.4,2.4),fab(c,GRN,i+9,4),height=1.3,bevel=2)
def totem():
    c=new(70,190)
    for i,y in enumerate((150,108,66,26)):
        c.put(c.mask('rect',10+i%2*2,y,50-i%2*4,42,r=4),stonetex(c,i+3),height=1.0,bevel=5*K,rim=1)
        for dx in(-9,9):c.put(c.mask('ell',35+dx,y+14,4,4.4),(10,14,10),height=.2);c.put(c.mask('ell',35+dx,y+14,2,2.2),(110,240,226),height=.3,emit=(30,70,64))
        c.put(c.mask('rect',26,y+24,18,6,r=2),(18,22,16),height=.2)
    c.put(c.mask('poly',[(12,26),(35,2),(58,26)]),stonetex(c,9),height=1.0,bevel=5*K,rim=1)
    vinecover(c,8,62,40,6,3)
    return c.finish()
def estatua():
    c=new(110,170)
    c.put(c.mask('rect',20,140,70,26,r=3),stonetex(c,2),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('rect',34,56,42,88,r=10),stonetex(c,3),height=1.0,bevel=10*K,rim=1)
    c.put(c.mask('ell',55,40,20,22),stonetex(c,4),height=1.1,bevel=9*K,rim=1)
    for s in(-1,1):
        c.put(c.mask('line',[(55+s*20,66),(55+s*38,104),(55+s*34,128)],11),stonetex(c,5+s),height=1.0,bevel=5*K,rim=1)
    for dx in(-7,7):c.put(c.mask('ell',55+dx,40,3.4,3.8),(8,12,10),height=.2);c.put(c.mask('ell',55+dx,40,1.6,1.8),(120,250,236),height=.3,emit=(34,80,72))
    c.put(c.mask('rect',40,72,30,22,r=3),(150,150,110),height=1.2,bevel=3*K,rim=1);glyph(c,55,83,1)
    vinecover(c,34,76,56,5,7)
    return c.finish()
def arco_ruina():
    c=new(200,190)
    for x in(14,150):c.put(c.mask('rect',x,40,36,146,r=3),stonetex(c,x),height=1.0,bevel=5*K,rim=1)
    for x in(8,144):c.put(c.mask('rect',x,34,48,16,r=2),stonetex(c,x+1),height=1.1,bevel=4*K,rim=1)
    c.put(c.mask('rect',8,10,100,26,r=2),stonetex(c,7),height=1.1,bevel=5*K,rim=1)
    glyph(c,32,100,1.2);glyph(c,168,130,1.2);glyph(c,32,150,1.2)
    vinecover(c,10,110,34,10,2);vinecover(c,140,190,50,6,4)
    c.put(c.mask('ell',180,186,16,5),fab(c,GRN,5,5),height=1.0,bevel=3*K,rim=1)
    return c.finish()
def pilar_ruina():
    c=new(70,160)
    c.put(c.mask('rect',8,142,54,16,r=2),stonetex(c,1),height=1.0,bevel=4*K,rim=1)
    top=60
    c.put(c.mask('poly',[(14,142),(14,top+8),(20,top),(30,top+6),(40,top-2),(50,top+10),(56,top+8),(56,142)]),stonetex(c,2),height=1.0,bevel=8*K,rim=1)
    glyph(c,35,100,1.2)
    for y in(80,120):c.put(c.mask('rect',12,y,46,6,r=2),stonetex(c,y),height=1.2,bevel=2*K,rim=1)
    vinecover(c,14,56,top+4,5,9)
    return c.finish()
def cristal_turquesa(f=0):
    c=new(100,92)
    for x,h,w,s in((22,52,13,1),(44,78,17,2),(68,62,14,3),(84,36,9,4),(10,30,8,5)):
        fa=[(x-w,86),(x-w*.75,86-h*.76),(x,86-h),(x+w*.75,86-h*.76),(x+w,86)]
        c.put(c.mask('poly',fa),ramp(np.clip(.3+.6*np.clip((c.X/K-(x-w))/(2*w),0,1)+.15*(1-(c.Y/K-(86-h))/h)+.08*fbm(c.h,c.w,s,5,2),0,1),TQ),height=1.1,bevel=w*K*.5,rim=1,emit=(6,40,44))
    return halo(c.finish(),[(44,50),(68,56)],col=(80,240,226),a=.5,sg=18)
def altar_cristal(f=0):
    c=new(120,130)
    c.put(c.mask('rect',10,96,100,30,r=3),stonetex(c,1),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('rect',24,70,72,30,r=3),stonetex(c,2),height=1.0,bevel=4*K,rim=1)
    glyph(c,60,86,1.1)
    p=.5+.5*math.sin(f/4*math.tau)
    for x,h,w in((60,56,12),(44,36,8),(76,40,9)):
        c.put(c.mask('poly',[(x-w,70),(x-w*.7,70-h*.7),(x,70-h),(x+w*.7,70-h*.7),(x+w,70)]),ramp(np.clip(.4+.5*np.clip((c.X/K-(x-w))/(2*w),0,1),0,1),TQ),height=1.1,bevel=w*K*.5,rim=1,emit=np.array((10,60,64))*(1+.5*p))
    return halo(c.finish(),[(60,42)],col=(90,245,230),a=.5+.2*p,sg=22)
def cipos():
    c=new(120,160);rg=np.random.default_rng(4)
    c.put(c.mask('rect',0,0,120,8,r=2),fab(c,GRN,2,6),height=1.2,bevel=3*K,rim=1)
    for x in range(8,116,14):
        L=40+rg.random()*100;sw=rg.uniform(-6,6)
        c.put(c.mask('line',[(x,6),(x+sw*.5,6+L*.5),(x+sw,6+L)],2.2),fab(c,GRN,int(x),5),height=1.1,bevel=2,rim=1)
        for t in np.linspace(.15,1,int(L/16)):
            c.put(c.mask('ell',x+sw*t+(3 if int(t*10)%2 else -3),6+L*t,4,3),fab(c,GRN,int(x+t*9),4),height=1.2,bevel=2*K,rim=1)
    return c.finish(shadow=.1)
def tocha_azul(f=0):
    c=new(60,100)
    c.put(c.mask('rect',20,50,20,48,r=2),stonetex(c,3),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('poly',[(10,50),(50,50),(44,66),(16,66)]),stonetex(c,4),height=1.1,bevel=4*K,rim=1)
    c.put(c.mask('rect',8,44,44,8,r=2),stonetex(c,5),height=1.2,bevel=3*K,rim=1)
    base=c.finish()
    fl=Image.new('RGBA',base.size,(0,0,0,0));d=ImageDraw.Draw(fl)
    for i,(w,h,col) in enumerate(((22,40,(30,170,200,230)),(15,32,(90,230,230,235)),(8,22,(230,255,255,245)))):
        hh=h*(1+.15*math.sin(f*1.4+i))*K;ww=w*K;x=30*K+math.sin(f*.9+i)*2.4*K;y=46*K
        d.polygon([(x-ww/2,y),(x-ww*.3,y-hh*.5),(x+math.sin(f)*3*K,y-hh),(x+ww*.35,y-hh*.45),(x+ww/2,y)],fill=col)
    fl=fl.filter(ImageFilter.GaussianBlur(2));g=Image.new('RGBA',base.size,(0,0,0,0));gd=ImageDraw.Draw(g);gd.ellipse([-6*K,0,66*K,70*K],fill=(60,220,220,70));g=g.filter(ImageFilter.GaussianBlur(14))
    g.alpha_composite(base);g.alpha_composite(fl);return g
def pedra_runa(f=0):
    c=new(80,100);p=.5+.5*math.sin(f/4*math.tau)
    pts=[(10,96),(8,40),(22,10),(48,6),(66,24),(72,96)]
    c.put(c.mask('poly',pts),stonetex(c,6),height=1.0,bevel=10*K,rim=1)
    glyph(c,40,50,1.6,emit=np.array((20,50,46))*(1+p));glyph(c,40,76,1,emit=np.array((20,50,46))*(1+p))
    vinecover(c,12,66,14,4,5)
    return halo(c.finish(),[(40,50)],col=(90,240,226),a=.3+.15*p,sg=14)
def templo():
    c=new(300,240)
    c.put(c.mask('rect',10,214,280,22,r=2),stonetex(c,1),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('rect',22,192,256,24,r=2),stonetex(c,2),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('rect',50,70,200,124,r=3),stonetex(c,3),height=1.0,bevel=4*K,rim=1)
    for x in(50,96,190,236):c.put(c.mask('rect',x,70,18,124,r=4),stonetex(c,x),height=1.1,bevel=6*K,rim=1)
    c.put(c.mask('poly',[(30,72),(150,6),(270,72)]),stonetex(c,8),height=1.0,bevel=6*K,rim=1)
    c.put(c.mask('poly',[(66,70),(150,24),(234,70)]),stonetex(c,9)*.8,height=.8,bevel=4*K)
    c.put(c.mask('rect',118,110,64,84,r=30),(6,12,10),height=.1,bevel=3*K)
    c.put(c.mask('ell',150,50,10,10),(20,40,30),height=.1);c.put(c.mask('ell',150,50,5,5),(110,245,230),height=.3,emit=(40,90,84))
    glyph(c,72,120,1.4);glyph(c,214,120,1.4);glyph(c,72,160,1.4);glyph(c,214,160,1.4)
    vinecover(c,30,270,70,16,3)
    return halo(c.finish(),[(150,50),(150,150)],col=(80,240,226),a=.35,sg=24)
ITEMS9={'totem':totem,'estatua':estatua,'arco_ruina':arco_ruina,'pilar_ruina':pilar_ruina,'cristal_turquesa':cristal_turquesa,'altar_cristal':altar_cristal,'cipos':cipos,'tocha_azul':tocha_azul,'pedra_runa':pedra_runa,'templo':templo}
ANIM9={'altar_cristal':4,'tocha_azul':4,'pedra_runa':4}
