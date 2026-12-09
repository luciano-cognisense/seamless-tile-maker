import json,io,base64
from items4 import *
ITEMS.update(ITEMS3)
M1={m['id']:m for m in json.load(open('meta_w1.json'))}
def m(id_,nome,cat,fw,fh,frames,fps,anc,z,grupo=''):return dict(id=id_,nome=nome,cat=cat,fw=fw,fh=fh,frames=frames,fps=fps,anc=anc,z=z,grupo=grupo)
M4={'saco':m('saco','Saco de mercadoria','prop',70,80,1,6,[35,76],'meio'),'bau':m('bau','Baú do tesouro','prop',90,70,2,1,[45,66],'meio'),
'pilha_pano':m('pilha_pano','Caixotes com pano','prop',130,120,1,6,[65,116],'meio'),'poste_luz':m('poste_luz','Poste com lampião','prop',90,190,4,6,[45,186],'meio'),
'lampiao_g':m('lampiao_g','Lampião de parede','prop',70,100,4,6,[10,10],'frente'),'bandeira_pirata':m('bandeira_pirata','Bandeira pirata','marco',90,150,4,5,[16,146],'meio'),
'canhao':m('canhao','Canhão','prop',120,80,1,6,[60,76],'meio'),'cabeco':m('cabeco','Cabeço de amarração','prop',60,70,1,6,[30,66],'meio'),
'barraca_n':m('barraca_n','Barraca do mercado','prop',150,140,1,6,[75,136],'meio'),'armazem':m('armazem','Armazém do porto','construcao',260,300,1,6,[130,296],'atras'),
'galeao':m('galeao','Galeão pirata','construcao',400,340,4,2,[200,300],'atras'),'vela_negra':m('vela_negra','Vela pirata','prop',160,200,6,3,[80,0],'atras')}
animated={'bandeira':4,'fim':6,'guindaste':6,'lampiao':4,'farol':4,'checkpoint':4,'moeda':8,'diamante':6,**ANIM4}
# (id, noturno?)
order=[('moeda',0),('diamante',0),('checkpoint',0),('inicio',0),('fim',0),('bandeira_pirata',1),('caixa',1),('caixa_p',1),('pilha_pano',1),('barril',1),('saco',1),('bau',1),('corda_rolo',1),('boia',1),('ancora',1),('canhao',1),('cabeco',1),('bandeira',1),('lampiao',0),('lampiao_g',0),('poste_luz',0),('rede',1),('barraca_n',1),('guindaste',1),('poste_pier',1),('vela_negra',1),('galeao',1),('armazem',1),('farol',1)]
ALL={**ITEMS,**ITEMS4}
ALL['barril']=ITEMS['barril'];ALL['caixa']=ITEMS['caixa']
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
pack={'tipo':'stm-pack','versao':1,'nome':'Porto dos Contrabandistas (HD)','T':96*K,'mundo':'w2','itens':out}
open('/home/claude/pack_w2_hd.json','w').write(json.dumps(pack));print(len(json.dumps(pack))//1024,'KB total')
