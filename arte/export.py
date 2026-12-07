import json,io,base64,sys
from items3 import *
ITEMS.update(ITEMS3)
meta={m['id']:m for m in json.load(open('meta_w1.json'))}
animated={'bandeira':4,'fim':6,'veleiro':4,'grama':4,'alga':6,'gaivota':2,'peixe':4,'guindaste':6,'lampiao':4,'farol':4,'checkpoint':4,'moeda':8,'diamante':6}
out=[]
for id_,fn in ITEMS.items():
    m=meta[id_];n=m['frames'];fw,fh=m['fw']*K,m['fh']*K
    sheet=Image.new('RGBA',(fw*n,fh),(0,0,0,0))
    for f in range(n):
        im=fn(f) if id_ in animated else fn()
        if im.size!=(fw,fh) and id_=='ancora':im=im.resize((fw,fh),Image.LANCZOS)
        if im.size!=(fw,fh):
            c=Image.new('RGBA',(fw,fh),(0,0,0,0));c.alpha_composite(im.crop((0,0,min(fw,im.width),min(fh,im.height))));im=c
        sheet.alpha_composite(im,(f*fw,0))
    b=io.BytesIO();sheet.save(b,'WEBP',quality=93,method=6)
    d=dict(m);d['fw']=fw;d['fh']=fh;d['anc']=[m['anc'][0]*K,m['anc'][1]*K];d['img']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    out.append(d);print(id_,len(b.getvalue())//1024,'KB',(fw,fh,n))
pack={'tipo':'stm-pack','versao':1,'nome':'Costa dos Pescadores (HD)','T':96*K,'mundo':'w1','itens':out}
open('/home/claude/pack_w1_hd.json','w').write(json.dumps(pack));print(len(json.dumps(pack))//1024,'KB total')
