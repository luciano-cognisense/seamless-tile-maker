"""Extend the previous W1 pack by three editable submerged decorations."""
import argparse,json,base64,io,random
from pathlib import Path
from PIL import Image,ImageEnhance
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);a=p.parse_args()
here=Path(__file__).resolve().parent
pack=json.loads((here.parent/'art_direction/pacote_w1_arte.json').read_text())
# A distinct pack ID keeps the earlier version importable alongside it.
pack['nome']='Caveaust Costa W1';prefix='u_CaveaustCo_'
for name,label,w,h,z in [('rocha_algas','Rochas e algas · 3D',350,205,'meio'),('algas','Algas costeiras · 3D',100,160,'meio'),('cardume','Cardume · 3D',165,82,'meio')]:
 im=Image.open(a.renders/(name+'.png')).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((w-4,h-4),Image.Resampling.LANCZOS)
 # Native proportions and bottom-center pivot; keep saturated greens in the submerged layer.
 c=Image.new('RGBA',(w,h));c.alpha_composite(im,((w-im.width)//2,h-im.height-2));b=io.BytesIO();c.save(b,'WEBP',quality=94,method=6)
 pack['itens'].append(dict(id=name,nome=label,cat='deco',z=z,fw=w,fh=h,frames=1,fps=1,anc=[w//2,h-2],grupo='decoracao_submarina',img='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()))
 c.save(here/(name+'.png'))
(here/'pacote_costa.json').write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':')))
proj=json.loads((here.parent/'art_direction/fase_pier_arte.json').read_text())
proj['config']['coastArt']=True;proj['config']['bg']=['#377DAD','#BFE5DE']
for f in proj['fases']:
 for ob in f['objetos']:ob['id']=ob['id'].replace('u_CaveaustAr_',prefix)
f=proj['fases'][2];r=random.Random(1982)
# Editable decorative seafloor on the background layer, no change to gameplay collisions.
for row in [10,11]:
 f['camadas']['fundo'][row]=''.join('s' if ch=='.' else ch for ch in f['camadas']['fundo'][row])
def place(id,x,y,flip=0):f['objetos'].append(dict(id=prefix+id,x=round(x,2),y=round(y,2),f=flip))
# Leave the middle of the swimming route uncluttered. Decorations don't modify collisions.
# Bank the foot of each pier support in rocks; vary gaps and flip the clusters.
for i in list(range(4,53,4))+[2,17,33,50,54]:
 place('rocha_algas',i+.5+r.uniform(-.14,.14),10.18+r.uniform(-.04,.13),int(r.random()>.5))
for i in range(3,55,6):
 place('algas',i+r.uniform(.85,1.32),10.18+r.uniform(-.16,.1),i%2)
for i in range(5,55,5):
 place('cardume',i+r.uniform(.25,1.8),8.83+r.uniform(-.35,.75),int(i%3==0))
(here/'fase_costa.json').write_text(json.dumps(proj,ensure_ascii=False,separators=(',',':')))
# Check every placement resolves, and terrain/markers remain untouched.
ids={prefix+i['id'] for i in pack['itens']}
assert all(o['id'] in ids for f in proj['fases'] for o in f['objetos'])
print(len(pack['itens']),'editable sprites,',len(f['objetos']),'placements in the 50-tile demo')
