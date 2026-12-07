from items1 import *
ims=[caixa(),barril(),pilha(),rolo_corda(),ancora(),lampiao_img(.4)]
W=sum(i.width for i in ims)+10*(len(ims)+1);Hh=max(i.height for i in ims)+20
c=Image.new('RGBA',(W,Hh),(246,232,204,255));x=10
for i in ims:c.alpha_composite(i,(x,Hh-i.height-8));x+=i.width+10
c.convert('RGB').save('/home/claude/shots/hd1.png');print(c.size)
