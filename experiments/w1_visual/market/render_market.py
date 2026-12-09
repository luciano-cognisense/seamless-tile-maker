"""Original pre-rendered foreground props for the editable fishing district."""
from pathlib import Path
exec((Path(__file__).resolve().parents[1]/'atmosphere/render_coast.py').read_text().split('# First, a midground peninsula')[0])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
setup(2,.53)
s=bpy.context.scene;s.render.resolution_x=768;s.render.resolution_y=768
direction=Vector((0,-1,.53)).normalized()
def sprite(name,width,center):
    s.camera.data.ortho_scale=width;s.camera.location=Vector(center)+direction*25
    render(name);clear_meshes()
oak=material('Weathered oak',['453019','855734','C39B64','E1BA82'],(18,18,1.8),bump=.06)
plankm=[material('Boards '+str(i),p,(4,12,20),bump=.04) for i,p in enumerate([['664126','A87B4D','D9AE77'],['543925','916842','CDA16A'],['775134','B6966A','DCC09B']])]
iron=material('Old iron',['292D2C','545653','887F65'],(14,14,14),bump=.05)
hemp=material('Hemp',['705334','B48E58','D7BD87'],(20,20,20),bump=.02)
cloth=[material('Canvas '+str(i),p,(11,16,10),bump=.025) for i,p in enumerate([['822F28','B64D3A','DC8870'],['C2A980','E5D3AE','F7E8C6'],['2F6572','508F9E','95C5C3'],['8D6C29','D9AD55','EAD094']])]
silver=material('Silver fish',['48656E','92B4B9','D7D9B9'],(24,20,20),bump=.025)
def rope(points,rad=.023,m=hemp):
    cu=bpy.data.curves.new('Rope','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for p,c in zip(sp.points,points):p.co=(*c,1)
    o=bpy.data.objects.new('Rope',cu);bpy.context.collection.objects.link(o);o.data.materials.append(m)
def clear_meshes():
    for ob in list(bpy.context.scene.objects):
        if ob.type in ('MESH','CURVE'):bpy.data.objects.remove(ob,do_unlink=True)
def nail(x,y,z):blob('Iron nail',(x,y,z),(.022,.018,.017),iron,.03)
def boxcrate(x,y,z,w=.43):
    for j in range(3):
        box('Crate plank',(x,y-.20,z+.05+j*.115),(w,.055,.105),plankm[j])
    for dx in [-w*.41,w*.41]:box('Corner brace',(x+dx,y-.239,z+.17),(.065,.06,.36),oak)
    box('Crate back',(x,y+.17,z+.17),(w,.05,.36),oak)
    for dx in [-w*.48,w*.48]:box('Crate side',(x+dx,y,z+.17),(.05,.37,.36),oak)
def fish(x,y,z,k):
    blob('Scaled fish',(x,y,z),(.17*k,.055*k,.065*k),silver,.035)
    mesh('Tail',[(x-.14*k,y,z),(x-.26*k,y,z+.075*k),(x-.26*k,y,z-.075*k)],[(0,1,2)],silver)
    blob('Eye',(x+.10*k,y-.05*k,z+.02*k),(.018*k,.013*k,.018*k),iron,.01)
def market(style):
    for x in [-1.1,1.1]:
        for y in [-.41,.39]:
            box('Oak support',(x,y,1.04),(.115,.125,2.08),oak)
            beam((x,y,1.54),(x*.72,y,1.86),.075,oak)
    for j in range(8):
        box('Back slats',(-1.08+j*.308,.40,.75),(.29,.07,1.5),plankm[j%3])
    box('Counter',(0,-.16,.74),(2.42,.65,.14),oak)
    for i in range(9):box('Counter face',(-1.10+i*.275,-.49,.45),(.255,.065,.54),plankm[i%3])
    for x in [-1.12,1.12]:box('Counter edge',(x,-.54,.43),(.09,.07,.68),oak)
    # Alternating canvas bands share exact edges, draped over front edge.
    for i in range(12):
        x0=-1.32+i*.22;x1=x0+.22;m=cloth[(0 if style==0 else 2) if i%2==0 else 1]
        v=[];f=[]
        for j in range(9):
            t=j/8;y=.65-1.42*t;z=2.05-.26*t+.12*math.sin(math.pi*t)
            v.extend([(x0,y,z),(x1,y,z)])
        for j in range(8):f.append((2*j,2*j+1,2*j+3,2*j+2))
        mesh('Striped canvas roof',v,f,m)
        mesh('Scalloped valance',[(x0,-.77,1.79),(x1,-.77,1.79),(x1,-.77,1.64),((x0+x1)/2,-.80,1.59),(x0,-.77,1.64)],[(0,1,2,3,4)],m)
    for x in [-.79,0,.79]:
        boxcrate(x,-.15,.82,.48)
        for j in range(3):fish(x+(.14*(j-1)),-.15+r.uniform(-.07,.07),1.20+r.uniform(-.04,.05),.70)
    box('Sign board',(0,.14,1.54),(.86,.07,.25),oak)
    fish(0,.088,1.55,1.15)
    for x in [-1.09,1.09]:nail(x,-.57,.57)
market(0);sprite('barraca_vermelha',3.15,(0,0,1.04))
market(1);sprite('barraca_azul',3.15,(0,0,1.04))
# Drying nets in wooden frame: sagging diamond mesh and cork floats.
for x in [-1.0,1.0]:
    box('Net drying post',(x,0,.89),(.14,.14,1.78),oak)
    box('Foot',(x,0,.07),(.28,.23,.14),oak)
beam((-1.12,0,1.78),(1.12,0,1.78),.11,oak)
def netpoint(u,v):return (-.94+1.88*u,.05+.14*math.sin(math.pi*u)*math.sin(math.pi*v),1.68-1.24*v-.19*math.sin(math.pi*u))
for i in range(11):
    u=i/10;rope([netpoint(u,j/16) for j in range(17)],.012)
for j in range(9):
    v=j/8;rope([netpoint(i/20,v) for i in range(21)],.012)
for i in range(9):
    x,y,z=netpoint(i/8,0);blob('Cork float',(x,y-.04,z),(.076,.06,.045),cloth[3])
sprite('rede_secagem',2.75,(0,0,.9))
# Mooring hardware, coiled rope and painted buoy: compact edge decorations.
for j in range(5):
    rad=.28-j*.037
    rope([(rad*math.cos(t*math.tau/64),rad*math.sin(t*math.tau/64),.04+j*.017) for t in range(65)],.032)
rope([(0,0,.09),(.13,-.07,.10),(.31,-.03,.05),(.43,.15,.04),(.52,.11,.04)],.03)
sprite('corda_enrolada',1.20,(.10,0,.05))
# Anchor, made of original forged geometry, leaning slightly against pier.
beam((0,0,.20),(0,0,1.12),.11,iron)
beam((-.36,0,.84),(.36,0,.84),.09,iron)
rope([( .15*math.cos(t*math.tau/32),0,1.14+.15*math.sin(t*math.tau/32)) for t in range(33)],.045,iron)
for sg in [-1,1]:
    rope([(sg*.5*t,0,.23+.40*t*t) for t in [i/18 for i in range(19)]],.07,iron)
    mesh('Anchor fluke',[(sg*.48,-.07,.55),(sg*.31,-.09,.70),(sg*.62,-.09,.75),(sg*.58,.06,.48)],[(0,1,2),(0,2,3),(0,3,1),(1,3,2)],iron)
sprite('ancora',1.48,(0,0,.68))
for j in range(5):
    z=.10+j*.105;rad=[.13,.21,.22,.21,.13][j]
    cylinder('Painted buoy band',0,0,z,rad,rad,.105,cloth[0] if j%2==0 else cloth[1],24)
cylinder('Buoy eye',0,0,.625,.05,.045,.13,iron,12)
rope([(.12*math.cos(t*math.tau/32),0,.76+.12*math.sin(t*math.tau/32)) for t in range(33)],.025)
sprite('boia',1.05,(0,0,.40))
# Rope pennants between two independent posts.
for x in [-1.35,1.35]:
    box('Flag pole',(x,0,1.1),(.12,.12,2.2),oak)
pts=[(-1.35+2.7*t/32,0,2.07-.32*math.sin(math.pi*t/32)) for t in range(33)]
rope(pts,.023)
for i in range(8):
    x=-1.2+i*.33;z=2.07-.32*math.sin(math.pi*(x+1.35)/2.7)
    mesh('Pennant',[(x,-.015,z),(x+.25,-.015,z),(x+.13,-.04,z-.33)],[(0,1,2)],cloth[i%4])
sprite('bandeirolas',3.12,(0,0,1.12))
