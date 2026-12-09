from tex import *
import tex
A=planks(11,rows=2,tone=((18,10,6),(52,30,16),(88,54,28),(132,88,48)))
B=(stone(17,pal=((26,30,46),(62,70,96),(100,112,142),(150,162,196)),mort=(12,14,22),mossk=0)*.84).astype(np.uint8)
# brilho de umidade: realce frio nos relevos
def wet(a,k=1.0):
    a=a.astype(float);g=a.mean(2);t=np.clip((g-np.percentile(g,70))/(np.percentile(g,99)-np.percentile(g,70)),0,1)[...,None];a=a+t*np.array([6,12,30])*k;return np.clip(a,0,255).astype(np.uint8)
A=wet(A,1);B=wet(B,1)
Image.fromarray(np.hstack([np.vstack([A,A]),np.vstack([B,B])])).save('/home/claude/shots/tex_w2.png')
d=json.load(open('/home/claude/art/tex_w1.json'));d['w2']={'A':tex.enc(A),'B':tex.enc(B)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
