"""Build original weathered pack and demo, keeping the prior pack separate."""
import argparse,json,subprocess,sys
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);a=p.parse_args()
here=Path(__file__).resolve().parent;root=here.parent;repo=root.parents[1]
subprocess.run([sys.executable,str(root/'modular/build_tiles.py'),'--renders',str(a.renders)],check=True)
subprocess.run([sys.executable,str(root/'package_assets.py'),'--renders',str(a.renders),'--out',str(here)],check=True)
p=here/'pacote_w1_poc.json';pack=json.loads(p.read_text());pack['nome']='Caveaust Arte W1'
pack['itens']=[i for i in pack['itens'] if i['id']!='deck_modular']
(here/'pacote_w1_arte.json').write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':')))
p.unlink();(here/'fase_w1_poc.json').unlink()
level=json.loads((root/'modular/fase_pier_continuo.json').read_text())
for f in level['fases']:
    for o in f['objetos']:o['id']=o['id'].replace('u_CaveaustW1_','u_CaveaustAr_')
(here/'fase_pier_arte.json').write_text(json.dumps(level,ensure_ascii=False,separators=(',',':')))
# New art is slightly thicker; collision surface is unchanged.
html=repo/'index.html';s=html.read_text().replace('platH=deck3d?T*47/96:th','platH=deck3d?T*58/96:th');html.write_text(s)
