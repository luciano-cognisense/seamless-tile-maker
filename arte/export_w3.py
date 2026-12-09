import json,io,base64
from items5 import *
ITEMS.update(ITEMS3)
M1={m['id']:m for m in json.load(open('meta_w1.json'))}
def m(id_,nome,cat,fw,fh,frames,fps,anc,z,grupo=''):return dict(id=id_,nome=nome,cat=cat,fw=fw,fh=fh,frames=frames,fps=fps,anc=anc,z=z,grupo=grupo)
M4={'cachoeira':m('cachoeira','Cachoeira','efeito',80,200,6,8,[40,196],'frente'),'moinho':m('moinho','Moinho d\'água','construcao',240,230,8,8,[120,216],'atras'),
'comporta':m('comporta','Comporta','prop',110,150,1,6,[55,146],'meio'),'barco':m('barco','Barco a remo','prop',150,70,4,3,[75,58],'meio'),
'nenufar':m('nenufar','Vitória-régia','deco',80,34,1,6,[40,30],'meio'),'junco':m('junco','Juncos','deco',60,110,4,4,[30,106],'frente'),
'tronco':m('tronco','Tronco','prop',130,44,1,6,[65,38],'meio'),'placa':m('placa','Placa','prop',80,100,1,6,[40,96],'meio')}
animated={'bandeira':4,'fim':6,'lampiao':4,'checkpoint':4,'moeda':8,'diamante':6,**ANIM5}
# (id, noturno?)
order=[('moeda',0),('diamante',0),('checkpoint',0),('inicio',0),('fim',0),('caixa',0),('caixa_p',0),('barril',0),('corda_rolo',0),('bandeira',0),('lampiao',0),('arbusto',0),('grama',0),('pedra',0),('alga',0),('peixe',0),('cabana',0),('poste_pier',0)]+[(k,0) for k in ITEMS5]
ALL={**ITEMS,**ITEMS4,**ITEMS5}
out=[]
for id_,nt in order:
    night(bool(nt));meta=M4.get(id_) or M1[id_];n=meta['frames'];fw,fh=meta['fw']*K,meta['fh']*K;fn=ALL[id_]
    sheet=Image.new('RGBA',(fw*n,fh),(0,0,0,0))
    for f in range(n):
        im=fn(f) if id_ in animated else fn()
        if im.size!=(fw,fh):
            c=Image.new('RGBA',(fw,fh),(0,0,0,0));c.alpha_composite(im.crop((0,0,min(fw,im.width),min(fh,im.height))));im=c
        sheet.alpha_composite(im,(f*fw,0))
    b=io.BytesIO();sheet.save(b,'WEBP',quality=93,method=6)
    d=dict(meta);d['fw']=fw;d['fh']=fh;d['anc']=[meta['anc'][0]*K,meta['anc'][1]*K];d['img']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    out.append(d);print(id_,len(b.getvalue())//1024,'KB')
night(False)
pack={'tipo':'stm-pack','versao':1,'nome':'Vila das Águas (HD)','T':96*K,'mundo':'w3','itens':out}
open('/home/claude/pack_w3_hd.json','w').write(json.dumps(pack));print(len(json.dumps(pack))//1024,'KB total')
