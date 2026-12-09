"""Tileable natural rock relief; repeated geometry across orthographic crop boundaries."""
from pathlib import Path
exec((Path(__file__).resolve().parents[1]/'atmosphere/render_coast.py').read_text().split('# First, a midground peninsula')[0])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);setup(2,0)
s=bpy.context.scene;s.render.resolution_x=s.render.resolution_y=512;s.camera.data.ortho_scale=2.5;s.camera.location=Vector((0,-25,0))
# The front of the mountain is a full volume, not isolated stones or mortar.
base=material('Stratified coastal granite',['484943','7D7B6C','B1AA92','D0C5A5'],(4,10,16),bump=.115)
box('Bedrock',(0,.65,0),(8,.75,8),base)
for i in range(15):
    x=r.uniform(-1.25,1.25);z=r.uniform(-1.25,1.25);w=r.uniform(.40,.85);h=r.uniform(.22,.52)
    m=rock if i%4 else base
    o=blob('Fractured granite stratum',(x,r.uniform(-.05,.08),z),(w,r.uniform(.35,.53),h),m,.32)
    # Duplicates carry exactly the same mesh and local-space material.
    for dx in [-2.5,0,2.5]:
        for dz in [-2.5,0,2.5]:
            if dx==dz==0:continue
            ob=o.copy();ob.data=o.data;bpy.context.collection.objects.link(ob);ob.location=o.location+Vector((dx,0,dz))
render('cliff_surface')
