from tex import *
import tex
A=stone(61,pal=((43,42,27),(107,106,70),(147,141,92),(205,198,150)),mort=(26,26,16),mossk=1.8)
B=stone(63,pal=((44,32,24),(91,65,41),(129,96,57),(190,160,108)),mort=(26,18,12),mossk=1.6)
Cp=grass_cap(12)
d=json.load(open('/home/claude/art/tex_all.json'));d['w7']={'A':tex.enc(A),'B':tex.enc(B),'P':tex.enc(A),'cap':tex.enc(Cp)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
