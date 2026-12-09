"""Original 3D props for Caveaust. Run: blender -b -t 6 --python render_assets.py -- --out ..."""
import bpy, math, random, argparse, sys
from mathutils import Vector
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('--out',default='renders'); p.add_argument('--samples',type=int,default=24)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
rng=random.Random(77)
def color(h):
    vals=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in vals)+(1,)
def mat(name,hex,rough=.65,metal=0,grain=False,emit=0):
    m=bpy.data.materials.new(name);m.diffuse_color=color(hex);m.use_nodes=True
    n=m.node_tree.nodes; links=m.node_tree.links;bs=n.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=color(hex);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emit:bs.inputs['Emission Color'].default_value=color(hex);bs.inputs['Emission Strength'].default_value=emit
    if grain:
        tc=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.inputs[1].default_value=(2.7,2.7,2.7) if grain=='stone' else (7,7,.65)
        noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=5;noise.inputs['Detail'].default_value=2
        ramp=n.new('ShaderNodeValToRGB');base=color(hex)
        ramp.color_ramp.elements[0].position=.18;ramp.color_ramp.elements[0].color=tuple(v*.46 for v in base[:3])+(1,)
        ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=tuple(min(1,v*1.5+.015) for v in base[:3])+(1,)
        links.new(tc.outputs['Generated'],scale.inputs[0]);links.new(scale.outputs[0],noise.inputs['Vector']);links.new(noise.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs[0],bs.inputs['Base Color'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15;bump.inputs['Distance'].default_value=.045;links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],bs.inputs['Normal'])
    return m
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def finish(o,m,bev=0,smooth=False):
    o.data.materials.append(m)
    if bev:
        mod=o.modifiers.new('Hand worn edges','BEVEL');mod.width=bev;mod.segments=3
        mod=o.modifiers.new('Weighted shading','WEIGHTED_NORMAL')
    if smooth:
        for poly in o.data.polygons:poly.use_smooth=True
    return o
def cube(name,loc,dim,m,bev=.04,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim
    if rot:o.rotation_euler=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,m,bev)
def beam(name,p,q,width,depth,m,bev=.035):
    p,q=Vector(p),Vector(q);o=cube(name,(p+q)/2,(width,depth,(q-p).length),m,bev)
    o.rotation_euler=(q-p).to_track_quat('Z','Y').to_euler();return o
def cyl(name,loc,r,dep,m,vertices=24,rot=None,bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=dep,location=loc);o=bpy.context.object;o.name=name
    if rot:o.rotation_euler=rot
    return finish(o,m,bev,True)
def torus(name,loc,r,t,m,rot=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=40,minor_segments=10,location=loc,rotation=rot or (0,0,0));o=bpy.context.object;o.name=name;return finish(o,m,0,True)
def rope(points,r=.025):
    c=bpy.data.curves.new('Rope','CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(points)-1)
    for p,v in zip(s.points,points):p.co=(*v,1)
    o=bpy.data.objects.new('Hemp rope',c);bpy.context.collection.objects.link(o);o.data.materials.append(hemp)
def bolt(x,y,z):
    cyl('Forged nail',(x,y,z),.034,.028,iron,8,(math.pi/2,0,0),.005)
# Shared material palette from the concept: golden timber, blue-grey iron, olive lichen.
wood=[mat('Oak '+str(i),c,grain=True) for i,c in enumerate(['B87A36','CE914D','DAA25B','99602E','AD6D35'])]
edge=mat('Golden worn oak','D49A55',grain=True); dark=mat('Dark endgrain','704123',grain=True)
iron=mat('Weathered iron','4E5660',.34,.72); rust=mat('Oxidized metal','7B5946',.6,.35)
hemp=mat('Hemp','BA9356',.9); gold=mat('Bronze','C68B39',.36,.65)
stone=[mat('Cliff stone '+str(i),c,.85,grain='stone') for i,c in enumerate(['777C78','989385','A9A294','666F73'])]
moss=mat('Moss','69863D',.95); amber=mat('Amber glass','FFB338',.4,emit=2.3)
def crate(center=(0,0,0),size=1.):
    x,y,z=center
    def C(n,l,d,m,b=.025):
        return cube(n,(x+l[0]*size,y+l[1]*size,z+l[2]*size),tuple(v*size for v in d),m,b*size)
    C('Core',(0,0,.5),(.91,.91,.91),dark)
    for i in range(5):
        q=-.36+i*.18
        C('Front board',(q,-.48,.5),(.169,.075,.92),wood[i])
        C('Right board',(.48,q,.5),(.075,.169,.92),wood[(i+2)%5])
        C('Top board',(q,0,.96),(.169,.90,.075),wood[(i+1)%5])
    for xx in (-.47,.47):
        C('Front upright',(xx,-.53,.5),(.13,.13,1.02),edge)
    for zz in (.07,.93):
        C('Front rim',(0,-.53,zz),(1.05,.13,.14),edge)
        C('Side rim',(.53,0,zz),(.13,1.02,.14),edge)
    for yy in (-.47,.47): C('Side upright',(.53,yy,.5),(.13,.13,1.02),edge)
    for zz in (.15,.85):
        for xx in (-.46,.46):bolt(x+xx*size,y-.61*size,z+zz*size)
    beam('Cross brace',(x-.42*size,y-.59*size,z+.14*size),(x+.42*size,y-.59*size,z+.86*size),.12*size,.08*size,edge)
    beam('Cross brace reverse',(x-.42*size,y-.65*size,z+.86*size),(x+.42*size,y-.65*size,z+.14*size),.10*size,.07*size,wood[1])
    beam('Side diagonal',(x+.59*size,y-.4*size,z+.16*size),(x+.59*size,y+.4*size,z+.84*size),.12*size,.09*size,wood[1])
def barrel():
    # Individual curved staves, gaps, bulging profile, rolled iron hoops.
    h=1.3; levels=[(0,.37),(.09,.40),(.32,.46),(.65,.49),(.98,.46),(1.21,.40),(h,.37)]
    for i in range(14):
        aa=math.tau*i/14+.012; bb=math.tau*(i+1)/14-.012
        vs=[(r*math.cos(t),r*math.sin(t),z) for z,r in levels for t in (aa,(aa+bb)/2,bb)]
        fs=[]
        for j in range(len(levels)-1):
            for k in range(2):v=j*3+k;fs.append((v,v+1,v+4,v+3))
        me=bpy.data.meshes.new('Curved stave');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('Oak stave',me);bpy.context.collection.objects.link(o);finish(o,wood[i%5],.012,True)
        sol=o.modifiers.new('Stave thickness','SOLIDIFY');sol.thickness=.045
    cyl('Lid',(0,0,1.27),.355,.07,wood[1],32);torus('Top rim',(0,0,1.30),.37,.032,dark)
    for z,r in [(.16,.43),(.65,.49),(1.14,.43)]:
        cyl('Iron band',(0,0,z),r+.025,.095,iron,48,bev=.016)
        for i in range(12):
            t=i*math.tau/12; bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=6,radius=.027,location=((r+.032)*math.cos(t),(r+.032)*math.sin(t),z));finish(bpy.context.object,gold)
def rock():
    for i,(x,y,z,sx,sy,sz) in enumerate([(-.39,.02,.39,.63,.65,.6),(.27,.09,.45,.72,.68,.7),(.65,.19,.2,.45,.45,.39),(-.08,-.36,.2,.46,.43,.37)]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,sz);o.rotation_euler=(.2*i,.3*i,.8*i)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        for v in o.data.vertices:v.co*=rng.uniform(.84,1.1)
        mod=o.modifiers.new('Large stone facets','DECIMATE');mod.ratio=.36;finish(o,stone[i],.055)
        if i<2:
            for j in range(3):
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(x+rng.uniform(-.22,.22),y+rng.uniform(-.16,.16),z+sz*.84));o=bpy.context.object;o.scale=(.22,.19,.11);finish(o,moss,0,True)
def post():
    cube('Weathered pier pillar',(0,0,1.37),(.48,.53,2.74),wood[3],.075)
    cube('Pillar head',(0,0,2.76),(.66,.65,.19),edge,.055)
    for z in (.40,2.15):
        rope([( .34*math.cos(t),.36*math.sin(t),z+.05*t/math.tau) for t in [j*math.tau/48 for j in range(48*4+1)]],.038)
    for z in (.26,2.5):bolt(0,-.30,z)
def lamp():
    # Origin convention: hang from upper eye; transparent glow is not baked into surrounding scenery.
    torus('Hanging ring',(0,0,1.37),.095,.025,iron,(math.pi/2,0,0))
    cyl('Roof',(0,0,1.16),.32,.13,iron,6,bev=.034)
    cyl('Roof cap',(0,0,1.28),.16,.09,gold,6)
    cyl('Glass',(0,0,.76),.235,.70,amber,6,bev=.055)
    cyl('Foot',(0,0,.36),.30,.13,iron,6)
    cyl('Foot accent',(0,0,.28),.19,.08,gold,6)
    for i in range(6):
        t=i*math.tau/6;beam('Iron cage',(.245*math.cos(t),.245*math.sin(t),.38),(.245*math.cos(t),.245*math.sin(t),1.15),.052,.052,iron,.012)
    torus('Middle rim',(0,0,.64),.247,.022,gold)
def crane():
    cube('Main mast',(0,0,1.75),(.36,.38,3.5),wood[3],.055)
    beam('Upper jib',(0,0,3.2),(2.0,0,3.2),.29,.34,edge,.055)
    beam('Support strut',(0,0,2.1),(1.25,0,3.2),.22,.23,wood[1])
    cube('Foot',(0,0,.1),(.69,.7,.2),dark,.05)
    for z in (.25,2.9,3.22):cube('Steel collar',(0,0,z),(.45,.46,.13),iron,.025)
    cyl('Pulley',(1.86,-.05,3.13),.17,.19,gold,24,(math.pi/2,0,0))
    rope([(0,0,3.32),(1.86,0,3.32),(1.92,-.05,3.16),(1.92,-.05,2.15)],.034)
    for xx in(-.30,.30):
        rope([(1.92,-.05,2.15),(1.67+xx,-.32,1.65)],.021)
        rope([(1.92,-.05,2.15),(1.67+xx,.32,1.65)],.021)
    crate((1.67,0,1.02),.60)
def platform():
    # One short deck module. Visual width can overlap adjacent modules; collision belongs to editor.
    for i in range(6):
        x=-.75+i*.30;cube('Deck plank',(x,0,.42+rng.uniform(-.018,.018)),(.29,.95,.19),wood[i%5],.045)
        for y in (-.36,.36):cyl('Deck nail',(x,y,.52),.022,.025,iron,8,bev=.003)
    for y in (-.32,.32):cube('Load bearing beam',(0,y,.24),(1.84,.19,.21),wood[3],.045)
    for x in (-.65,.65):cube('Cross joist',(x,0,.10),(.20,.97,.20),edge,.035)
def render(name,fn):
    reset();fn();scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=a.samples;scene.cycles.use_denoising=False;scene.render.film_transparent=True
    scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
    scene.world=bpy.data.worlds.new('Coastal sky');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=color('BCDDF9');scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    pts=[]
    for o in scene.objects:
        if o.type in {'MESH','CURVE'}:
            bpy.context.view_layer.update();pts.extend(o.matrix_world@Vector(v) for v in o.bound_box)
    center=sum(pts,Vector())/len(pts);d=Vector((.38,-1,.40)).normalized()
    bpy.ops.object.camera_add(location=center+d*12);cam=bpy.context.object;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';scene.camera=cam
    bpy.context.view_layer.update();inv=cam.matrix_world.to_quaternion().inverted();coords=[inv@(p-center) for p in pts];x0,x1=min(v.x for v in coords),max(v.x for v in coords);y0,y1=min(v.y for v in coords),max(v.y for v in coords)
    cam.location+=cam.matrix_world.to_quaternion()@Vector(((x0+x1)/2,(y0+y1)/2,0))
    cam.data.ortho_scale=max(x1-x0,y1-y0)*1.18
    for label,loc,power,size,c in [('Sun key',(-4,-5,7),780,4,'FFD9AA'),('Sky fill',(4,-3,4),340,5,'A7D9FF'),('Rim',(2,4,6),650,3,'FFE1B4')]:
        bpy.ops.object.light_add(type='AREA',location=center+Vector(loc));o=bpy.context.object;o.name=label;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color(c)[:3];o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
    print('FINISHED_ASSET',name,flush=True)
for name,fn in [('caixa',crate),('barril',barrel),('pedra',rock),('poste_pier',post),('lampiao',lamp),('guindaste',crane),('deck_modular',platform)]:render(name,fn)
