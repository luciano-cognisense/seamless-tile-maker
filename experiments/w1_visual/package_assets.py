"""Build a non-destructive STM pack and a project that references it, plus contact sheet.
The 3D assets are rendered separately; the old pack, tile grid and collision are unchanged.
"""
import argparse, base64, copy, io, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);p.add_argument('--out',type=Path,default=Path(__file__).resolve().parent/'output');p.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[2])
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
original=json.loads((a.repo/'pacote_mundo1_hd.json').read_text())
catalog={i['id']:i for i in original['itens']}
PACK_NAME='Caveaust W1 POC'
PREFIX='u_CaveaustW1_' # STM importPack() adds u_ + first 10 ASCII word chars of name + _
IDS=['caixa','caixa_p','barril','pedra','poste_pier','lampiao','guindaste','deck_modular']
def prev(item):
    return Image.open(io.BytesIO(base64.b64decode(item['img'].split(',')[1]))).convert('RGBA').crop((0,0,item['fw'],item['fh']))
def bbox(im):return im.getchannel('A').point(lambda x:255 if x>=100 else 0).getbbox()
def encoded(im):
    b=io.BytesIO();im.save(b,'WEBP',quality=94,method=6,exact=True);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
items=[];new={}
for k in IDS:
    src=a.renders/(('caixa' if k=='caixa_p' else k)+'.png')
    im=Image.open(src).convert('RGBA');assert bbox(im),src
    im=im.crop(im.getbbox())
    if k in catalog:
        old=catalog[k];meta=copy.deepcopy(old);meta.pop('img')
        fw,fh=old['fw'],old['fh'];b=bbox(prev(old));x0,y0,x1,y1=b
    else:
        fw,fh=384,136;x0,y0,x1,y1=4,2,380,134
        meta={'id':k,'nome':'Deck estrutural (experimental)','cat':'construcao','fw':fw,'fh':fh,'frames':1,'fps':1,'anc':[192,32],'z':'meio','grupo':'deck_visual'}
    # Maintain reference frame, scale and bottom / hanging alignment, not stretch the 3D art.
    scale=min((x1-x0)/im.width,(y1-y0)/im.height)
    resized=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
    # Crane pivot is the left support; position the mast at the original side.
    xx=x0 if k=='guindaste' else round((x0+x1-resized.width)/2)
    yy=y0 if k=='lampiao' else y1-resized.height
    if k=='deck_modular':yy=0;meta['anc']=[fw//2,max(1,round(resized.height*.18))]
    canvas=Image.new('RGBA',(fw,fh));canvas.alpha_composite(resized,(xx,yy))
    meta['nome']=meta['nome']+' · 3D' if k in catalog else meta['nome']
    meta['frames']=1;meta['fps']=1 # animated originals remain in original catalog; test uses static renders
    meta['img']=encoded(canvas);items.append(meta);new[k]=canvas
    canvas.save(a.out/(k+'.png'))
pack={'tipo':'stm-pack','versao':1,'nome':PACK_NAME,'T':original['T'],'mundo':'w1','itens':items}
(a.out/'pacote_w1_poc.json').write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':')))
project=json.loads((a.repo/'fase_demo_mundo1.json').read_text())
mapped=0
for f in project['fases']:
    f['nome']+=' — POC 3D'
    for obj in f['objetos']:
        if obj['id'] in IDS:obj['id']=PREFIX+obj['id'];mapped+=1
(a.out/'fase_w1_poc.json').write_text(json.dumps(project,ensure_ascii=False,separators=(',',':')))
# Compare in native frame coordinate space and a reference background.
font=ImageFont.truetype('DejaVuSans.ttf',18);small=ImageFont.truetype('DejaVuSans.ttf',14)
sheet=Image.new('RGB',(1200,940),'#172b39');d=ImageDraw.Draw(sheet)
d.text((26,18),'CAVEAUST  /  MUNDO 1  /  EXPERIMENTO 3D',font=font,fill='#ffe3ab')
d.text((26,48),'Asset atual vs. render 3D — mesma caixa de sprite, sem alterar o terreno',font=small,fill='#cfdeea')
for n,k in enumerate(IDS):
    x=20+(n%4)*295;y=85+(n//4)*420
    d.rounded_rectangle((x,y,x+280,y+397),radius=12,fill='#9fc2d1')
    d.text((x+12,y+8),k.replace('_',' ').upper(),font=font,fill='#152b35')
    for j,im in enumerate([prev(catalog[k]) if k in catalog else None,new[k]]):
        d.text((x+12,y+34+j*177),'ATUAL' if j==0 else 'EXPERIMENTAL',font=small,fill='#203743')
        if im is None:d.text((x+12,y+85),'Novo módulo',font=small,fill='#203743');continue
        frame=im.copy();frame.thumbnail((242,145),Image.Resampling.LANCZOS)
        sheet.paste(frame,(x+(280-frame.width)//2,y+52+j*177+(145-frame.height)//2),frame)
sheet.save(a.out/'comparativo_assets.jpg',quality=92)
print(f'{len(items)} entries; {mapped} placements remapped; pack {len((a.out/"pacote_w1_poc.json").read_bytes()):,} bytes')
# Contract check: dimensions, alpha, metadata, exact layout preservation, valid prefixed IDs.
baseline=json.loads((a.repo/'fase_demo_mundo1.json').read_text())
assert project['config']==baseline['config']
assert all(a['camadas']==b['camadas'] and a['marcadores']==b['marcadores'] for a,b in zip(project['fases'],baseline['fases']))
for m in items:
    im=prev(m);assert im.size==(m['fw'],m['fh']) and bbox(im) and im.getchannel('A').getextrema()[0]==0
    if m['id'] in catalog:assert m['anc']==catalog[m['id']]['anc']
    assert 0<=m['anc'][0]<=m['fw'] and 0<=m['anc'][1]<=m['fh']
print('PASS: sprite format, pivots, transparency, project terrain and markers unchanged.')
