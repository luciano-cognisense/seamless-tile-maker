# Mundo 1 — Píer 3D contínuo (etapa 2)

O deck deixa de ser um sprite livre e passa a ser um tileset de plataformas real, com passos de 96 px. Cada sprite contém quatro tábuas, uma viga longitudinal e travessas. Há 1 peça isolada, 1 de início, 6 centrais, 1 de fim, todas com/sem encaixe de pilar; 2 peças de pilar decorativo (meio e base). A câmera ortográfica tem yaw zero: o eixo horizontal do mundo coincide com o eixo horizontal da imagem. As variantes são recortadas da mesma estrutura, e as bordas conectáveis têm exatamente os mesmos valores RGBA. A superfície de colisão permanece na linha superior da célula, igual para todas, sem colidir pelos pilares.

## Experimentar
1. Abrir o `index.html` da branch experimental. Em Cenários, selecionar o Mundo 1 e marcar **Píer 3D contínuo (experimental · Mundo 1)**.
2. Na etapa Fase, usar a ferramenta Plataforma (pincel ou retângulo) e desenhar quantas células desejar. Colocar Poste na camada fundo imediatamente abaixo para ativar o encaixe de pilar; continuar colocando postes verticalmente.
3. Para experimentar um percurso pronto, importar `../output/pacote_w1_poc.json` para os objetos decorativos 3D (opcional para os tiles) e abrir `fase_pier_continuo.json` via Abrir projeto. Há três fases: 2, 10 e 50 tiles. A opção é preservada na configuração JSON.
4. A exportação da fase usa o atlas modificado, os módulos selecionados e suas colisões one-way. A opção não interfere em outros mundos ou projetos sem flag.

## Evidência
- `demo_pier_continuo.png`: recorte do renderer real da Fase, com sprites do POC anterior e os novos tiles.
- `demo_50_tiles.png`: fase completa de 50 tiles (4.800 px de plataforma).
- A demo apresenta o fundo e a água existentes, sem aperfeiçoar esses elementos neste ciclo.
- Os PNGs foram produzidos pelo mesmo código de renderização JavaScript do editor, executado com Canvas nativo no Node, sem captura da interface do navegador.

## Reproduzir e testar
A partir da raiz do repo (Blender 4.3, Python + Pillow + NumPy, Node + @napi-rs/canvas, Godot 4):
```sh
blender -b -t 8 --python experiments/w1_visual/modular/render_deck.py -- --out /tmp/w1-modular --samples 64
python experiments/w1_visual/modular/build_tiles.py --renders /tmp/w1-modular
python experiments/w1_visual/modular/create_demo.py
node experiments/w1_visual/modular/test_editor.cjs /tmp/w1-test
cp experiments/w1_visual/modular/validate_walk.gd /tmp/w1-test/
printf '[application]\nconfig/name="Pier validation"\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n' >/tmp/w1-test/project.godot
godot --headless --editor --path /tmp/w1-test --import --quit
godot --headless --path /tmp/w1-test --script validate_walk.gd --fixed-fps 60
```

Resultados observados:
- 196 combinações de bordas de deck/encaixe de pilar comparadas pixel a pixel (96 px); encaixes verticais também idênticos.
- Seleção de extremidades, seis variantes disponíveis, pontas recalculadas ao apagar e restauradas ao repintar, e colisões uniformes: 2, 10 e 50 tiles, no código real do editor.
- Godot 4.7.2: importação do atlas e TileSet real; CharacterBody2D pousou, atravessou todas as emendas sem perder o chão e passou de baixo para cima, nos três percursos.
- O Chromium local ainda não tem o binário do navegador, logo não houve teste de cliques e interface visual. Canvas e lógica de renderização foram testados sem interface; a execução completa no jogo Caveaust permanece a validar.
- A fidelidade de cor nas emendas foi validada a 96 px. Outros tamanhos usam o redimensionamento padrão de Canvas. A opção experimental é opt-in e substitui somente as plataformas e pilares, não muda objetos nem materiais dos blocos.
