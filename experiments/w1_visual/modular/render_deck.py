"""Render an orthographic continuous 3D deck at 192 px per world tile.
The camera has zero yaw: the projection of world X is exactly screen X.
Run with Blender from the repo root; no external assets required.
"""
from pathlib import Path
import math
# Reuse the previous POC's materials and primitive helpers, without running its renders.
root=Path(__file__).resolve().parents[1]
exec((root/'render_assets.py').read_text().split('for name,fn in [(\'caixa\',crate)')[0])
from mathutils import Vector
reset()
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=a.samples;scene.cycles.use_denoising=False
scene.render.film_transparent=True;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('Coastal sky');scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=color('BCDDF9')
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
# 10 columns: margin, eight connected cells, margin; standalone tile at x=10.
# Deck spans x=1..9; single x=10..11. Each tile contains four planks.
def deck(start,end):
    for i in range(round((end-start)*4)):
        x=start+(i+.5)/4
        m=wood[(i*7+i//4)%len(wood)]
        cube('Deck plank',(x,0,-.075),(.246,.64,.15),m,.018)
        for y in (-.24,.24):cyl('Deck nail',(x,y,.003),.014,.012,iron,12,bev=.002)
    # Continuous structural rails. No end caps at cell boundaries.
    for y in (-.235,.235):
        cube('Longitudinal sill',((start+end)/2,y,-.227),(end-start,.14,.16),edge,.022)
    for i in range(round((end-start)*2)):
        x=start+(i+.5)/2
        cube('Joist',(x,0,-.16),(.13,.72,.12),wood[3],.018)
deck(1,9);deck(10,11)
# Second render creates separate vertical supports. Same projection and lighting.
d=Vector((0,-1,.33)).normalized()
def camera(width,height,center_x,top):
    scene.render.resolution_x=width*192;scene.render.resolution_y=height*192
    if scene.camera is None:
        bpy.ops.object.camera_add();scene.camera=bpy.context.object
    cam=scene.camera;cam.data.type='ORTHO';cam.data.ortho_scale=width
    cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    # 'top' is projected vertical coordinate of the upper image edge.
    q=cam.rotation_euler.to_quaternion();up=q@Vector((0,1,0))
    cam.location=Vector((center_x,0,0))+up*(top-height/2)+d*20
    bpy.context.view_layer.update()
# Directional lighting keeps illumination independent of tile position.
for label, direction, energy,c in [('Sun key',(-3,-4,7),2.3,'FFD9AA'),('Sky fill',(4,-3,5),.8,'A7D9FF'),('Rim',(2,4,6),1.0,'FFE1B4')]:
    bpy.ops.object.light_add(type='SUN');o=bpy.context.object;o.name=label;o.data.energy=energy;o.data.angle=.13;o.data.color=color(c)[:3];o.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
def save(name):
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
# Surface rear edge at projected y=.1003; nails stay below .10. 1 px margin.
top=.108
camera(12,1,6,top);save('deck_strip')
for o in list(scene.objects):
    if o.type=='MESH':bpy.data.objects.remove(o,do_unlink=True)
# Supports extend beyond crop; endpoint has a shaped end and rope details.
for x,base in [(1.5,False),(2.5,True)]:
    # 1 vertical cell is 1 / cos(pitch) in world z.
    factor=math.sqrt(1+.33**2)
    lo=-3.1*factor if not base else -1.76*factor
    hi=.5
    cube('Support post',(x,0,(lo+hi)/2),(.28,.25,hi-lo),wood[3],.035)
    if base:cube('Foot',(x,0,lo+.08),(.34,.30,.16),edge,.025)
    for zz in [-.6,-1.6]:
        for i in range(4):torus('Hemp winding',(x,0,zz+i*.026),.153,.018,hemp)
camera(4,2,2,top);save('supports')
