from items4 import *
import sys
night(True)
ids=sys.argv[1].split(',');ims=[]
for i in ids:
    try:ims.append(ITEMS4[i](1) if i in ANIM4 else ITEMS4[i]())
    except Exception:
        import traceback;traceback.print_exc()
W=sum(i.width for i in ims)+10*(len(ims)+1);Hh=max(i.height for i in ims)+20
c=Image.new('RGBA',(W,Hh),(24,30,60,255));x=10
for i in ims:c.alpha_composite(i,(x,Hh-i.height-8));x+=i.width+10
c.convert('RGB').save('/home/claude/shots/hd4.png');print(c.size)
