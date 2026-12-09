import json,io,base64
from items7 import *
ITEMS.update(ITEMS3)
M1={m['id']:m for m in json.load(open('meta_w1.json'))}
def m(id_,nome,cat,fw,fh,frames,fps,anc,z,grupo=''):return dict(id=id_,nome=nome,cat=cat,fw=fw,fh=fh,frames=frames,fps=fps,anc=anc,z=z,grupo=grupo)
M4={'cachoeira':m('cachoeira','Cachoeira','efeito',80,200,6,8,[40,196],'frente'),'moinho':m('moinho','Moinho d\'água','construcao',240,230,8,8,[120,216],'atras'),
'comporta':m('comporta','Comporta','prop',110,150,1,6,[55,146],'meio'),'barco':m('barco','Barco a remo','prop',150,70,4,3,[75,58],'meio'),
'nenufar':m('nenufar','Vitória-régia','deco',80,34,1,6,[40,30],'meio'),'junco':m('junco','Juncos','deco',60,110,4,4,[30,106],'frente'),
'tronco':m('tronco','Tronco','prop',130,44,1,6,[65,38],'meio'),'placa':m('placa','Placa','prop',80,100,1,6,[40,96],'meio')}
M4.update({'pilha_toras':m('pilha_toras','Pilha de toras','prop',130,90,1,6,[65,86],'meio'),'toco_machado':m('toco_machado','Toco com machado','prop',90,76,1,6,[40,70],'meio'),'cabana_log':m('cabana_log','Cabana de toras','construcao',250,210,1,6,[125,206],'atras'),'casa_arvore':m('casa_arvore','Casa na árvore','construcao',280,340,1,6,[135,334],'atras'),'carroca':m('carroca','Carroça de toras','prop',150,90,1,6,[75,82],'meio'),'cogumelo':m('cogumelo','Cogumelos','deco',60,50,1,6,[30,46],'meio'),'samambaia':m('samambaia','Samambaia','deco',80,60,4,4,[40,58],'frente'),'cerca':m('cerca','Cerca de madeira','prop',130,60,1,6,[65,56],'meio')})
M4.update({'pinheiro_neve':m('pinheiro_neve','Pinheiro nevado','deco',120,200,1,6,[60,196],'meio'),'boneco_neve':m('boneco_neve','Boneco de neve','deco',90,110,1,6,[45,108],'meio'),'iglu':m('iglu','Iglu','construcao',150,100,1,6,[75,96],'atras'),'treno':m('treno','Trenó','prop',140,70,1,6,[70,66],'meio'),'pingentes':m('pingentes','Pingentes de gelo','deco',120,90,1,6,[60,4],'frente'),'cristal_gelo':m('cristal_gelo','Cristais de gelo','deco',90,90,1,6,[45,86],'meio'),'cabana_neve':m('cabana_neve','Cabana nevada','construcao',240,190,1,6,[120,188],'atras'),'fogueira':m('fogueira','Fogueira','prop',70,80,6,8,[35,72],'meio'),'tenda_neve':m('tenda_neve','Tenda','prop',160,110,1,6,[80,104],'meio')})
animated={'bandeira':4,'fim':6,'lampiao':4,'checkpoint':4,'moeda':8,'diamante':6,**ANIM5,**ANIM6,**ANIM7}
# (id, noturno?)
order=[('moeda',0),('diamante',0),('checkpoint',0),('inicio',0),('fim',0),('caixa',0),('caixa_p',0),('barril',0),('corda_rolo',0),('bandeira',0),('lampiao',0),('poste_pier',0),('placa',0),('cerca',0),('pilha_toras',0),('tronco',0)]+[(k,0) for k in ITEMS7]
ALL={**ITEMS,**ITEMS4,**ITEMS5,**ITEMS6,**ITEMS7}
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
pack={'tipo':'stm-pack','versao':1,'nome':'Montanhas Geladas (HD)','T':96*K,'mundo':'w5','itens':out}
open('/home/claude/pack_w5_hd.json','w').write(json.dumps(pack));print(len(json.dumps(pack))//1024,'KB total')
