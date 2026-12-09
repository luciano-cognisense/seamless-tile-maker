"""Original 3D coastal scenery, independently tiled parallax layers.
Run with Blender, no external meshes/textures. Orthographic projection.
"""
from pathlib import Path
import bpy, math, random, argparse, sys
from mathutils import Vector, Matrix
p=argparse.ArgumentParser();p.add_argument('--out',required=True);p.add_argument('--samples',type=int,default=24);a=p.parse_args(sys.argv[sys.argv.index('--')+1:]);out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
r=random.Random(861)
def color(h):
    return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in [int(h[i:i+2],16)/255 for i in (0,2,4)])+(1,)
def material(name,palette,scale=(4,4,4),rough=.85,bump=.06):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n.get('Principled BSDF');b.inputs['Roughness'].default_value=rough
    tc=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=scale;l.new(tc.outputs['Object'],v.inputs[0])
    noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1;noise.inputs['Detail'].default_value=3;l.new(v.outputs[0],noise.inputs['Vector'])
    ramp=n.new('ShaderNodeValToRGB')
    for i,c in enumerate(palette):
        t=.18+.64*i/(len(palette)-1);e=ramp.color_ramp.elements[i] if i<2 else ramp.color_ramp.elements.new(t);e.position=t;e.color=color(c)
    l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],b.inputs['Base Color'])
    if bump:
        bn=n.new('ShaderNodeBump');bn.inputs['Strength'].default_value=.36;bn.inputs['Distance'].default_value=bump;l.new(noise.outputs['Fac'],bn.inputs['Height']);l.new(bn.outputs[0],b.inputs['Normal'])
    return m
def solid(name,c):return material(name,[c,c],bump=0)
rock=material('Stratified granite',['413D3B','77766B','B6AA90','D6BE9B'],(3,3,11),bump=.13)
rockdark=material('Damp rock',['303A3A','5B6868','87918A'],(5,5,12))
grass=material('Coastal grass',['3B6238','7F9745','C3BC58'],(9,9,9))
leafs=[material('Foliage'+str(i),p,(6,6,6),bump=.09) for i,p in enumerate([['294A38','557C43','9CA94E'],['3E643B','779140','C1B95C'],['315A52','557D64','91AD73']])]
plaster=[material('Limewash'+str(i),p,(9,9,9)) for i,p in enumerate([['947C56','E3C89C','F5E5C0'],['8A724F','C7A576','E5CE9F'],['7D9091','B4C9BF','D9E8D3'],['9B785F','D7AA82','EFD1AB']])]
wood=material('Old beams',['4D3520','896040','C6A578'],(11,11,2))
roofm=[material('Terracotta '+str(i),p,(7,13,5)) for i,p in enumerate([['754637','B66B4B','E3A26B'],['845642','C57B4B','E0A464'],['6C503F','997257','C89871']])]
roofedge=solid('Clay tile ridge','A45F41');dark=solid('Deep recess','333A36');glass=solid('Glass glint','86B4B5');white=material('White tower',['C2B49A','F4E7C8'],(9,9,9));red=material('Vermilion tower',['91514B','CC7356'],(7,7,7));sand=material('Sailcloth',['A7B4AB','EBE2C4'],(6,10,6));boatmat=material('Boat hull',['394A4C','67858A','A2B3AC'],(3,18,8));trim=solid('Painted blue shutters','437C86')
# Direct meshes are much quicker than operators; small bevels only on architectural trim.
def mesh(name,v,f,m):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def box(name,pos,dims,m,rot=0):
    x,y,z=pos;w,d,h=[q/2 for q in dims];cs=math.cos(rot);sn=math.sin(rot)
    v=[(x+xx*cs-yy*sn,y+xx*sn+yy*cs,z+zz) for zz in (-h,h) for yy in (-d,d) for xx in (-w,w)]
    return mesh(name,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
def beam(p,q,w,m):
    p,q=Vector(p),Vector(q);u=(q-p).normalized();v=u.cross(Vector((0,1,0)))
    if v.length<.1:v=u.cross(Vector((1,0,0)))
    v.normalize();t=u.cross(v).normalized();vs=[tuple(c+i*v*w/2+j*t*w/2) for c in (p,q) for j in (-1,1) for i in (-1,1)]
    return mesh('Timber',vs,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
def cylinder(name,x,y,z,rb,rt,h,m,n=12):
    v=[(x+rad*math.cos(i*math.tau/n),y+rad*math.sin(i*math.tau/n),zz) for zz,rad in ((z,rb),(z+h,rt)) for i in range(n)]
    return mesh(name,v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
# Reusable low-poly mesh, with irregular vertices and procedural material.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);ico=bpy.context.object.data.copy();bpy.data.objects.remove(bpy.context.object,do_unlink=True)
def blob(name,loc,scale,m,irregular=.12):
    me=ico.copy()
    for v in me.vertices:v.co*=1+r.uniform(-irregular,irregular)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=loc;o.scale=scale;o.rotation_euler[2]=r.uniform(-.5,.5);o.data.materials.append(m);return o
def tree(x,y,z,s=.55):
    cylinder('Trunk',x,y,z,.08*s,.045*s,.9*s,wood,7)
    for i in range(7):
        dx=r.uniform(-.42,.42)*s;dy=r.uniform(-.38,.38)*s;h=r.uniform(.7,1.35)*s
        blob('Wind shaped canopy',(x+dx,y+dy,z+h),(.42*s,.38*s,.48*s),r.choice(leafs),.17)
def house(x,y,z,w,h,d,style=0,yaw=0):
    before=set(bpy.context.scene.objects)
    m=plaster[style%len(plaster)];rm=roofm[style%3]
    box('Limewashed fisher house',(x,y,z+h/2),(w,d,h),m)
    # Gabled roof with eaves; ridge runs left-right so front roof plane is visible.
    e=.13;rise=h*.38;xx=w/2+e;dd=d/2+e
    vv=[(x-xx,y-dd,z+h),(x+xx,y-dd,z+h),(x-xx,y+dd,z+h),(x+xx,y+dd,z+h),(x-xx,y,z+h+rise),(x+xx,y,z+h+rise)]
    mesh('Gable roof',vv,[(0,1,5,4),(2,4,5,3),(0,4,2),(1,3,5),(0,2,3,1)],rm)
    # Tile ridges on front roof plane. Thin raised clay strips create true shadows.
    n=max(4,int(w/.19))
    for i in range(n+1):
        ax=x-xx+i*2*xx/n
        beam((ax,y-dd,z+h+.012),(ax,y,z+h+rise+.012),.026,roofedge)
    beam((x-xx,y,z+h+rise+.03),(x+xx,y,z+h+rise+.03),.07,roofedge)
    yf=y-d/2-.02
    for ax in [x-w/2+.055,x+w/2-.055]:
        box('Corner trim',(ax,yf,z+h/2),(.07,.08,h),wood)
    box('Lintel',(x,yf,z+h-.06),(w,.07,.09),wood)
    box('Foundation',(x,y,z+.07),(w+.08,d+.08,.14),rockdark)
    # Door/window frames with glazed inset and colored shutters.
    dw=w*.19;box('Recessed door',(x-w*.23,yf-.02,z+h*.28),(dw,.04,h*.52),dark)
    for ax in [x+w*.22] if w<1.4 else [x-w*.28,x+w*.28]:
        wz=z+h*.68;ww=w*.22;wh=h*.27
        box('Window stone frame',(ax,yf,wz),(ww+.09,.07,wh+.10),wood);box('Dark window',(ax,yf-.045,wz),(ww,.025,wh),dark)
        box('Window pane',(ax,yf-.062,wz),(ww*.78,.02,wh*.76),glass)
        box('Crossbar',(ax,yf-.08,wz),(ww,.026,.035),wood);box('Mullion',(ax,yf-.08,wz),(.035,.03,wh),wood)
        for s in [-1,1]:box('Painted shutter',(ax+s*(ww/2+.07),yf-.04,wz),(.11,.06,wh+.02),trim)
    if style%2==0:box('Chimney',(x+w*.28,y+d*.16,z+h+rise*.72),(.18,.21,.50),rockdark)
    if style==3:
        # Striped canvas awning over a small market.
        for i in range(8):
            x0=x-w*.43+i*w*.86/8;x1=x0+w*.86/8;z0=z+h*.53
            mesh('Canvas awning',[(x0,yf,z0+.25),(x1,yf,z0+.25),(x1,yf-.45,z0),(x0,yf-.45,z0)],[(0,1,2,3)],red if i%2 else sand)
        for ax in [x-w*.41,x+w*.41]:beam((ax,yf-.43,z),(ax,yf-.43,z+h*.53),.06,wood)
    if yaw:
        transform=Matrix.Translation(Vector((x,y,z)))@Matrix.Rotation(yaw,4,'Z')@Matrix.Translation(Vector((-x,-y,-z)))
        for ob in bpy.context.scene.objects:
            if ob not in before:ob.matrix_world=transform@ob.matrix_world
def cliff(cx,cy,w,d,h):
    # Discontinuous stepped headlands: slabs, irregular columns, grassy caps.
    for i in range(max(5,int(w/.48))):
        x=cx-w/2+(i+.5)*w/max(5,int(w/.48));edge=abs((x-cx)/(w/2));hh=h*(1-.30*edge**3)*r.uniform(.86,1.06)
        zz=hh*.48-.15
        blob('Rock face',(x,cy-r.uniform(.2,.6),zz),(w/max(5,int(w/.48))*.82,d*.53,hh*.70),rock,.18)
        blob('Wet stone',(x,cy-.6,-.08),(.6,d*.46,.32),rockdark,.2)
        blob('Grassy ledge',(x,cy,hh*.90),(.62,d*.52,.30),grass,.14)
    blob('Main headland',(cx,cy+.45,h*.35),(w*.51,d*.6,h*.54),rock)
    # A broad flat-ish platform so the houses sit on the hill rather than float.
    box('Grassy plateau',(cx,cy+.2,h*.92),(w*.76,d*.66,.24),grass)
    return h*.92+.12
def lighthouse(x,y,z,h=3.0):
    for i in range(5):
        rb=.43-i*.027;rt=rb-.027;cylinder('Striped masonry lighthouse',x,y,z+i*h/5,rb,rt,h/5,red if i%2 else white,16)
    cylinder('Lantern balcony',x,y,z+h,.44,.44,.11,wood,16)
    cylinder('Lantern house',x,y,z+h+.11,.28,.28,.40,glass,12)
    for i in range(8):
        t=i*math.tau/8;beam((x+.285*math.cos(t),y+.285*math.sin(t),z+h+.11),(x+.285*math.cos(t),y+.285*math.sin(t),z+h+.52),.042,wood)
    cylinder('Red domed lantern roof',x,y,z+h+.52,.36,.025,.36,red,16)
def setup(top,pitch=.36):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=a.samples;s.cycles.use_denoising=False
    s.render.resolution_x=1536;s.render.resolution_y=640;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
    s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=color('B6DBEE');s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    direction=Vector((0,-1,pitch)).normalized();bpy.ops.object.camera_add();s.camera=bpy.context.object;c=s.camera;c.data.type='ORTHO';c.data.ortho_scale=32;c.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler();up=c.rotation_euler.to_quaternion()@Vector((0,1,0));c.location=Vector((16,0,0))+up*(top-640/48/2)+direction*55;c.data.clip_end=150
    for d,e,co in [((-5,-6,10),3.0,'FFE1BE'),((4,-3,4),.55,'B3DFFF'),((1,4,7),1.5,'FFE2AF')]:
        bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.data.energy=e;o.data.color=color(co)[:3];o.data.angle=.12;o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
def render(name):
    bpy.context.scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
def clear_meshes():
    for ob in list(bpy.context.scene.objects):
        if ob.type=='MESH':bpy.data.objects.remove(ob,do_unlink=True)
# First, a midground peninsula with two separated villages and a lighthouse.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
setup(11.0)
for cx,w,h in [(6.0,7.0,2.65),(22.9,13.2,3.9)]:
    z=cliff(cx,1.1,w,3.6,h)
    for i in range(int(w/1.5)):
        x=cx-w*.33+i*(w*.66/max(1,int(w/1.5)-1));house(x,.4+r.uniform(-.30,.40),z,1.16+r.uniform(-.20,.23),1.15+r.uniform(-.22,.62),r.uniform(.85,1.22),r.randrange(4),r.uniform(-.23,.23))
    for i in range(int(w*1.4)):
        x=cx+r.uniform(-w*.36,w*.36);tree(x,1.9+r.uniform(-.3,.3),z,r.uniform(.65,1.25))
    # Lower docks and huts in front of the cliffs.
    for i in range(int(w/2.3)):
        x=cx-w*.35+i*2.15
        for dx in [-.48,.48]:
            cylinder('Dock piling',x+dx,-1.5,-.35,.07,.07,1.1,wood,8)
        box('Dock',(x,-1.5,.64),(1.9,.90,.18),wood);house(x,-1.5+r.uniform(-.12,.1),.74,r.uniform(1.16,1.52),r.uniform(.88,1.31),r.uniform(.80,.99),3 if i%3==0 else i%3,r.uniform(-.12,.12))
    # A connecting dock, front rail and occasional mooring poles.
    start=cx-w*.42;end=cx+w*.39
    box('Continuous fishing boardwalk',((start+end)/2,-2.05,.50),(end-start,.76,.16),wood)
    for j in range(int((end-start)/.60)):
        x=start+j*.60
        if j%3==0:cylinder('Mooring stake',x,-2.48,.05,.075,.065,.87,wood,8)
        box('Boardwalk plank',(x,-2.05,.61),(.56,.83,.065),wood)
    for x in [cx-w*.25,cx+w*.21]:
        cylinder('Dock pole',x,-2.44,.50,.055,.041,.85,wood,8)
        beam((x,-2.44,1.33),(x+.38,-2.44,1.33),.055,wood)
        box('Small lantern',(x+.31,-2.43,1.18),(.13,.13,.21),roofedge)
lighthouse(24.9,2.1,3.72,3.0)
box('Lighthouse stone base',(24.9,2.1,3.72),(.92,.92,.22),rockdark)
# Small rock stacks frame a gap between the peninsulas.
for x in [1.2,12.1,30.4]:
    blob('Rock stack',(x,1,.08),(.52,.8,.68),rockdark);blob('Grass top',(x,1,.56),(.36,.5,.17),grass)
render('vila')
clear_meshes()
# Remote silhouettes: 3D stratified cliffs, foliage and headlands separately.
bpy.context.scene.camera.location += (bpy.context.scene.camera.rotation_euler.to_quaternion()@Vector((0,1,0)))*(8.2-11.0)
for cx,w,h in [(4.1,6.7,3.2),(13.2,8.7,4.5),(25.1,10.9,3.6)]:
    z=cliff(cx,1.2,w,4.2,h)
    for i in range(int(w*1.25)):
        tree(cx+r.uniform(-w*.35,w*.35),1.3+r.uniform(-.5,.5),z,r.uniform(.6,1.05))
render('ilhotes')
clear_meshes()
# Original sail boats as a different parallax layer, small and asymmetrical.
bpy.context.scene.camera.location += (bpy.context.scene.camera.rotation_euler.to_quaternion()@Vector((0,1,0)))*(9.0-8.2)
def boat(x,s):
    y=0;z=.08;L=2.25*s;D=.68*s
    vs=[(x-L*.5,y,z+.28*s),(x-L*.32,y-D*.5,z+.19*s),(x+L*.33,y-D*.5,z+.21*s),(x+L*.52,y,z+.34*s),(x+L*.33,y+D*.5,z+.21*s),(x-L*.32,y+D*.5,z+.19*s),(x-L*.28,y-D*.28,z-.18*s),(x+L*.3,y-D*.28,z-.18*s),(x+L*.3,y+D*.28,z-.18*s),(x-L*.28,y+D*.28,z-.18*s)]
    mesh('Carvel hull',vs,[(0,1,6),(1,2,7,6),(2,3,7),(3,4,8),(4,5,9,8),(5,0,9),(0,6,9),(3,8,7),(6,7,8,9),(0,5,4,3,2,1)],boatmat)
    beam((x,y,z),(x,y,z+2.15*s),.055*s,wood)
    # Curved sail surface with a grid of vertices, not a flat triangle.
    for sg in [-1,1]:
        w=1.0*s if sg==1 else .60*s;H=1.65*s;vv=[];ff=[];n=7
        for j in range(n+1):
            t=j/n;span=w*(.08+.92*t)
            for i in range(n+1):
                u=i/n;vv.append((x+sg*(.06*s+span*u),y-.20*s*math.sin(math.pi*u)*math.sin(math.pi*(.25+.65*t)),z+.38*s+H*(1-t)+.07*s*math.sin(math.pi*u)))
        for j in range(n):
            for i in range(n):k=j*(n+1)+i;ff.append((k,k+1,k+n+2,k+n+1))
        mesh('Billowing sail',vv,ff,sand)
        beam((x,y,z+2.12*s),(x+sg*w,y,z+.40*s),.017*s,wood)
    beam((x-.7*s,y,z+.30*s),(x+.7*s,y,z+.30*s),.045*s,wood)
for x,s in [(2.3,.8),(15.5,1.0),(28.7,.80)]:boat(x,s)
render('barcos')
