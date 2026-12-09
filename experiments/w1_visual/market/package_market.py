"""Build the editable market pack and a distinct fourth phase, preserving the previous three tests."""
import argparse,json,base64,io,random
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);a=p.parse_args()
here=Path(__file__).resolve().parent
pack=json.loads((here.parent/'atmosphere/pacote_costa.json').read_text());pack['nome']='Caveaust Mercado W1';prefix='u_CaveaustMe_'
for name,label,w,h in [
 ('barraca_vermelha','Barraca de peixe · lona vermelha',490,440),
 ('barraca_azul','Barraca de peixe · lona azul',490,440),
 ('rede_secagem','Rede de pesca no varal',380,330),
 ('corda_enrolada','Corda enrolada',125,78),
 ('ancora','Âncora de ferro',130,174),
 ('boia','Boia de pesca',80,120),
 ('bandeirolas','Bandeirolas do mercado',485,365)]:
 im=Image.open(a.renders/(name+'.png')).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((w-4,h-4),Image.Resampling.LANCZOS)
 c=Image.new('RGBA',(w,h));c.alpha_composite(im,((w-im.width)//2,h-im.height-2));b=io.BytesIO();c.save(b,'WEBP',quality=94,method=6);c.save(here/(name+'.png'))
 pack['itens'].append(dict(id=name,nome=label,cat='prop',z='frente',fw=w,fh=h,frames=1,fps=1,anc=[w//2,h-2],grupo='mercado_pescadores',img='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()))
(here/'pacote_mercado.json').write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':')))
proj=json.loads((here.parent/'atmosphere/fase_costa.json').read_text());proj['config']['wideDeck']=True
for f in proj['fases']:
 for o in f['objetos']:o['id']=o['id'].replace('u_CaveaustCo_',prefix)
C,R=64,14
g={l:[['.']*C for _ in range(R)] for l in ['agua','fundo','frente']}
for y in range(7,R):g['agua'][y]=['~']*C
for y in range(11,R):g['fundo'][y]=['s']*C
runs=[(2,17,6),(19,28,5),(29,39,6),(41,48,7),(50,61,6),(23,26,3),(33,36,4),(39,44,9)]
for start,end,row in runs:
 for x in range(start,end):g['frente'][row][x]='='
 # Upper ledges rest on the next pier below; the sunken walkway has short feet.
 if row in (3,4):
  for x in (start,end-1):
   for y in (row+1,row+2):g['fundo'][y][x]='|'
  continue
 if row==9:
  for x in (start,end-1):g['fundo'][row+1][x]='|'
  continue
 for x in list(range(start,end,4))+[end-1]:
  for y in range(row+1,11):g['fundo'][y][x]='|'
f=dict(nome='W1 · Mercado dos pescadores',cols=C,rows=R,camadas={l:[''.join(row) for row in rows] for l,rows in g.items()},objetos=[],marcadores=[dict(c=2,r=5,tipo='inicio'),dict(c=60,r=5,tipo='fim')])
def place(id,x,y,z=None,flip=0):
 o=dict(id=prefix+id,x=x,y=y,f=flip)
 if z:o['z']=z
 f['objetos'].append(o)
# Two visible lanes on a single deck: rear edge y+.11, front edge y+.43.
def rear(id,x,y,flip=0):place(id,x,y+.11,'frente',flip)
def front(id,x,y,flip=0):place(id,x,y+.43,'frente',flip)
for id,x in [('bandeirolas',4.1),('barraca_vermelha',7),('rede_secagem',10.0),('barraca_azul',13.35),('poste_pier',16.3)]:rear(id,x,6)
for id,x in [('caixa_p',4.8),('boia',5.55),('corda_enrolada',6.35),('barril',7.8),('caixa',8.85),('ancora',10.3),('corda_enrolada',12.2),('boia',13.9),('caixa_p',15.55)]:front(id,x,6)
# Higher loading platform: keep both ends clear, so traversal is readable.
for id,x in [('guindaste',20.1),('barril',23.8),('rede_secagem',26.4)]:rear(id,x,5)
for id,x in [('caixa_p',20.9),('caixa',22.25),('corda_enrolada',25.0),('boia',26.9)]:front(id,x,5)
front('caixa_p',24.5,3)
# Workshop, open apron and an intermediate lower dock.
for id,x in [('barraca_azul',31.2),('bandeirolas',34),('rede_secagem',37.1)]:rear(id,x,6)
for id,x in [('boia',30),('caixa',32.9),('barril',35.2),('ancora',37.2)]:front(id,x,6)
front('caixa_p',34.9,4)
for id,x in [('poste_pier',41.6),('rede_secagem',44.1),('barril',46.7)]:rear(id,x,7)
for id,x in [('corda_enrolada',42.7),('boia',45.3),('caixa_p',47.3)]:front(id,x,7)
for id,x in [('bandeirolas',52),('barraca_vermelha',55.1),('guindaste',58.2)]:rear(id,x,6)
for id,x in [('caixa',51.5),('barril',53.2),('corda_enrolada',55.9),('boia',57),('caixa_p',59.5)]:front(id,x,6)
# Underwater mini-route and decorations; all are decorative except one-way deck tiles.
place('caixa_p',40.5,9.28,'frente');place('ancora',43.3,9.38,'frente')
rng=random.Random(976)
for x in range(2,62,4):
 place('rocha_algas',x+.55,11.17,'meio',x%3==0)
 if x%3:place('algas',x+1.50,11.10,'meio',x%2)
for x in range(4,62,5):
 place('cardume',x+.6,round(rng.uniform(8.4,10.4),2),'meio',x%2)
proj['fases'].append(f);proj['atual']=3
(here/'fase_mercado.json').write_text(json.dumps(proj,ensure_ascii=False,separators=(',',':')))
ids={prefix+i['id'] for i in pack['itens']};assert all(o['id'] in ids for f in proj['fases'] for o in f['objetos'])
print(len(pack['itens']),'sprites,',len(f['objetos']),'placements,',len(runs),'platform runs')
