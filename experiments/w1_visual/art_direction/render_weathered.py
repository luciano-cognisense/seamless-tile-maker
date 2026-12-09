"""Original Caveaust art experiment: salt-weathered timber, modeled silhouettes and cinematic light.
No third-party game assets. Same 96px join contract as the modular pier.
"""
from pathlib import Path
import math, random
root=Path(__file__).resolve().parents[1]
exec((root/'render_assets.py').read_text().split('for name,fn in [(\'caixa\',crate)')[0])
from mathutils import Vector
reset()
r=random.Random(819)
wide=__import__('os').environ.get('CAVEAUST_WIDE_DECK')=='1'
D=1.8 if wide else 1.0
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=a.samples;scene.cycles.use_denoising=False
scene.render.film_transparent=True;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('Coastal late afternoon');scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=color('A8CBE3')
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.23
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
def timber(name,palette,scale):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.81
    tc=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=scale;l.new(tc.outputs['Object'],v.inputs[0])
    noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1;noise.inputs['Detail'].default_value=4;noise.inputs['Roughness'].default_value=.72;noise.inputs['Distortion'].default_value=.7;l.new(v.outputs[0],noise.inputs['Vector'])
    ramp=n.new('ShaderNodeValToRGB')
    for i,(pos,c) in enumerate(zip((.24,.43,.62,.80),palette)):
        el=ramp.color_ramp.elements[i] if i<2 else ramp.color_ramp.elements.new(pos)
        el.position=pos;el.color=color(c)
    l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.45;bump.inputs['Distance'].default_value=.045;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],bs.inputs['Normal'])
    return m
boards=[timber('Salt-weathered plank '+str(i),p,(22,2.2,16)) for i,p in enumerate([
    ['3F2417','815332','BC854B','F1BA76'],
    ['352117','67472F','A67B4E','DBAF72'],
    ['4D2A20','935C36','C98C50','F4C888'],
    ['3B2C22','725A42','AD9670','D8C59B']])]
rail=timber('Hand-hewn horizontal beam',['2B1A10','553522','8E5D37','C28A51'],(1.5,19,24))
post_mat=timber('Salt-stained piling',['292018','543926','8C6241','C5915E'],(24,24,1.8))
endgrain=timber('Endgrain',['382116','684122','A47145','D5AB72'],(21,19,13))
rust=mat('Dark oxidized forged nails','423B32',.76,.3)
rope_mat=timber('Rough hemp',['4D3520','8A6235','C7A16B','E4C99C'],(19,19,33))
def plank(x0,x1,front,back,z,m):
    # A bevelled polygon with visibly worn corners, asymmetric broken front edges.
    w=x1-x0;d=.018
    outline=[(x0+d,front),(x0+w*.22,front-r.uniform(0,.028)),(x0+w*.65,front+r.uniform(-.02,.016)),(x1-d,front+.013),(x1,front+.05),(x1,back-.025),(x1-.018,back),(x0+.025,back),(x0,back-.035),(x0,front+.045)]
    vs=[(x,y,zz) for zz in (z-.14,z) for x,y in outline];k=len(outline)
    fs=[tuple(reversed(range(k))),tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
    mesh=bpy.data.meshes.new('Individual hewn board');mesh.from_pydata(vs,[],fs);mesh.update()
    ob=bpy.data.objects.new('Individual hewn board',mesh);bpy.context.collection.objects.link(ob);finish(ob,m,.013)
    # Inset iron at two ends; large enough to read at native sprite resolution.
    for y in (front+.065,back-.065):
        cyl('Square forged nail',((x0+x1)/2+r.uniform(-.02,.02),y,z+.003),.022,.013,rust,4,bev=.003)
    # A few short dark worn grain cuts in the front end of the planks.
    for i in range(r.randint(1,3)):
        x=r.uniform(x0+.04,x1-.04);l=r.uniform(.035,.10)
        cube('End grain split',(x,front+.004,z-.095),(.008,.013,l),rail,.002)
def deck(start,end):
    # Sills are continuous, not independently bevelled at tile boundaries.
    for y in (-.22*D,.22*D):
        cube('Dark continuous supporting sill',((start+end)/2,y,-.225),(end-start,.13,.18),rail,.025)
    # Deliberate wider and narrower boards, avoid mechanically repeatable groups.
    for c in range(start,end):
        weights=[r.uniform(.24,.43) for _ in range(3)] if c%3 else [r.uniform(.38,.62) for _ in range(2)]
        total=sum(weights);x=c
        for j,w0 in enumerate(weights):
            w=w0/total
            front=-.31*D+r.uniform(-.045,.035);back=.31*D # common maximum height at rear edge
            plank(x+.008,x+w-.008,front,back,r.uniform(-.008,0),r.choices(boards,[4,4,3,1])[0])
            x+=w
        if c%2==0:
            cube('Weathered cross-joist',(c+.49,-.02,-.225),(.16,.75*D,.16),endgrain,.033)
            for z in (-.18,-.26):
                cyl('Iron pin',(c+.49,-.416*D,z),.023,.018,rust,8,(math.pi/2,0,0),.003)
    # No cap intrudes into the continuous join; end grain exposed naturally.
deck(1,9);deck(10,11)
pitch=.53;d=Vector((0,-1,pitch)).normalized()
def camera(width,height,cx,top):
    scene.render.resolution_x=width*192;scene.render.resolution_y=height*192
    if scene.camera is None:bpy.ops.object.camera_add();scene.camera=bpy.context.object
    cam=scene.camera;cam.data.type='ORTHO';cam.data.ortho_scale=width;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    up=cam.rotation_euler.to_quaternion()@Vector((0,1,0));cam.location=Vector((cx,0,0))+up*(top-height/2)+d*20;bpy.context.view_layer.update()
for label,direction,energy,c in [('Sun key',(-4,-4,8),3.2,'FFD2A1'),('Sky fill',(4,-3,5),.48,'9BC8FF'),('Warm rim',(2,4,6),1.7,'FFDBA5')]:
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.name=label;o.data.energy=energy;o.data.angle=.075;o.data.color=color(c)[:3];o.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
def save(name):
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
top=.275 if wide else .152
if __import__('os').environ.get('CAVEAUST_SUPPORTS_ONLY')!='1':
    camera(12,1,6,top);save('deck_strip')
for o in list(scene.objects):
    if o.type=='MESH':bpy.data.objects.remove(o,do_unlink=True)
factor=math.sqrt(1+pitch*pitch)
# Two staggered rows in world space; the camera sees both posts and the depth
# of the cross bracing. Everything stays inside the 96px modular footprint.
back_post=timber('Shaded rear piling',['1E2524','3D3B30','65563B','967D55'],(24,24,1.8))
brace_mat=timber('Weathered cross brace',['261B12','64432B','96643D','BF8C58'],(19,19,1.8))
for x,base in [(1.5,False),(2.5,True)]:
    rear=(x-.225,.23*D);front=(x+.205,-.23*D)
    for (px,py),radius,material in [(rear,.132,back_post),(front,.147,post_mat)]:
        lo=-3.1*factor if not base else -1.59*factor
        hi=-.10
        cyl('Paired hewn timber piling',(px,py,(lo+hi)/2),radius,hi-lo,material,10,bev=.017)
        if base:cyl('Reinforced worn foot',(px,py,lo+.075),radius+.018,.13,material,10,bev=.018)
        for zz in [-.66,-1.56 if base else -1.79]:
            for i in range(4):torus('Hemp lashing',(px,py,zz+i*.023),radius+.003,.014,rope_mat)
            for k in range(2):torus('Knot',(px+.08,py-radius*.8,zz+.04+k*.017),.034,.01,rope_mat,(math.pi/2,0,.16))
    # Full depth transverse bearer immediately below the deck sills.
    beam('Twin pile transverse bearer',(*rear,-.34),(*front,-.34),.145,.145,rail,.015)
    # Repeat the diagonal and tie on each vertical module. Placement is safely
    # away from seam rows, which carry only the two longitudinal post profiles.
    for zz in [-.69,-1.40 if base else -1.82]:
        beam('Diagonal timber cross bracing',(*rear,zz+.13),(*front,zz-.34),.10,.115,brace_mat,.012)
        # Pegs on the front and rear timber, fastening the diagonal brace.
        for (px,py),z in [(rear,zz+.13),(front,zz-.34)]:
            cube('Forged brace fastener',(px,py-.14,z),(.043,.025,.05),rust,.005)
camera(4,2,2,top);save('supports')

# For a structural-only test, retain the original prop renders.
if __import__('os').environ.get('CAVEAUST_PIER_ONLY')=='1':sys.exit(0)

# Refinish the existing original props with the same art direction. Retain
# their geometry, dimensions and pivots so the previous project still loads.
wood=[timber('Prop oak '+str(i),p,(21,21,2.3)) for i,p in enumerate([
    ['392419','785034','B8844F','E9B574'],['42281B','8C5B37','CB965A','F4C88A'],
    ['352217','62452C','AB7B45','E1AD6F'],['271B13','513422','8E603C','BE8A54'],
    ['433024','715840','AD9470','E2C397']])]
edge=wood[1];dark=wood[3];hemp=rope_mat
iron=mat('Oxidized iron','383B3C',.55,.55);gold=mat('Aged bronze','9C692C',.52,.45)
# Use the same orthographic prop framing as the prior POC with new lights.
src=(root/'render_assets.py').read_text()
render_src=src[src.index('def render(name,fn):'):src.index('for name,fn in [(\'caixa\',crate)')]
render_src=render_src.replace("color('BCDDF9')","color('A8CBE3')").replace("default_value=.45","default_value=.23").replace("780,4,'FFD9AA'","1250,3,'FFD2A1'").replace("340,5,'A7D9FF'","160,5,'9BC8FF'").replace("650,3,'FFE1B4'","900,3,'FFDBA5'")
exec(render_src)
for name,fn in [('caixa',crate),('barril',barrel),('pedra',rock),('poste_pier',post),('lampiao',lamp),('guindaste',crane),('deck_modular',platform)]:render(name,fn)
