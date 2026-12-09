"""Original 3D coastal architecture for the W1 visual standard."""
from pathlib import Path
# Execute only reusable functions, not the market's render calls.
src=Path(__file__).resolve().parents[1]/'market/render_market.py'
exec(src.read_text().split('market(0);sprite')[0].replace("Path(__file__).resolve().parents[1]","Path(__file__).resolve().parents[1]"))
tiles=[material('Weathered roof '+str(i),p,(9,14,8),bump=.045) for i,p in enumerate([['683E2D','AD6346','D38C60'],['795139','C18052','E0A06C'],['304B50','54787A','8DA6A0'],['3A5558','769692','A2B4A7']])]
paint=material('Faded sea blue',['2F555B','548385','9AB5A9'],(18,18,2),bump=.025)
wall=material('Coastal limewash',['9E8A6C','D0BA96','E8D8B4'],(9,9,9),bump=.055)
def window(x,y,z,w=.52,h=.56):
    box('Deep window recess',(x,y,z),(w+.13,.09,h+.12),oak)
    box('Blue green window glass',(x,y-.06,z),(w,.035,h),glass)
    for dx in (-w/2,w/2,0):box('Weathered window mullion',(x+dx,y-.10,z),(.057,.07,h+.09),paint)
    for dz in (-h/2,0,h/2):box('Window rail',(x,y-.10,z+dz),(w+.08,.07,.055),paint)
    for sg in [-1,1]:
        xx=x+sg*(w/2+.18)
        for k in range(3):box('Shutter planks',(xx+(k-1)*.09,y-.08,z),(.085,.055,h+.04),paint)
        box('Shutter brace',(xx,y-.12,z),( .29,.05,.06),oak)
    box('Window sill',(x,y-.12,z-h/2-.075),(w+.22,.20,.095),oak)
def roof(w,d,h,rise,style):
    e=.20;front=-d/2-e;back=d/2+e;half=w/2+.20
    # Continuous roof underlay, then individual shingle courses with overlaps and staggered seams.
    mesh('Roof underlay',[(-half,front,h),(half,front,h),(half,0,h+rise),(-half,0,h+rise),(-half,back,h),(half,back,h)],[(0,1,2,3),(3,2,5,4)],tiles[style])
    for side in [-1,1]:
        for j in range(7):
            t0=j/7;t1=min(1,(j+1.18)/7)
            y0=side*(d/2+e)*(1-t0);y1=side*(d/2+e)*(1-t1)
            z0=h+rise*t0+.035;z1=h+rise*t1+.035
            n=round(2*half/.28)
            for i in range(n):
                x0=-half+2*half*i/n;x1=-half+2*half*(i+1)/n-.018
                mesh('Individual terracotta or weathered slate tile',[(x0,y0,z0),(x1,y0,z0),(x1,y1,z1),(x0,y1,z1)],[(0,1,2,3)],tiles[style+(i+j)%2])
                beam((x0,y0,z0),(x1,y0,z0),.035,tiles[style+(i+j)%2])
    beam((-half-.04,0,h+rise+.06),(half+.04,0,h+rise+.06),.14,tiles[style])
    for y in (front,back):beam((-half-.04,y,h),(half+.04,y,h),.13,oak)
    for x in (-half,half):
        for y in (front,back):beam((x,y,h),(x,0,h+rise),.11,oak)
def building(store=False):
    w=3.35 if store else 2.95;d=1.22 if store else 1.10;h=2.05 if store else 2.15;r=0.79 if store else .91;yf=-d/2
    box('Raised sill',(0,0,.10),(w+.16,d+.12,.20),oak)
    box('Main enclosed volume',(0,0,h*.52),(w,d,h),wall if not store else plankm[1])
    # Board by board, with depth, shadows and material variety.
    for i in range(13):
        z=.23+i*(h-.25)/13
        if store or i<5:
            box('Clapboard course',(0,yf-.035,z),(w-.05,.09,(h-.25)/13*.94),plankm[i%3])
        for x in [-w/2,w/2]:box('Side clapboard',(x,0,z),(.075,d,(h-.25)/13*.94),plankm[(i+1)%3])
    for x in [-w/2+.05,w/2-.05]:
        box('Corner post',(x,yf-.08,h/2),(.16,.14,h),oak)
        beam((x,yf-.14,.25),(x*.74,yf-.14,.72),.075,oak)
    box('Front lintel',(0,yf-.10,h-.06),(w,.15,.14),oak)
    for x in [-w/2,w/2]:
        mesh('Closed triangular gable',[(x,-d/2,h),(x,d/2,h),(x,0,h+r)],[(0,1,2)],wall if not store else plankm[1])
    roof(w,d,h,r,2 if store else 0)
    if store:
        # Large double loading doors and overhead heavy timber header.
        box('Dark double doorway',(0,yf-.09,.83),(1.48,.13,1.55),oak)
        for sg in [-1,1]:
            x=sg*.37
            for j in range(5):box('Door plank',(x+(j-2)*.13,yf-.18,.84),(.126,.10,1.42),plankm[(j+1)%3])
            beam((x-.29,yf-.27,.22),(x+.29,yf-.27,1.42),.08,oak)
            for z in (.35,1.27):box('Forged door hinge',(x,yf-.28,z),(.42,.042,.055),iron)
        box('Loading beam',(0,yf-.12,1.68),(1.7,.24,.20),oak)
        for x in (-1.11,1.11):window(x,yf-.06,1.37,.35,.45)
        box('Hanging painted sign',(0,yf-.20,1.91),(.94,.12,.24),paint)
        fish(0,yf-.29,1.91,1.25)
    else:
        doorx=-.36
        box('Door surround',(doorx,yf-.10,.82),(.79,.10,1.45),oak)
        for i in range(5):box('Door board',(doorx+(i-2)*.123,yf-.18,.80),(.12,.06,1.35),paint)
        box('Door brace',(doorx,yf-.23,.53),(.62,.07,.09),oak)
        blob('Brass handle',(doorx+.22,yf-.28,.78),(.05,.025,.05),iron,.02)
        window(.83,yf-.06,1.31,.55,.58)
        # Small roof over the entrance made from worn red tiles.
        x0=-1.10;x1=.28
        for j in range(6):
            xa=x0+(x1-x0)*j/6;xb=x0+(x1-x0)*(j+1)/6-.012
            mesh('Porch roof',[(xa,yf+.02,1.86),(xb,yf+.02,1.86),(xb,yf-.58,1.62),(xa,yf-.58,1.62)],[(0,1,2,3)],tiles[j%2])
        for x in (x0+.08,x1-.07):box('Porch upright',(x,yf-.54,.82),(.092,.092,1.64),oak)
        box('Chimney',(.85,.24,h+r*.76),(.28,.31,.88),rockdark)
        box('Chimney cap',(.85,.24,h+r*.76+.44),(.37,.40,.12),rock)
    box('Threshold',(0,yf-.15,.14),(w*.48,.47,.16),oak)
building(False);sprite('casa_pescador',4.25,(0,0,1.53))
building(True);sprite('armazem',4.55,(0,0,1.45))
# Vegetation edge: assorted granite outcrops and wind-shaped plants, decorative.
for j in range(13):
    x=r.uniform(-1.20,1.20);y=r.uniform(-.2,.25);rad=r.uniform(.16,.35);blob('Weathered granite',(x,y,rad*.32),(rad*1.2,rad,rad*.72),rock,.22)
for x in [-.95,-.35,.42,.97]:
    for j in range(5):
        ang=r.uniform(0,math.tau);hh=r.uniform(.3,.64)
        beam((x,0,.1),(x+.25*math.cos(ang),.22*math.sin(ang),hh),.04,grass)
    blob('Coastal grass tuft',(x,.04,.17),(.24,.22,.20),grass,.25)
sprite('margem_grama',3.05,(0,0,.33))
