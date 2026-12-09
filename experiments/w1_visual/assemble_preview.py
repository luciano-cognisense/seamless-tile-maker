"""Illustrative assembly from real STM background layers and the new module sprites.
This is not an editor screenshot or a collision test; the deck is not yet an autotile.
"""
import base64, io, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
here=Path(__file__).resolve().parent
repo=here.parents[1];out=here/'output'
src=(repo/'index.html').read_text();idx=src.index('window.__bgHD=')+len('window.__bgHD=')
bg=json.JSONDecoder().raw_decode(src[idx:])[0]['w1']
W,H=1440,600
im=Image.new('RGBA',(W,H),'#8fd3f4')
for k in ('nuvens','ilhas','mar','veleiros'):
    layer=Image.open(io.BytesIO(base64.b64decode(bg[k].split(',')[1]))).convert('RGBA').resize((W,H),Image.Resampling.LANCZOS)
    im.alpha_composite(layer)
def place(k,x,y,scale=1,anchor=None):
    a=Image.open(out/(k+'.png')).convert('RGBA')
    ax,ay=anchor or (a.width/2,a.height-8)
    a=a.resize((round(a.width*scale),round(a.height*scale)),Image.Resampling.LANCZOS)
    im.alpha_composite(a,(round(x-ax*scale),round(y-ay*scale)))
# Two deck runs; supports line up below the centre of the deck modules.
for x in (72,216,360,504,776,920,1064,1208,1352):
    place('poste_pier',x,554,.64,(60,292))
for x in (72,216,360,504,776,920,1064,1208,1352):
    place('deck_modular',x,389,.53,(192,24))
for k,x,y,s,anc in [('caixa',72,401,.62,(100,192)),('barril',216,399,.68,(64,160)),('caixa_p',490,400,.65,(64,122)),('guindaste',918,400,.66,(68,492)),('caixa',1208,400,.64,(100,192)),('barril',1350,399,.67,(64,160)),('lampiao',948,200,.66,(50,0)),('pedra',1350,550,.76,(90,116))]:
    place(k,x,y,s,anc)
# Water tint over submerged ends, for this static illustration only.
overlay=Image.new('RGBA',(W,H));d=ImageDraw.Draw(overlay);d.rectangle((0,472,W,H),fill=(19,117,175,72));im.alpha_composite(overlay)
d=ImageDraw.Draw(im)
d.rectangle((0,0,W,48),fill=(17,39,55,223));font=ImageFont.truetype('DejaVuSans.ttf',20)
d.text((18,12),'CAVEAUST • W1 | montagem experimental de módulos (não é captura do editor)',font=font,fill='#fff3d2')
im.convert('RGB').save(out/'montagem_pier.jpg',quality=90)
