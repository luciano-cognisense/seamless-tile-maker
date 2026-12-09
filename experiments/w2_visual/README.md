# Mundo 2 (Porto noturno) — pipeline 3D (Blender)

Aplica o método do experimento do Mundo 1 (modelos originais por código, câmera ortográfica, Cycles) ao Mundo 2, com iluminação noturna (lua azulada + luz quente de lampiões e janelas emissivas).

- `render_w2.py`: props (galeão, armazém, barraca, canhão, caixas, barris, sacos, cabeço, poste com lampião em 4 frames, âncora, poste de píer, pilha de pano).
- `render_bg_w2.py`: camadas de fundo 3072x1280 (cidade com farol e igreja, navios, cais com pilares).
- `package_w2.py`: monta `pacote_mundo2_3d.json` sobre o pacote procedural (moeda, checkpoint, bandeiras, lampiões e efeitos continuam os do pacote HD).
- `build_bg_w2.py`: névoa de profundidade e codificação das camadas (céu, lua e mar continuam procedurais).

Reproduzir: `pip install bpy` (Python 3.13), depois
```sh
python experiments/w2_visual/render_w2.py -- --out /tmp/w2r --samples 32
python experiments/w2_visual/render_bg_w2.py -- --out /tmp/w2bg --samples 24
python experiments/w2_visual/package_w2.py --renders /tmp/w2r --base pacote_mundo2_hd.json --out pacote_mundo2_3d.json
```
Limites: baixa poligonagem, texturas de ruído procedural, galeão estático (sem balanço), terreno de pedra ainda é a textura procedural do Mundo 2.
