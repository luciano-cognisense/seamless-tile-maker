"""Original submerged props, with transparent background for the editor pack."""
from pathlib import Path
# Load the common original geometry/material functions, not the background scenes.
exec((Path(__file__).resolve().parent/'render_coast.py').read_text().split('# First, a midground peninsula')[0])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
setup(2.0,.36)
s=bpy.context.scene
s.render.resolution_x=768;s.render.resolution_y=512
direction=Vector((0,-1,.36)).normalized()
def frame(width,cx,cy,cz):
    cam=s.camera;cam.data.ortho_scale=width;cam.location=Vector((cx,cy,cz))+direction*25
def sprite(name,width,center):
    frame(width,*center);render(name);clear_meshes()
tealrock=material('Algae clad rock',['354C4C','5F7B78','A8B9A0'],(9,9,8),bump=.08)
seagrass=[material('Seagrass '+str(i),p,(8,8,2),bump=.02) for i,p in enumerate([['1C5D54','4C9780','8CBB78'],['235954','3B8D73','76AC6D'],['657540','A0B05B','D3C77C']])]
def kelp(x,y,z,h):
    for j in range(r.randint(6,11)):
        hh=h*r.uniform(.55,1.1);w=r.uniform(.06,.13)*h;ang=r.uniform(0,math.tau);sg=r.choice([-1,1]);phase=r.uniform(-1,1)
        v=[];f=[]
        for i in range(13):
            t=i/12;cx=x+sg*.2*h*t*t+math.sin(t*4+phase)*.10*h*t;cy=y+math.sin(t*3+ang)*.2*h*t
            width=w*(math.sin(math.pi*t)**.55+.04)
            for side in (-1,1):
                v.append((cx+math.cos(ang)*width*side,cy+math.sin(ang)*width*side,z+t*hh))
        for i in range(12):f.append((i*2,i*2+1,i*2+3,i*2+2))
        mesh('Ribbon of kelp',v,f,r.choice(seagrass))
# Wide rocky seabed cluster, with irregular vegetation, shells and pebbles.
for i in range(19):
    x=r.uniform(-1.45,1.45);y=r.uniform(-.7,.7);rad=r.uniform(.15,.42)
    blob('Seabed boulder',(x,y,rad*.2),(rad*1.3,rad,rad*.65),tealrock if i%3 else rockdark,.24)
for x,y,h in [(-1.1,.15,.65),(-.45,.3,1.1),(.1,-.2,.7),(.85,.1,1.35),(1.20,.35,.58)]:kelp(x,y,.18,h)
sprite('rocha_algas',3.8,(0,0,.58))
for i in range(4):
    x=r.uniform(-.35,.35);y=r.uniform(-.25,.25)
    blob('Foot stone',(x,y,.10),(.25,.24,.16),tealrock)
for x,y,h in [(-.28,.04,1.25),(.04,.1,1.5),(.25,-.05,1.0)]:kelp(x,y,.05,h)
sprite('algas',2.6,(0,0,.72))
# Three fish with genuine 3D bodies and fins; no character art or copied sprites.
fishmat=material('Fish blue gold scales',['486B72','7A9D9B','C4B684'],(22,12,17),bump=.04)
finmat=solid('Fish fins','9EAB8C');eye=solid('Fish eyes','172729')
def fish(x,y,z,k):
    blob('Fish body',(x,y,z),(.29*k,.11*k,.14*k),fishmat,.035)
    mesh('Tail fin',[(x-.24*k,y,z),(x-.47*k,y,z+.13*k),(x-.44*k,y,z-.13*k)],[(0,1,2)],finmat)
    mesh('Dorsal fin',[(x-.12*k,y,z+.10*k),(x+.04*k,y,z+.23*k),(x+.14*k,y,z+.07*k)],[(0,1,2)],finmat)
    mesh('Pectoral fin',[(x+.08*k,y-.09*k,z),(x-.09*k,y-.22*k,z-.09*k),(x+.03*k,y-.11*k,z-.07*k)],[(0,1,2)],finmat)
    blob('Eye',(x+.18*k,y-.092*k,z+.035*k),(.035*k,.028*k,.035*k),eye,.01)
for x,y,z,k in [(-.7,0,.35,.62),(0,.1,.50,.90),(.65,-.1,.1,.72),(-.15,-.02,-.13,.48)]:fish(x,y,z,k)
sprite('cardume',2.3,(0,0,.18))
