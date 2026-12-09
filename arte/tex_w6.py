from tex import *
import tex
A=stone(51,pal=((17,13,27),(43,37,64),(66,57,92),(110,100,146)),mort=(8,6,14),mossk=0)
B=planks(53,rows=2,tone=((43,24,8),(90,52,20),(132,80,31),(190,126,60)))
d=json.load(open('/home/claude/art/tex_all.json'));d['w6']={'A':tex.enc(A),'B':tex.enc(B),'P':tex.enc(B)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
