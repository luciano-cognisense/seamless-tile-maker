"""Mundo 2 — camadas de fundo 3D (cidade, navios, cais), 3072x1280, bordas vazias para repetição horizontal.
Uso: python render_bg_w2.py -- --out DIR [--samples 40] [--only cidade,navios,cais]"""
from pathlib import Path
import sys
_here=Path(__file__).resolve().parent
exec((_here/'render_w2.py').read_text().split('# ---------- renderizar ----------')[0])
WP,HP=3072,1280
def place(build,x,y=0,z=0,sc=1.0,yaw=0):
    before=set(S.objects);build();bpy.context.view_layer.update()
    M=Matrix.Translation(Vector((x,y,z)))@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(sc,4)
    for ob in list(S.objects):
        if ob not in before and ob.type in('MESH','CURVE'):ob.matrix_world=M@ob.matrix_world
def layer(name,units,f,pitch,build,moon=2.0,extra=None):
    if ONLY and name not in ONLY:return
    clear_all();build()
    S.render.resolution_x,S.render.resolution_y=WP,HP;S.camera.data.ortho_scale=units
    d=Vector((0,-1,pitch)).normalized();S.camera.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    up=S.camera.rotation_euler.to_quaternion()@Vector((0,1,0));hu=units*HP/WP
    S.camera.location=Vector((units/2,0,0))+up*((f-.5)*hu)+d*60;S.camera.data.clip_end=200
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.data.energy=moon;o.data.color=(.62,.74,1.0);o.data.angle=.08;o.rotation_euler=(-Vector((-4,-5,7))).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.data.energy=.6;o.data.color=(.35,.45,.9);o.rotation_euler=(-Vector((5,4,3))).to_track_quat('-Z','Y').to_euler()
    if extra:extra()
    render(name);print('ok',name,flush=True)

plaster_n=[material('Night plaster '+str(i),p,(9,9,9),bump=.04) for i,p in enumerate([['1B1F33','363C5C','55597E'],['241E2E','463A52','6B5A76'],['1C2A33','33505C','4F7684'],['2B2520','55483C','7C6A58']])]
def town_house(x,y,z,w,h,d,style=0,lit=.5):
    m=plaster_n[style%4]
    box('House',(x,y,z+h/2),(w,d,h),m)
    e=.12;rise=h*.45;xx=w/2+e;dd=d/2+e
    mesh('Roof',[(x-xx,y-dd,z+h),(x+xx,y-dd,z+h),(x-xx,y+dd,z+h),(x+xx,y+dd,z+h),(x-xx,y,z+h+rise),(x+xx,y,z+h+rise)],[(0,1,5,4),(2,4,5,3),(0,4,2),(1,3,5),(0,2,3,1)],slate)
    if r.random()<.6:box('Chimney',(x+w*.28,y+d*.1,z+h+rise*.8),(.16,.18,.5),stone_n)
    yf=y-d/2-.01
    rows=max(1,int(h/.55));cols=max(1,int(w/.5))
    for rr in range(rows):
        for cc in range(cols):
            if r.random()<lit:
                wx=x-w/2+(cc+.5)*w/cols;wz=z+.32+rr*(h-.2)/rows
                box('Window',(wx,yf-.01,wz),(.15,.02,.22),window_glow if r.random()<.8 else lantern_glow)
    box('Door',(x-w*.3,yf,z+.25),(.2,.03,.5),iron_d)
def hill(x,y,w,h,m=None):
    blob('Hill',(x,y,h*.1),(w,3.0,h),m or stone_n,.1)
def b_cidade():
    r.seed(7)
    # colinas de fundo
    pass
    xs=3.0
    rows=[(0,0.0,.55),(2.2,1.2,.5),(4.2,2.5,.45)]
    for (y,z,lit) in rows:
        x=2.0+r.uniform(0,.8)
        while x<38.0:
            w=r.uniform(.9,1.6);h=r.uniform(.9,1.9)+(.0 if y==0 else .3);d=r.uniform(.9,1.2)
            town_house(x+w/2,y,z,w,h,d,r.randrange(4),lit);x+=w+r.uniform(.05,.35)
    # torre de igreja
    cx=9.0;box('Church tower',(cx,1.2,3.2),(1.1,1.1,3.2),plaster_n[3])
    for dx in(-.4,.4):box('Tower window',(cx+dx*.0,.62,4.2),(.18,.03,.45),window_glow)
    mesh('Spire',[(cx-.65,.6,4.8),(cx+.65,.6,4.8),(cx-.65,1.8,4.8),(cx+.65,1.8,4.8),(cx,1.2,6.3)],[(0,1,4),(1,3,4),(3,2,4),(2,0,4),(0,2,3,1)],slate)
    # farol no centro
    def farol():
        lx=20.5;ly=1.6
        for i in range(6):
            rb=.52-i*.04;cylinder('Lighthouse',lx,ly,.0+i*.7,rb,rb-.04,.7,plaster_n[3] if i%2 else plaster_n[1],16)
        cylinder('Gallery',lx,ly,4.2,.5,.5,.1,iron_d,16);cylinder('Lamp',lx,ly,4.3,.3,.3,.5,lantern_glow,12);cylinder('Cap',lx,ly,4.8,.4,.02,.4,iron_d,16)
    farol()
    # muralha baixa à frente
    box('Sea wall',(20,-1.2,-.2),(37,.9,.9),stone_n)
def galeao_at(x,sc,hz=0):
    place(b_galeao,x,0,0,sc)
def b_navios():
    r.seed(11)
    for x,sc in((3.6,1.0),(10.4,.72),(16.8,.9),(23.0,.7),(28.6,.95)):
        place(b_galeao,x,0,0,sc*1.0)
def b_cais():
    r.seed(5)
    L=24
    # deck contínuo de tábuas
    box('Deck beam',(L/2,0,-.22),(L-.6,1.6,.22),wood_d)
    for i in range(int((L-1)/.42)):
        box('Plank',(.5+i*.42+.2,0,-.05),(.4,1.55,.07),planks[i%3])
    for x in [1+i*1.5 for i in range(16)]:
        axcyl((x,-.7,-2.6),(x,-.7,.0),.11,.1,wood_d,8);axcyl((x,.7,-2.6),(x,.7,.0),.11,.1,wood_d,8)
        beam((x,-.7,-1.2),(x+.75,.7,-.5),.07,wood_d)
    for x,k in((2.4,0),(10.2,1),(16.0,0),(21.5,1)):
        barrel(x,-.2,.0,.7) if k==0 else sack(x,-.2,0,1.0,k)
    for x in(4.4,9.2,13.4,18.3,22.5):
        place(lambda:b_cabeco(),x,-.3,0,.9)
    for x in(3.4,8.0,12.0,17.0,21.6):
        place(b_poste_luz_f(4.0),x,.45,0,1.4)
def pts():
    for x in(3.4,8.0,12.0,17.0,21.6):
        bpy.ops.object.light_add(type='POINT');o=bpy.context.object;o.data.energy=90;o.data.color=(1,.6,.28);o.data.shadow_soft_size=.5;o.location=(x+.55,-.8,2.3)
layer('cidade',40,.56,.18,b_cidade)
layer('navios',32,.64,.1,b_navios)
layer('cais',24,.86,.16,b_cais,extra=pts)
