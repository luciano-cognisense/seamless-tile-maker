from items2 import *
import sys
ids=sys.argv[1].split(',')
ims=[]
for i in ids:
    f=ITEMS[i]
    try:ims.append(f(1) if i in('farol','checkpoint','moeda','diamante') else f())
    except Exception as e:
        import traceback;traceback.print_exc();print('ERR',i)
W=sum(i.width for i in ims)+10*(len(ims)+1);Hh=max(i.height for i in ims)+20
c=Image.new('RGBA',(W,Hh),(150,200,222,255));x=10
for i in ims:c.alpha_composite(i,(x,Hh-i.height-8));x+=i.width+10
c.convert('RGB').save('/home/claude/shots/hd2.png');print(c.size)
