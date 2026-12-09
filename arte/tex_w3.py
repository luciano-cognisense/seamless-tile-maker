from tex import *
import tex
A=planks(21,rows=2,tone=((74,45,20),(128,83,42),(181,125,64),(243,204,136)))
B=stone(23,pal=((44,58,42),(88,106,76),(128,148,106),(166,188,138)),mort=(28,38,26),mossk=1.8)
Cp=grass_cap(6)
Image.fromarray(np.hstack([np.vstack([A,A]),np.vstack([B,B])])).save('/home/claude/shots/tex_w3.png')
d=json.load(open('/home/claude/art/tex_all.json'));d['w3']={'A':tex.enc(A),'B':tex.enc(B),'cap':tex.enc(Cp)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
