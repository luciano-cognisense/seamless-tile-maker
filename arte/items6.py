from items5 import *
def logend(c,x,y,r,seed):
    c.put(c.mask('ell',x,y,r,r),c.wood('a',False,seed)*1.08,height=1.2,bevel=r*K*.5,rim=1)
    for k in(.72,.46,.2):
        c.put(np.clip(c.mask('ell',x,y,r*k,r*k)-c.mask('ell',x,y,r*k-.9,r*k-.9),0,1),(118,70,32),height=1.4)
def pilha_toras():
    c=new(130,90)
    rows=[(4,[20,48,76,104]),(3,[34,62,90]),(2,[48,76]),(1,[62])]
    # corpos (laterais) por trás
    for i,(n,xs) in enumerate(rows):
        y=78-i*24
        for j,x in enumerate(xs):
            cyl(c,x-3,x+9,y-14,y+10,'b',i*9+j,vert=False) if False else None
    for i,(n,xs) in enumerate(rows):
        y=76-i*22
        for j,x in enumerate(xs):
            c.put(c.mask('rect',x-12+6,y-13,22,26,r=1),c.wood('b',False,i*7+j)*.8,height=.5,bevel=2*K)
            logend(c,x,y,12,i*5+j)
    c.put(c.mask('line',[(8,70),(122,70)],1.2),(30,16,6),height=.1)
    rope_line(c,[(14,86),(62,89),(112,86)],2.4)
    return c.finish()
def toco_machado():
    c=new(90,76)
    cyl(c,14,66,24,70,'b',3)
    c.put(c.mask('ell',40,24,26,9),c.wood('a',False,4)*1.1,height=1.1,bevel=4*K,rim=1)
    for k in(.8,.55,.3):c.put(np.clip(c.mask('ell',40,24,26*k,9*k)-c.mask('ell',40,24,26*k-1,9*k-.5),0,1),(118,70,32),height=1.4)
    for x in(22,32,48,58):c.put(c.mask('line',[(x,34),(x+1,68)],1.3),(40,22,10),height=.2)
    c.put(c.mask('line',[(40,22),(70,2)],4),c.wood('a',False,6),height=1.4,bevel=2,rim=1)
    c.put(c.mask('poly',[(34,18),(46,12),(54,8),(52,26),(44,26)]),c.metal(tone=(150,158,172)),height=1.5,bevel=3*K,rim=1)
    return c.finish()
def cabana_log():
    c=new(250,210)
    for k in range(8):
        y=84+k*15
        cyl(c,30,220,y,y+15,'b' if k%2 else 'c',k+3,vert=False)
        for x in(30,220):c.put(c.mask('ell',x,y+7.5,8,7.5),c.wood('a',False,k)*1.1,height=1.2,bevel=3*K,rim=1)
    for k in range(7):
        y0=26+k*8.6;yb=y0+8.6;hw=lambda y:(y-18)*1.35+8
        c.put(c.mask('poly',[(125-hw(y0),y0),(125+hw(y0),y0),(125+hw(yb)+1,yb),(125-hw(yb)-1,yb)]),c.wood('a' if k%2 else 'b',False,k+50),height=.7+.04*k,bevel=2.2*K,rim=1)
    c.put(c.mask('poly',[(8,92),(242,92),(230,82),(20,82)]),c.wood('c',False,77),height=1.0,bevel=3*K,rim=1)
    c.put(c.mask('rect',176,30,18,40,r=1),ramp(np.clip(.4+.4*fbm(c.h,c.w,3,5,2),0,1),[(0,(60,56,60)),(.5,(120,112,116)),(1,(180,172,176))]),height=1.1,bevel=3*K,rim=1)
    window(c,60,118,34,34,4);window(c,160,118,34,34,5)
    c.put(c.mask('rect',104,138,46,66,r=8),c.wood('c',True,8)*.85,height=.7,bevel=4*K)
    c.put(c.mask('ell',142,172,2.2,2.2),(210,180,90),height=1.5)
    return c.finish()
def casa_arvore():
    c=new(280,340)
    cyl(c,100,170,60,330,'b',5)
    for y in range(80,320,30):c.put(c.mask('line',[(104,y),(110,y+16),(104,y+26)],1.6),(50,28,12),height=.2)
    for x,w in((104,20),(150,20)):pass
    c.put(c.mask('poly',[(70,326),(100,300),(100,330),(60,334)]),c.wood('b',False,3),height=1.0,bevel=4*K,rim=1)
    c.put(c.mask('poly',[(170,300),(200,328),(210,334),(170,330)]),c.wood('b',False,4),height=1.0,bevel=4*K,rim=1)
    # plataforma e casa
    c.put(c.mask('rect',40,176,200,14,r=2),c.wood('a',False,6),height=1.1,bevel=3*K,rim=1)
    for x in(50,100,150,200):c.put(c.mask('rect',x,186,8,30),c.wood('c',True,x),height=.9,bevel=2*K,rim=1)
    for k in range(6):c.put(c.mask('rect',64,108+k*11.4,152,11.4),c.wood(('a','b')[k%2],False,k+9),height=.8,bevel=1.6*K,rim=1)
    for k in range(6):
        y0=50+k*9;yb=y0+9;hw=lambda y:(y-42)*1.6+8
        c.put(c.mask('poly',[(140-hw(y0),y0),(140+hw(y0),y0),(140+hw(yb)+1,yb),(140-hw(yb)-1,yb)]),ramp(np.full(c.Y.shape,.45+.2*(k%2))+.1*fbm(c.h,c.w,k,6,2),[(0,(44,84,40)),(.5,(86,140,60)),(1,(150,196,96))]),height=.7+.04*k,bevel=2.2*K,rim=1)
    window(c,84,124,30,34,2);c.put(c.mask('rect',150,126,34,50,r=8),c.wood('c',True,8)*.85,height=.7,bevel=4*K)
    for x in range(44,238,22):c.put(c.mask('rect',x,160,3,16),c.wood('a',True,x),height=1.0,bevel=1.5)
    c.put(c.mask('rect',40,160,200,3),c.wood('a',False,7),height=1.1,bevel=1.5*K)
    for y in range(190,330,12):c.put(c.mask('line',[(60,y),(78,y)],2.4),c.wood('a',False,y),height=1.1,bevel=1.5)
    c.put(c.mask('line',[(60,190),(70,330)],1.6),(190,150,92),height=1.0);c.put(c.mask('line',[(78,190),(72,330)],1.6),(190,150,92),height=1.0)
    return c.finish()
def carroca():
    c=new(150,90)
    c.put(c.mask('poly',[(12,52),(140,52),(132,64),(20,64)]),c.wood('b',False,3),height=1.0,bevel=3*K,rim=1)
    for i,(y0,xs) in enumerate(((42,(24,50,76,102)),(30,(37,63,89)))):
        for x in xs:cyl(c,x-13,x+13,y0-12,y0+12,'a' if i else 'b',x,vert=False)
    for x in(34,112):
        c.put(c.mask('ell',x,68,15,15),c.wood('c',False,x),height=1.0,bevel=5*K,rim=1);c.put(c.mask('ell',x,68,12,12),(0,0,0),height=0,over=False) if False else None
        c.put(np.clip(c.mask('ell',x,68,15,15)-c.mask('ell',x,68,11,11),0,1),c.metal(tone=(90,96,108)),height=1.3,bevel=2*K,rim=1)
        for a in range(4):
            q=a*math.pi/4;c.put(c.mask('line',[(x-11*math.cos(q),68-11*math.sin(q)),(x+11*math.cos(q),68+11*math.sin(q))],2),c.wood('a',False,a),height=1.2,bevel=1)
        c.put(c.mask('ell',x,68,3.4,3.4),(60,64,76),height=1.5,bevel=3)
    c.put(c.mask('line',[(140,56),(150,50)],3),c.wood('a',False,2),height=1.0)
    return c.finish()
def cogumelo():
    c=new(60,50)
    for x,y,r,h in((18,44,9,16),(38,44,12,22),(50,44,7,12)):
        c.put(c.mask('rect',x-3,y-h,6,h,r=2),(236,226,200),height=1.0,bevel=2*K,rim=1)
        cap=c.mask('poly',[(x-r,y-h+4),(x-r*.7,y-h-r*.6),(x,y-h-r),(x+r*.7,y-h-r*.6),(x+r,y-h+4)])
        c.put(cap,fab(c,[(0,(120,20,20)),(.5,(210,50,40)),(1,(250,120,100))],int(x),5),height=1.2,bevel=r*K*.6,rim=1)
        for dx,dy in((-.4,-.5),(.3,-.7),(.5,-.2)):c.put(c.mask('ell',x+dx*r,y-h+dy*r,1.6,1.4),(255,250,236),height=1.5)
    return c.finish(shadow=.2)
def samambaia(f=0):
    c=new(80,60);sw=math.sin(f/4*math.tau)*2.5
    for ang,L in((-1.2,40),(-.7,48),(-.25,52),(.2,52),(.7,46),(1.2,38)):
        pts=[(40,58),(40+math.sin(ang)*L*.5+sw*.3,58-L*.55),(40+math.sin(ang)*L+sw,58-L*.9+abs(ang)*8)]
        c.put(c.mask('line',pts,1.8),(40,100,40),height=1.0,bevel=1.5)
        for t in np.linspace(.2,1,9):
            x=pts[0][0]+(pts[2][0]-pts[0][0])*t;y=pts[0][1]+(pts[2][1]-pts[0][1])*t-6*math.sin(t*math.pi)*.3
            for s in(-1,1):c.put(c.mask('line',[(x,y),(x+s*7*(1-t*.5),y-3)],2.2),fab(c,GRN,int(t*50),5),height=1.0,bevel=1.2,rim=1)
    return c.finish(shadow=.15)
def cerca():
    c=new(130,60)
    for x in(12,58,106):c.put(c.mask('poly',[(x,56),(x,12),(x+4,6),(x+8,12),(x+8,56)]),c.wood('b',True,x),height=1.0,bevel=3*K,rim=1)
    for y in(22,40):c.put(c.mask('rect',4,y,122,7,r=2),c.wood('a',False,y),height=1.1,bevel=2.4*K,rim=1)
    return c.finish()
ITEMS6={'pilha_toras':pilha_toras,'toco_machado':toco_machado,'cabana_log':cabana_log,'casa_arvore':casa_arvore,'carroca':carroca,'cogumelo':cogumelo,'samambaia':samambaia,'cerca':cerca}
ANIM6={'samambaia':4}
