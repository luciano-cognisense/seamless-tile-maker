from tex import *
import tex
A=planks(31,rows=2,tone=((59,34,16),(108,69,36),(152,100,47),(226,176,109)))
B=stone(33,pal=((53,44,38),(98,82,70),(134,114,98),(168,146,128)),mort=(34,26,20),mossk=1.4)
Cp=grass_cap(8)
Image.fromarray(np.hstack([np.vstack([A,A]),np.vstack([B,B])])).save('/home/claude/shots/tex_w4.png')
d=json.load(open('/home/claude/art/tex_all.json'));d['w4']={'A':tex.enc(A),'B':tex.enc(B),'cap':tex.enc(Cp)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
