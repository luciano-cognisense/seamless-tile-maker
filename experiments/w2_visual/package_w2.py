"""Empacota os renders 3D do Mundo 2 sobre o pacote HD procedural (mantém moeda, checkpoint, bandeiras, lampiões etc.)."""
import argparse,json,base64,io
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);p.add_argument('--base',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
pack=json.loads(a.base.read_text());T=pack['T'];PX=T  # 1 unidade de mundo = 1 tile
ORTHO={'caixa':(1.3,512),'caixa_p':(1.0,512),'barril':(1.2,512),'saco':(1.1,512),'pilha_pano':(2.4,768),'canhao':(2.4,768),'cabeco':(1.2,512),
 'poste_luz':(2.0,512),'poste_pier':(1.4,512),'ancora':(1.5,512),'barraca_n':(3.0,960),'armazem':(4.4,900),'galeao':(7.4,1440)}
SCALE={'galeao':.72,'canhao':.8,'saco':1.0}
def load(name):
    im=Image.open(a.renders/(name+'.png')).convert('RGBA');return im
def fit(im,name,box):
    w,_=ORTHO[name];k=PX*w/ORTHO[name][1]*SCALE.get(name,1.0)   # px por pixel de render
    im=im.crop(box);return im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.Resampling.LANCZOS)
by={i['id']:i for i in pack['itens']}
def put(id,name,label=None,frames=1,names=None,cat=None,z=None):
    names=names or [name];ims=[load(n) for n in names];box=ims[0].getbbox()
    for im in ims[1:]:
        b=im.getbbox();box=(min(box[0],b[0]),min(box[1],b[1]),max(box[2],b[2]),max(box[3],b[3]))
    fr=[fit(im,name,box) for im in ims];fw,fh=fr[0].size;fw+=6;fh+=6
    sheet=Image.new('RGBA',(fw*len(fr),fh))
    for i,f in enumerate(fr):sheet.alpha_composite(f,(i*fw+3,3))
    b=io.BytesIO();sheet.save(b,'WEBP',quality=94,method=6)
    old=by.get(id,{})
    it=dict(id=id,nome=label or old.get('nome',id),cat=cat or old.get('cat','prop'),fw=fw,fh=fh,frames=len(fr),fps=old.get('fps',6) if len(fr)>1 else 6,anc=[fw//2,fh-3],z=z or old.get('z','meio'),grupo=old.get('grupo',''),img='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())
    if id in by:pack['itens'][pack['itens'].index(by[id])]=it
    else:pack['itens'].append(it)
    by[id]=it;print(id,fw,fh,len(b.getvalue())//1024,'KB')
for id in['caixa','caixa_p','barril','saco','pilha_pano','canhao','cabeco','poste_pier','ancora','barraca_n','armazem','galeao']:put(id,id)
put('poste_luz','poste_luz',names=['poste_luz_%d'%i for i in range(4)])
pack['nome']='Porto dos Contrabandistas (3D)'
a.out.write_text(json.dumps(pack,ensure_ascii=False))
print(len(pack['itens']),'itens',a.out.stat().st_size//1024,'KB')
