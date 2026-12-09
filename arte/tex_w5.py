from tex import *
import tex
def snow_cap(seed=3,w=512,h=128):
    def pw(sd,sy,sx):
        r=np.random.default_rng(sd);a=r.random((max(2,h//sy),max(2,w//sx)));yy,xx=np.mgrid[0:h,0:w];return ndi.map_coordinates(a,[yy*a.shape[0]/h,xx*a.shape[1]/w],order=3,mode='grid-wrap')
    Y,X=np.mgrid[0:h,0:w];t=Y/h
    n=pw(seed,30,40)*.6+pw(seed+1,10,14)*.4
    v=np.clip(1-t*.8+.25*(n-.5),0,1)
    col=ramp(v,[(0,(150,184,226)),(.4,(204,226,248)),(.75,(240,248,255)),(1,(255,255,255))])
    sp=(pw(seed+5,3,3)>.84)&(t<.6);col[sp]=np.minimum(255,col[sp]+25)
    return np.clip(col,0,255).astype(np.uint8)
A=stone(41,pal=((31,45,73),(71,89,124),(107,129,166),(160,186,220)),mort=(18,26,44),mossk=0)
# gelo: voronoi grande, claro, rachaduras
B=stone(43,pal=((42,93,140),(96,170,220),(160,214,244),(240,252,255)),mort=(30,70,110),mossk=0)
P=planks(45,rows=2,tone=((58,36,18),(106,68,36),(143,95,51),(220,172,110)))
Cp=snow_cap()
Image.fromarray(np.hstack([np.vstack([A,A]),np.vstack([B,B]),np.vstack([P,P])])).save('/home/claude/shots/tex_w5.png')
d=json.load(open('/home/claude/art/tex_all.json'));d['w5']={'A':tex.enc(A),'B':tex.enc(B),'P':tex.enc(P),'cap':tex.enc(Cp)}
json.dump(d,open('/home/claude/art/tex_all.json','w'));print('ok')
