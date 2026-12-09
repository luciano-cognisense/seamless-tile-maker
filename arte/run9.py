from items9 import *
import sys
night(False);cv.NIGHT[0]=None
ims=[]
for i in sys.argv[1].split(','):
    try:ims.append(ITEMS9[i](1) if i in ANIM9 else ITEMS9[i]())
    except Exception:
        import traceback;traceback.print_exc()
W=sum(i.width for i in ims)+10*(len(ims)+1);Hh=max(i.height for i in ims)+20
c=Image.new('RGBA',(W,Hh),(120,200,220,255));x=10
for i in ims:c.alpha_composite(i,(x,Hh-i.height-8));x+=i.width+10
c.convert('RGB').save('/home/claude/shots/hd9.png');print(c.size)
