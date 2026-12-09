"""Build the fifth stage from real 3D foreground renders and the preserved market pack."""
import argparse,json,base64,io,copy
from PIL import Image
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);a=p.parse_args()
here=Path(__file__).resolve().parent
pack=json.loads((here.parent/'market/pacote_mercado.json').read_text());prefix='u_CaveaustMe_'
for name,label,w,h,cat in [('casa_pescador','Casa de pescador · 3D',590,620,'construcao'),('armazem','Armazém pesqueiro · 3D',680,590,'construcao'),('margem_grama','Rochas e gramíneas costeiras',385,155,'deco')]:
 im=Image.open(a.renders/(name+'.png')).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((w-4,h-4),Image.Resampling.LANCZOS)
 c=Image.new('RGBA',(w,h));c.alpha_composite(im,((w-im.width)//2,h-im.height-2));b=io.BytesIO();c.save(b,'WEBP',quality=94,method=6);c.save(here/(name+'.png'))
 pack['itens'].append(dict(id=name,nome=label,cat=cat,z='frente',fw=w,fh=h,frames=1,fps=1,anc=[w//2,h-2],grupo='vila_costeira',img='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()))
proj=json.loads((here.parent/'market/fase_mercado.json').read_text());f=copy.deepcopy(proj['fases'][3]);f['nome']='W1 · Vila e falésias'
# Preserve both original market stalls in the market phase. Here a home, a store, and a net are separated by usable space.
f['objetos']=[o for o in f['objetos'] if not (o['id'].endswith(('barraca_vermelha','barraca_azul')) and o['x']<17)]
def place(id,x,y,z='frente',flip=0):f['objetos'].append(dict(id=prefix+id,x=x,y=y,f=flip,z=z))
place('casa_pescador',7,6.17);place('armazem',13.35,6.17)
# Extend the coastline with steady solid terrain from the last contiguous deck; add a headland rising one tile.
C,R=76,14;f['cols']=C
g={l:[list(row.ljust(C,'.')) for row in rows] for l,rows in f['camadas'].items()}
for y in range(7,R):
 for x in range(64,C):g['agua'][y][x]='~'
for y in range(11,R):
 for x in range(64,C):g['fundo'][y][x]='s'
for x in range(61,C):
 top=6 if x<67 else 5
 for y in range(top,R):
    g['frente'][y][x]='R'
    g['agua'][y][x]='.'
    g['fundo'][y][x]='.'
# Leave deck-to-rock interface unbroken, place vegetation on shore and keep the horizontal route clear.
for x,y in [(62.2,6.14),(65.4,6.14),(68.0,5.14),(71.3,5.14),(74.7,5.14)]:place('margem_grama',x,y,'frente',int(x)%2)
place('casa_pescador',69.8,5.15,'frente',1);place('caixa_p',73.3,5.08,'frente')
# End marker moves to reachable upper bank.
for m in f['marcadores']:
 if m['tipo']=='fim':m.update(c=74,r=4)
f['camadas']={l:[''.join(row) for row in rows] for l,rows in g.items()}
proj['fases'].append(f);proj['atual']=4;proj['config']['contactShadows']=True;proj['config']['cliffArt']=True;proj['config']['cap'].update(main='#8FA656',lo='#657D42',out='#35492F')
(here/'pacote_vila.json').write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':')))
(here/'fase_vila.json').write_text(json.dumps(proj,ensure_ascii=False,separators=(',',':')))
ids={prefix+i['id'] for i in pack['itens']};assert all(o['id'] in ids for f in proj['fases'] for o in f['objetos'])
print(len(pack['itens']),'editable sprites;',len(f['objetos']),'objects')
