"""Slice the Blender renders into pixel-aligned tiles and embed lossless RGBA in the editor."""
from pathlib import Path
import argparse,base64,json
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);p.add_argument('--wide',action='store_true');a=p.parse_args()
here=Path(__file__).resolve().parent;repo=here.parents[2]
T=96
def crop(im,x,y,offset=2):
    return im.crop((x*192,y*192+offset,(x+1)*192,(y+1)*192+offset)).resize((T,T),Image.Resampling.LANCZOS)
deck=Image.open(a.renders/'deck_strip.png').convert('RGBA')
supports=Image.open(a.renders/'supports.png').convert('RGBA')
names=['l','m_a','m_b','m_c','m_d','m_e','m_f','r']
tiles={n:crop(deck,i+1,0) for i,n in enumerate(names)}
tiles['single']=crop(deck,10,0)
# Match only the connected boundary columns. Blend inward over four pixels,
# preserving the natural plank seams, bevels and distinct 3D shading.
edges=[np.array(tiles[n])[:,x] for n in names[1:-1] for x in (0,T-1)]
canonical=np.round(np.mean(edges,axis=0)).astype(np.uint8)
for n in names:
    im=np.array(tiles[n])
    for side in (['right'] if n=='l' else ['left'] if n=='r' else ['left','right']):
        for i in range(4):
            x=i if side=='left' else T-1-i
            weight=(4-i)/4
            im[:,x]=np.round(im[:,x]*(1-weight)+canonical*weight).astype(np.uint8)
    tiles[n]=Image.fromarray(im)
# Keep the exposed ends separate; use the same beam crop with or without a pillar.
connector=crop(supports,1,0,0)
middle=crop(supports,1,1,0);base=crop(supports,2,1,0)
# Post joins have the same cross-section; blend just the horizontal connection.
join=np.round((np.array(connector)[-1].astype(float)+np.array(middle)[0]+np.array(middle)[-1]+np.array(base)[0])/4).astype(np.uint8)
def post_edge(im,top,bottom):
    arr=np.array(im)
    for side in ([0] if top else [])+([1] if bottom else []):
        for i in range(4):
            y=i if side==0 else T-1-i;w=(4-i)/4;arr[y]=np.round(arr[y]*(1-w)+join*w).astype(np.uint8)
    return Image.fromarray(arr)
connector=post_edge(connector,False,True);middle=post_edge(middle,True,True);base=post_edge(base,True,False)
out={}
for n,im in tiles.items():
    out['plat_'+n]=im
    combined=connector.copy();combined.alpha_composite(im)
    # Canonical columns must also survive alpha compositing against transparent
    # antialiasing pixels from the wider support render.
    if a.wide and n in names:
        arr=np.array(combined)
        if n!='l':arr[:,0]=canonical
        if n!='r':arr[:,-1]=canonical
        combined=Image.fromarray(arr)
    out['plat_'+n+'_poste']=combined
out['pilar_meio']=middle;out['pilar_base']=base
for n,im in out.items():assert im.size==(96,96) and im.getbbox()
for l in ['l']+names[1:-1]:
    for r in names[1:]:
        for p1 in ('','_poste'):
            for p2 in ('','_poste'):
                assert np.array_equal(np.array(out['plat_'+l+p1])[:,-1],np.array(out['plat_'+r+p2])[:,0])
# Exact alpha continuity at horizontal joints, and matching post cross-section.
assert np.array_equal(np.array(out['pilar_meio'])[-1],np.array(out['pilar_meio'])[0])
assert np.array_equal(np.array(out['pilar_meio'])[-1],np.array(out['pilar_base'])[0])
assert np.array_equal(np.array(out['plat_l_poste'])[-1],np.array(out['pilar_meio'])[0])
data={n:base64.b64encode(im.tobytes()).decode() for n,im in out.items()}
html=repo/'index.html';src=html.read_text()
tag='W1_WIDE_DECK' if a.wide else 'W1_DECK'
start='/* '+tag+'_DATA_START */';end='/* '+tag+'_DATA_END */'
# Embedding avoids network, async image decoding, and sidecar files when opening index.html.
block=start+'\nconst '+tag+'_RGBA='+json.dumps(data,separators=(',',':'))+';\n'+end
if start in src:src=src[:src.index(start)]+block+src[src.index(end)+len(end):]
else:src=src.replace('function buildKit(cfg){',block+'\nfunction buildKit(cfg){',1)
html.write_text(src)
print(f'{len(out)} tiles; 196 allowed joins checked including supports; exact RGBA seams.')
# For previews and automated tests only, keep generated sprites outside git.
a.renders.mkdir(exist_ok=True)
for n,im in out.items():im.save(a.renders/(n+'.png'))
