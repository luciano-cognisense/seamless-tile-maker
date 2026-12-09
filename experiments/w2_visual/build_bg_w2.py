"""Combina as camadas 3D (cidade, navios, cais) com céu e mar procedurais do Mundo 2 e gera bg_w2 3D."""
import sys,json,numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0,'/home/claude/art')
from bg import enc
src=Path(sys.argv[1]);base=json.load(open(sys.argv[2]));outp=sys.argv[3]
HZ=np.array([46,60,118.])
def haze(name,k):
    im=np.asarray(Image.open(src/(name+'.png')).convert('RGBA')).astype(float)
    lit=(im[...,:3].max(2,keepdims=True)>215)
    im[...,:3]=np.where(lit,im[...,:3],im[...,:3]*(1-k)+HZ*k)
    return im
out=dict(base['w2'])
for n,k in(('cidade',.30),('navios',.55),('cais',.06)):
    d,_=enc(haze(n,k));out[n]=d;print(n,len(d)//1024,'KB')
json.dump({'w2':out},open(outp,'w'))
