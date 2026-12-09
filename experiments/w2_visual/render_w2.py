"""Mundo 2 (Porto noturno) — props 3D originais renderizados em Blender, iluminação noturna.
Uso: python render_w2.py -- --out DIR [--samples 24] [--only a,b]
Reutiliza as funções de modelagem do pipeline do Mundo 1 (atmosphere/render_coast.py)."""
from pathlib import Path
import sys
_here=Path(__file__).resolve().parent
_src=(_here.parent/'w1_visual/atmosphere/render_coast.py').read_text().split('# First, a midground peninsula')[0]
ONLY=None
if '--only' in sys.argv:
    _i=sys.argv.index('--only');ONLY=set(sys.argv[_i+1].split(','));del sys.argv[_i:_i+2]
exec(_src)

r=random.Random(222)

# ---------- materiais noturnos ----------
def glow(name,c,strength=6.0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    for k in list(n):n.remove(k)
    e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=color(c);e.inputs['Strength'].default_value=strength
    o=n.new('ShaderNodeOutputMaterial');l.new(e.outputs[0],o.inputs[0]);return m
wood_d=material('Tarred oak',['2A1C12','54391F','7D5A33','9A7545'],(14,14,2),bump=.07)
planks=[material('Night boards '+str(i),p,(3,13,18),bump=.05) for i,p in enumerate([['3A2616','6B4527','8E6638'],['2E1E12','593B22','83603A'],['45301C','7A5630','A27E4D']])]
hull_m=material('Hull planks',['241912','46301B','6E4C2B'],(2,16,22),bump=.06)
iron_d=material('Dark iron',['14161A','2F3338','5A5F63'],(14,14,14),bump=.05)
brass=material('Old brass',['4A3510','A07B24','E2BB57'],(16,16,16),rough=.4,bump=.02)
hemp_n=material('Hemp',['4D3A22','8B6C3F','B79A63'],(20,20,20),bump=.02)
canvas_n=[material('Night canvas '+str(i),p,(11,16,10),bump=.025) for i,p in enumerate([['1B2C46','2F4D78','5B80AF'],['6D6552','A39B82','D1C8A8'],['5A1E20','8E3434','C56A5C'],['2A5059','43828C','86BDBD']])]
sailm=material('Sailcloth',['2E2C26','5E5948','8C8468'],(6,10,6),bump=.03)
blacksail=material('Black sail',['0E0E12','24242C','3B3B46'],(6,10,6),bump=.03)
stone_n=material('Harbor stone',['2C2B2D','56555A','85838A'],(4,4,9),bump=.1)
slate=material('Slate roof',['1B2128','3A4650','5F7080'],(7,13,5),bump=.07)
sackm=[material('Sack '+str(i),p,(10,10,10),bump=.015) for i,p in enumerate([['5C4B30','9B8559','C8B382'],['6A5A44','A89677','D5C7A3']])]
gold=material('Warm lantern glass',['FFB04A','FFD58A'],(1,1,1),bump=0)
lantern_glow=glow('Lantern',"FF9A3C",4.0);window_glow=glow('Window',"FFA84A",3.2)

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);ico=bpy.context.object.data.copy();bpy.data.objects.remove(bpy.context.object,do_unlink=True)
def blob(name,loc,scale,m,irregular=.12):
    me=ico.copy()
    for v in me.vertices:v.co*=1+r.uniform(-irregular,irregular)*.45
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=loc;o.scale=scale;o.rotation_euler[2]=r.uniform(-.5,.5);o.data.materials.append(m);return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def axcyl(p,q,r0,r1,m,n=14):
    p,q=Vector(p),Vector(q);u=(q-p).normalized();a_=u.cross(Vector((0,0,1)))
    if a_.length<.1:a_=u.cross(Vector((0,1,0)))
    a_.normalize();b_=u.cross(a_).normalized();v=[];
    for c,rad in ((p,r0),(q,r1)):
        for i in range(n):t=i*math.tau/n;v.append(tuple(c+(a_*math.cos(t)+b_*math.sin(t))*rad))
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return smooth(mesh('Cyl',v,f,m))
def rope(points,rad=.022,m=None):
    m=m or hemp_n
    cu=bpy.data.curves.new('Rope','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for p,c in zip(sp.points,points):p.co=(*c,1)
    o=bpy.data.objects.new('Rope',cu);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def clear_all():
    for ob in list(bpy.context.scene.objects):
        if ob.type in('MESH','CURVE','LIGHT'):bpy.data.objects.remove(ob,do_unlink=True)

# ---------- cena ----------
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
setup(2,.53)
S=bpy.context.scene;S.render.film_transparent=True
S.world.node_tree.nodes['Background'].inputs[0].default_value=color('16275A');S.world.node_tree.nodes['Background'].inputs[1].default_value=.42
for ob in list(S.objects):
    if ob.type=='LIGHT':bpy.data.objects.remove(ob,do_unlink=True)
S.camera.data.sensor_fit='HORIZONTAL'
DIRN=Vector((0,-1,.53)).normalized()
def lights(center,warm=130,moon=2.0):
    c=Vector(center)
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.data.energy=moon;o.data.color=(.62,.74,1.0);o.data.angle=.1;o.rotation_euler=(-Vector((-4,-5,7))).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.data.energy=.7;o.data.color=(.35,.45,.9);o.rotation_euler=(-Vector((5,4,3))).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.light_add(type='POINT');o=bpy.context.object;o.data.energy=warm;o.data.color=(1.0,.62,.30);o.data.shadow_soft_size=.7;o.location=c+Vector((-1.6,-2.6,1.2))
    bpy.ops.object.light_add(type='POINT');o=bpy.context.object;o.data.energy=warm*.35;o.data.color=(1.0,.55,.25);o.data.shadow_soft_size=.8;o.location=c+Vector((1.8,-2.2,.8))
def sprite(name,width,center,res=(768,768),warm=130,build=None,pitch=.53):
    if ONLY and name not in ONLY:return
    clear_all();build()
    S.render.resolution_x,S.render.resolution_y=res;S.camera.data.ortho_scale=width
    d=Vector((0,-1,pitch)).normalized();S.camera.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();S.camera.location=Vector(center)+d*25;lights(center,warm)
    render(name);print('ok',name,flush=True)

# ---------- peças ----------
def crate(x,y,z,w=1.0,h=None,rot=0):
    h=h or w;e=.07*w
    for j in range(4):box('Slat',(x,y-w*.47,z+h*(.12+.25*j)),(w,.07*w,h*.23),planks[j%3],rot)
    for dx in(-.44*w,.44*w):box('Post',(x+dx,y-w*.49,z+h*.5),(.1*w,.09*w,h),wood_d,rot)
    box('Back',(x,y+w*.4,z+h*.5),(w,.1*w,h),planks[1],rot)
    for dx in(-.48*w,.48*w):box('Side',(x+dx,y,z+h*.5),(.07*w,w*.9,h),planks[2],rot)
    beam((x-w*.42,y-w*.53,z+h*.1),(x+w*.42,y-w*.53,z+h*.9),.08*w,wood_d)
    for dx in(-.44*w,.44*w):
        for dz in(.1,.9):blob('Nail',(x+dx,y-w*.55,z+h*dz),(.025*w,.02*w,.025*w),iron_d,.05)
    box('Top',(x,y,z+h-.02),(w*.96,w*.9,.05*w),planks[0])
def barrel(x,y,z,s=1.0):
    prof=[(.0,.34),(.1,.4),(.3,.45),(.5,.47),(.7,.45),(.9,.4),(1.0,.34)]
    n=18
    v=[];f=[]
    for hz,rad in prof:
        for i in range(n):t=i*math.tau/n;v.append((x+rad*s*math.cos(t),y+rad*s*math.sin(t),z+hz*s*1.3))
    for k in range(len(prof)-1):
        for i in range(n):f.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    f.append(tuple(reversed(range(n))));f.append(tuple(range((len(prof)-1)*n,len(prof)*n)))
    smooth(mesh('Barrel',v,f,hull_m))
    for hz,rad in [(.14,.405),(.34,.455),(.66,.455),(.86,.405)]:
        axcyl((x,y,z+hz*s*1.3-.025*s),(x,y,z+hz*s*1.3+.025*s),rad*s*1.02,rad*s*1.02,iron_d,20)
def sack(x,y,z,s=1.0,k=0):
    blob('Sack',(x,y,z+.28*s),(.30*s,.26*s,.30*s),sackm[k%2],.1)
    blob('Sack neck',(x,y,z+.52*s),(.12*s,.11*s,.13*s),sackm[k%2],.1)
    axcyl((x,y,z+.50*s),(x,y,z+.54*s),.115*s,.115*s,hemp_n,10)
def lantern(x,y,z,s=1.0):
    box('Lantern base',(x,y,z),(.16*s,.16*s,.03*s),iron_d);box('Lantern roof',(x,y,z+.25*s),(.18*s,.18*s,.04*s),iron_d)
    box('Lantern flame',(x,y,z+.125*s),(.11*s,.11*s,.2*s),lantern_glow)
    for dx in(-.075,.075):
        for dy in(-.075,.075):box('Lantern post',(x+dx*s,y+dy*s,z+.125*s),(.02*s,.02*s,.22*s),iron_d)
def hanging_lantern(x,y,z,s=1.0):
    rope([(x,y,z+.35*s),(x,y,z+.28*s)],.012,iron_d);lantern(x,y,z,s)

def b_caixa():crate(0,0,0,1.0)
def b_caixa_p():crate(0,0,0,.64)
def b_barril():barrel(0,0,0,.66)
def b_saco():
    sack(0,0,0,1.0,0)
def b_pilha_pano():
    crate(-.35,0,0,.8,.75);crate(.38,0,0,.7,.65)
    for i,(cx,cz,k) in enumerate([(-.3,.78,0),(.2,.72,2)]):
        blob('Cloth bundle',(cx,-.03,cz+.12),(.42,.30,.16),canvas_n[k],.06)
        blob('Cloth fold',(cx+.1,-.12,cz+.2),(.32,.2,.1),canvas_n[(k+1)%4],.05)
    sack(.8,-.1,0,.7,1)
def b_canhao():
    # carruagem
    for dy in(-.28,.28):box('Cheek',(0,dy,.32),(1.0,.1,.28),wood_d);box('Cheek step',(-.35,dy,.5),(.4,.1,.16),wood_d)
    box('Axle block',(.05,0,.2),(.62,.5,.1),wood_d)
    for dx in(-.3,.35):
        for dy in(-.42,.42):
            axcyl((dx,dy-.04,.24),(dx,dy+.04,.24),.24,.24,planks[0],18);axcyl((dx,dy-.05,.24),(dx,dy+.05,.24),.06,.06,iron_d,10)
            axcyl((dx,dy-.05,.24),(dx,dy+.05,.24),.245,.245,iron_d,18) if False else None
    # tubo
    axcyl((-.6,0,.58),(.7,0,.62),.15,.12,iron_d,18)
    axcyl((.62,0,.62),(.84,0,.62),.15,.15,iron_d,18);axcyl((.62,0,.62),(.84,0,.62),.115,.12,gold if False else iron_d,18)
    axcyl((-.62,0,.58),(-.52,0,.58),.19,.17,iron_d,18);blob('Cascabel',(-.72,0,.57),(.09,.09,.09),iron_d,.02)
    for x in(-.1,.35):axcyl((x,0,.58),(x+.05,0,.6),.17,.17,iron_d,18)
    axcyl((.2,-.2,.43),(.2,.2,.43),.05,.05,iron_d,8)
    # balas
    for i in range(3):blob('Ball',(-.95-.0*i,-.55+.0,.1+.0),(.1,.1,.1),iron_d,.02) if False else None
    for i,(bx,by) in enumerate([(-1.0,-.5),(-.82,-.55),(-.91,-.35)]):blob('Cannonball',(bx,by,.1),(.1,.1,.1),iron_d,.02)
def b_cabeco():
    axcyl((0,0,0),(0,0,.28),.34,.30,stone_n,16);axcyl((0,0,.28),(0,0,.6),.20,.16,iron_d,16)
    blob('Bollard head',(0,0,.66),(.27,.27,.15),iron_d,.04)
    rope([(.2*math.cos(t*math.tau/40),.2*math.sin(t*math.tau/40)-.0,.34+t*.0045) for t in range(41)],.045)
    rope([(.2,0,.4),(.45,-.15,.2),(.7,-.1,.04)],.04)
def b_poste_luz_f(strength):
    def b():
        global lantern_glow
        lantern_glow.node_tree.nodes['Emission'].inputs['Strength'].default_value=strength
        axcyl((0,0,0),(0,0,1.55),.10,.07,wood_d,10);box('Base',(0,0,.07),(.34,.30,.14),stone_n)
        beam((0,0,1.0),(-.28,0,.72),.07,wood_d);beam((0,0,1.0),(.28,0,.72),.07,wood_d)
        beam((0,0,1.55),(.55,0,1.55),.07,wood_d);beam((.12,0,1.4),(.45,0,1.55),.05,wood_d)
        rope([(.52,0,1.55),(.52,0,1.48)],.012,iron_d);lantern(.52,0,1.2,1.5)
        for dz in(.35,.55):axcyl((0,0,dz),(0,0,dz+.03),.11,.11,iron_d,10)
    return b
def b_poste_pier():
    axcyl((0,0,0),(0,0,1.5),.18,.16,wood_d,10);axcyl((0,0,1.5),(0,0,1.56),.2,.2,iron_d,10)
    for i in range(5):axcyl((0,0,1.0+i*.05),(0,0,1.04+i*.05),.19,.19,hemp_n,10)
    rope([(.2,0,1.2),(.38,0,.85),(.45,0,.4)],.04)
def b_ancora():
    beam((0,0,.20),(0,0,1.12),.11,iron_d);beam((-.36,0,.84),(.36,0,.84),.09,iron_d)
    rope([(.15*math.cos(t*math.tau/32),0,1.14+.15*math.sin(t*math.tau/32)) for t in range(33)],.045,iron_d)
    for sg in(-1,1):
        rope([(sg*.5*t,0,.23+.40*t*t) for t in [i/18 for i in range(19)]],.07,iron_d)
        mesh('Fluke',[(sg*.48,-.07,.55),(sg*.31,-.09,.70),(sg*.62,-.09,.75),(sg*.58,.06,.48)],[(0,1,2),(0,2,3),(0,3,1),(1,3,2)],iron_d)
def b_barraca():
    for x in(-1.0,1.0):
        for y in(-.4,.38):box('Support',(x,y,.95),(.11,.12,1.9),wood_d);beam((x,y,1.4),(x*.75,y,1.72),.07,wood_d)
    for j in range(8):box('Back slat',(-.98+j*.28,.40,.7),(.27,.07,1.4),planks[j%3])
    box('Counter',(0,-.15,.68),(2.2,.6,.13),wood_d)
    for i in range(9):box('Counter face',(-.95+i*.24,-.46,.4),(.23,.06,.5),planks[i%3])
    for i in range(10):
        x0=-1.2+i*.24;x1=x0+.24;m=canvas_n[0 if i%2==0 else 1]
        v=[];f=[]
        for j in range(9):
            t=j/8;y=.6-1.3*t;z=1.95-.24*t+.1*math.sin(math.pi*t);v.extend([(x0,y,z),(x1,y,z)])
        for j in range(8):f.append((2*j,2*j+1,2*j+3,2*j+2))
        mesh('Awning',v,f,m)
        mesh('Valance',[(x0,-.7,1.73),(x1,-.7,1.73),(x1,-.7,1.58),((x0+x1)/2,-.73,1.53),(x0,-.7,1.58)],[(0,1,2,3,4)],m)
    crate(-.65,-.1,.75,.4,.3);barrel(.0,-.12,.75,.35);sack(.55,-.12,.75,.5,0);sack(.82,-.05,.75,.45,1)
    hanging_lantern(.0,-.62,1.28,1.1);hanging_lantern(-.85,-.62,1.32,.9)
    box('Sign',(0,.12,1.45),(.8,.06,.22),wood_d)
def b_armazem():
    box('Stone base',(0,0,.28),(2.7,1.3,.56),stone_n)
    for i in range(10):box('Stone line',(-1.2+i*.27,-.66,.28),(.02,.02,.56),iron_d)
    box('Wall',(0,0,1.45),(2.5,1.15,1.7),planks[1])
    for i in range(14):box('Vertical board',(-1.19+i*.183,-.585,1.45),(.012,.02,1.7),iron_d)
    for z in(.9,1.55,2.2):box('Rail',(0,-.6,z),(2.52,.06,.08),wood_d)
    for x in(-1.25,1.25):box('Corner post',(x,-.6,1.45),(.14,.14,1.7),wood_d)
    # porta
    box('Door recess',(-.55,-.62,1.2),(.95,.05,1.15),iron_d);
    for dz in(.8,1.5):box('Door strap',(-.55,-.65,dz),(.95,.03,.07),iron_d)
    box('Door beam',(-.55,-.66,1.2),(.07,.03,1.15),wood_d)
    box('Door glow',(-.55,-.622,.85),(.05,.01,.3),window_glow)
    for sx in(-.55+.55,):
        pass
    for wx in(.6,1.02):
        box('Window frame',(wx,-.62,1.95),(.3,.05,.38),wood_d);box('Window light',(wx,-.65,1.95),(.22,.02,.30),window_glow)
        box('Cross V',(wx,-.665,1.95),(.025,.012,.3),wood_d);box('Cross H',(wx,-.665,1.95),(.22,.012,.025),wood_d)
    box('Window frame',(.8,-.62,1.2),(.5,.05,.4),wood_d);box('Window light',(.8,-.65,1.2),(.42,.02,.32),window_glow)
    box('Cross V',(.8,-.665,1.2),(.03,.012,.32),wood_d)
    # telhado
    ex=1.45;ry=.75;rise=.95;z0=2.3
    mesh('Roof',[(-ex,-ry,z0),(ex,-ry,z0),(-ex,ry,z0),(ex,ry,z0),(-ex,0,z0+rise),(ex,0,z0+rise)],[(0,1,5,4),(2,4,5,3),(0,4,2),(1,3,5),(0,2,3,1)],slate)
    for i in range(13):
        ax=-ex+i*2*ex/12;beam((ax,-ry,z0+.012),(ax,0,z0+rise+.012),.016,iron_d)
    for k in range(1,5):
        t=k/5;beam((-ex,-ry*(1-t),z0+rise*t+.012),(ex,-ry*(1-t),z0+rise*t+.012),.016,iron_d)
    beam((-ex,0,z0+rise+.03),(ex,0,z0+rise+.03),.09,wood_d)
    box('Chimney',(-.7,.25,z0+.95),(.22,.25,.7),stone_n)
    # guincho no frontão
    beam((.55,-.68,2.65),(.55,-1.15,2.65),.07,wood_d);beam((.55,-.68,2.5),(.8,-1.0,2.65),.05,wood_d)
    rope([(.55,-1.12,2.62),(.55,-1.12,2.1)],.015)
    crate(.55,-1.12,1.55,.5,.5) if False else None
    hanging_lantern(-.15,-.8,2.12,1.2);hanging_lantern(1.1,-.8,1.28,1.0)
    for x in(1.2,):crate(1.55,-.95,0,.6)
    barrel(-1.6,-.9,0,.6);sack(-1.9,-.8,0,.8,0)
def b_galeao():
    N=26;LENG=5.4;X0=-LENG/2
    def stn(t):
        w=.52*min(1,(t/.22)**.6,((1-t)/.20)**.5,1.0)
        zt=1.35+.45*(2*t-1)**2+(.2 if t<.12 else 0)
        zb=.05+.45*(2*t-1)**2
        return w,zt,zb
    v=[];f=[];cols=5
    for i in range(N+1):
        t=i/N;w,zt,zb=stn(t);x=X0+t*LENG
        pts=[(0,zb),(.45*w,zb+.25*(zt-zb)),(.9*w,zb+.7*(zt-zb)),(w,zt)]
        pts=[(-yy,zz) for yy,zz in reversed(pts)]+[(yy,zz) for yy,zz in pts[1:]] if False else None
        sect=[(-w,zt),(-.9*w,zb+.7*(zt-zb)),(-.45*w,zb+.25*(zt-zb)),(0,zb),(.45*w,zb+.25*(zt-zb)),(.9*w,zb+.7*(zt-zb)),(w,zt)]
        for yy,zz in sect:v.append((x,yy,zz))
    cs=7
    for i in range(N):
        for j in range(cs-1):f.append((i*cs+j,(i+1)*cs+j,(i+1)*cs+j+1,i*cs+j+1))
    f.append(tuple(range(0,cs*(N+1),cs)))
    f.append(tuple(reversed(range(cs-1,cs*(N+1),cs))))
    smooth(mesh('Hull',v,f,hull_m))
    # convés
    dv=[];df=[]
    for i in range(N+1):
        t=i/N;w,zt,zb=stn(t);x=X0+t*LENG;dv+=[(x,-w*.98,zt-.04),(x,w*.98,zt-.04)]
    for i in range(N):df.append((2*i,2*i+1,2*i+3,2*i+2))
    mesh('Deck',dv,df,planks[0])
    # faixas laterais (fiadas) e frisos
    for lvl,mat in((0.92,gold if False else wood_d),(.55,iron_d),(.2,wood_d)):
        pts=[]
        for i in range(N+1):
            t=i/N;w,zt,zb=stn(t);x=X0+t*LENG
            ww=w*(.45+.55*lvl) if lvl<.9 else w
            pts.append((x,-ww-.012,zb+lvl*(zt-zb)))
        rope(pts,.028 if lvl>.9 else .018,mat)
    # portinholas + canhões
    for k in range(7):
        t=.26+k*.09;w,zt,zb=stn(t);x=X0+t*LENG;zc=zb+.62*(zt-zb)
        yy=-(w*(.45+.55*.62)*1.0)-.01
        box('Gunport',(x,yy,zc),(.2,.04,.17),iron_d)
        axcyl((x,yy-.01,zc),(x,yy-.09,zc),.05,.055,iron_d,10)
        box('Gunport lid',(x,yy-.02,zc+.12),(.22,.03,.03),wood_d)
    # castelo de popa
    cx0=X0+LENG*.74;cx1=X0+LENG*.97;w,zt,zb=stn(.88)
    box('Stern castle',((cx0+cx1)/2,0,zt+.45),(cx1-cx0,w*1.7,.9),planks[1])
    box('Stern rail',((cx0+cx1)/2,-w*.84,zt+.92),(cx1-cx0,.05,.1),wood_d)
    for k in range(4):
        wx=cx0+.12+k*(cx1-cx0-.24)/3;box('Stern window',(wx,-w*.86-.01,zt+.5),(.16,.03,.2),window_glow);box('Frame',(wx,-w*.86-.025,zt+.5),(.2,.02,.24),wood_d)
    lantern(cx1-.1,0,zt+.9,1.8)
    # castelo de proa
    px0=X0+LENG*.03;px1=X0+LENG*.2;w2,zt2,zb2=stn(.14)
    box('Forecastle',((px0+px1)/2,0,zt2+.18),(px1-px0,w2*1.5,.34),planks[2])
    beam((X0+LENG*.02,0,zt2+.2),(X0-.55,0,zt2+.62),.09,wood_d)
    # mastros e velas
    masts=[(X0+LENG*.30,3.05),(X0+LENG*.52,3.55),(X0+LENG*.72,2.55)]
    for mx,mh in masts:
        w,zt,zb=stn((mx-X0)/LENG)
        axcyl((mx,0,zt-.1),(mx,0,zt+mh),.075,.045,wood_d,10)
        lvls=[(.62,1.75),(.98,1.18),(1.3,.0)] if mh>3 else [(.6,1.55),(.95,1.05)]
        ytop=zt+mh
        # vergas e velas (em curva para fora)
        bands=[(ytop-.28,ytop-1.15,1.45),(ytop-1.28,ytop-2.15,1.75)] if mh>2.8 else [(ytop-.28,ytop-1.1,1.25),(ytop-1.2,ytop-1.95,1.45)]
        for yt,yb,wd in bands:
            beam((mx,-.01,yt),(mx,-.01,yt),.0,wood_d) if False else None
            axcyl((mx-wd/2,-.02,yt),(mx+wd/2,-.02,yt),.03,.03,wood_d,8)
            nn=8;vv=[];ff=[]
            for j in range(nn+1):
                tt=j/nn;zz=yt-(yt-yb)*tt;wdt=wd*(1+.1*tt)
                for i in range(nn+1):
                    u=i/nn;vv.append((mx-wdt/2+wdt*u,-.04-.30*math.sin(math.pi*u)*math.sin(math.pi*(.12+.8*tt)),zz))
            for j in range(nn):
                for i in range(nn):k=j*(nn+1)+i;ff.append((k,k+1,k+nn+2,k+nn+1))
            smooth(mesh('Sail',vv,ff,sailm if mx<X0+LENG*.6 else blacksail))
            axcyl((mx-wd*.55,-.02,yb),(mx+wd*.55,-.02,yb),.022,.022,wood_d,8)
    # enxárcia
    for mx,mh in masts:
        w,zt,zb=stn((mx-X0)/LENG)
        for k in range(4):
            rope([(mx,-.03,zt+mh*.72),(mx+(k-1.5)*.34,-w*.97,zt+.04)],.012,hemp_n)
    rope([(masts[0][0],0,stn(.3)[1]+masts[0][1]),(X0-.5,0,stn(.14)[1]+.62)],.014,hemp_n)
    rope([(masts[2][0],0,stn(.72)[1]+masts[2][1]),(X0+LENG*.97,0,stn(.97)[1]+.9)],.014,hemp_n)
    # bandeirola negra no topo
    mx,mh=masts[1];w,zt,zb=stn(.52);yt=zt+mh
    mesh('Pennant',[(mx,0,yt),(mx+.6,.0,yt-.05),(mx+.48,0,yt-.2),(mx+.6,0,yt-.34),(mx,0,yt-.3)],[(0,1,2,3,4)],blacksail)
# ---------- renderizar ----------
sprite('caixa',1.3,(0,0,.5),(512,512),build=b_caixa)
sprite('caixa_p',1.0,(0,0,.32),(512,512),build=b_caixa_p)
sprite('barril',1.2,(0,0,.42),(512,512),build=b_barril)
sprite('saco',1.1,(0,0,.38),(512,512),build=b_saco)
sprite('pilha_pano',2.4,(.2,0,.65),(768,640),build=b_pilha_pano)
sprite('canhao',2.4,(0,0,.5),(768,512),build=b_canhao)
sprite('cabeco',1.2,(0,0,.35),(512,512),build=b_cabeco)
for i,sv in enumerate([3.0,4.2,5.0,3.8]):
    sprite(f'poste_luz_{i}',2.0,(.15,0,1.0),(512,768),warm=60,build=b_poste_luz_f(sv))
sprite('poste_pier',1.4,(.1,0,.8),(512,768),build=b_poste_pier)
sprite('ancora',1.5,(0,0,.65),(512,640),build=b_ancora)
sprite('barraca_n',3.0,(0,0,1.0),(960,800),warm=190,build=b_barraca)
sprite('armazem',4.4,(0,0,1.7),(900,900),warm=210,build=b_armazem)
sprite('galeao',7.4,(0,0,1.9),(1440,1240),warm=230,build=b_galeao,pitch=.09)
