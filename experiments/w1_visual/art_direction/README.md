# Caveaust — estudo de direção artística: madeira salgada

A referência de design é o método geral de arte pré-renderizada dos jogos 2.5D dos anos 1990: silhuetas legíveis, materiais expressivos, iluminação direcional, contraste e profundidade. Não há sprites, texturas, personagens, mapas, ou outros assets copiados de jogos. Todas as geometrias e texturas deste experimento são procedurais originais.

## Aprendizado

- Começar por uma estrutura visualmente plausível (viga contínua, travessas, tábuas de larguras distintas), em vez de uma grade visivelmente regular.
- Fazer cortes e irregularidades na forma, não somente ruído na textura.
- Luz principal quente, preenchimento frio mais fraco e sombras entre tábuas; veios orientados por material.
- Pilares facetados com cordas e ferragens; objetos complementares recebem a mesma paleta.
- Manter arte e colisão separadas: encaixes visuais de 96 px, superfície de colisão plana e contínua.
- Trabalhar material, atmosfera e composição em ciclos distintos. O fundo e a água foram preservados neste teste A/B; ainda não têm o tratamento artístico necessário. Não é uma vertical slice final.

## Abrir a demonstração
Abra o index.html, entre na etapa Fase, use Importar pacote para carregar pacote_w1_arte.json e Abrir projeto para carregar fase_pier_arte.json. A fase de 50 tiles já está selecionada, e a opção de píer 3D está ativa. As novas texturas do píer estão embutidas no editor. A importação do pacote é necessária apenas para os objetos decorativos.

## Reproduzir
Na raiz do repositório, com Blender 4.3, Python/Pillow/NumPy e Node + @napi-rs/canvas:
```sh
blender -b -t 8 --python experiments/w1_visual/art_direction/render_weathered.py -- --out /tmp/w1-weathered --samples 48
python experiments/w1_visual/art_direction/package_weathered.py --renders /tmp/w1-weathered
CAVEAUST_PROJECT=experiments/w1_visual/art_direction/fase_pier_arte.json CAVEAUST_PACK=experiments/w1_visual/art_direction/pacote_w1_arte.json node experiments/w1_visual/modular/test_editor.cjs /tmp/w1-art-test
```
O teste Godot está descrito em ../modular/README.md; usar /tmp/w1-art-test.

## Resultados
- 20 tiles, 196 combinações horizontais com RGBA de borda idêntico, encaixes verticais idênticos em 96 px.
- 7 sprites decorativos originais com novos materiais/paleta (incluindo a caixa pequena).
- O renderer real do editor foi executado via Canvas nativo e produziu as imagens demo_arte.png, demo_50_tiles_arte.png. O comparativo antes_depois.png mantém o mesmo cenário.
- 2, 10 e 50 tiles: autotiling, apagar/repintar, continuidade pixel a pixel, personagem atravessa todas as emendas e salta por baixo (Godot 4.7.2).
- A interface de navegador não foi validada (executável local ausente); o jogo completo e o tratamento atmosférico permanecem pendentes.

## Revisão estrutural: pilares duplos
A mesma peça modular agora representa dois pilares deslocados nos eixos X e Y
do modelo, um dianteiro e um traseiro, com contraste de materiais, amarrações,
travessas diagonais e pés de madeira independentes. A superfície do deck não
foi alterada. Os encaixes e a colisão continuam os mesmos. A água e o fundo
permanecem como controle para avaliar isoladamente a profundidade da estrutura.
Para alterar apenas esta geometria, reutilize o deck_strip.png do render
anterior e execute:
```sh
CAVEAUST_PIER_ONLY=1 CAVEAUST_SUPPORTS_ONLY=1 blender -b -t 8 --python experiments/w1_visual/art_direction/render_weathered.py -- --out /tmp/w1-double --samples 48
python experiments/w1_visual/modular/build_tiles.py --renders /tmp/w1-double
CAVEAUST_PROJECT=experiments/w1_visual/art_direction/fase_pier_arte.json CAVEAUST_PACK=experiments/w1_visual/art_direction/pacote_w1_arte.json node experiments/w1_visual/modular/test_editor.cjs /tmp/w1-double-test
```
