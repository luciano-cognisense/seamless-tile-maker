import json
from pathlib import Path
here=Path(__file__).resolve().parent; repo=here.parents[2]
p=json.loads((repo/'fase_demo_mundo1.json').read_text());p['config']['pier3d']=True
def level(n):
    cols=n+8;rows=12;start=4;r=6
    layers={k:[['.']*cols for _ in range(rows)] for k in ('agua','fundo','frente')}
    for c in range(start,start+n):layers['frente'][r][c]='='
    for c in list(range(start,start+n,4))+([start+n-1] if (n-1)%4 else []):
        for j in range(r+1,10):layers['fundo'][j][c]='|'
    for j in range(6,rows):
        layers['agua'][j]=['~']*cols
    objs=[]
    if n>=10:
        for i,k in [(1,'caixa'),(4,'barril'),(7,'guindaste'),(11,'caixa_p'),(13,'barril'),(17,'caixa'),(21,'barril'),(26,'guindaste'),(32,'caixa'),(38,'barril'),(45,'caixa_p')]:
            if i<n-1:objs.append({'id':'u_CaveaustW1_'+k,'x':start+i+.5,'y':r+.05,'f':0})
    return {'nome':f'Píer contínuo {n} tiles','cols':cols,'rows':rows,'camadas':{k:[''.join(row) for row in a] for k,a in layers.items()},'objetos':objs,'marcadores':[{'c':start,'r':r-1,'tipo':'inicio'},{'c':start+n-1,'r':r-1,'tipo':'fim'}]}
p['fases']=[level(n) for n in (2,10,50)];p['atual']=2
(here/'fase_pier_continuo.json').write_text(json.dumps(p,ensure_ascii=False,separators=(',',':')))
