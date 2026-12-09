# Caveaust — Mundo 1 / Costa dos Pescadores
## Experimento de ambientação costeira

A versão preserva os 20 tiles estruturais do píer com pilares duplos, o encaixe
de 96 px e a superfície de colisão unidirecional. Todos os novos assets são
originais, modelados/renderizados ou calculados proceduralmente.

### Abrir no editor
1. Abra `index.html` localmente no navegador.
2. Entre na aba **Fase**, clique em **Importar pacote** e carregue
   `pacote_costa.json`.
3. Clique em **Abrir projeto** e carregue `fase_costa.json`.
4. A fase de 50 tiles tem a ambientação experimental e o píer 3D ativados.
   A opção "Ambientação costeira 3D" no modo Cenários permite alternar para a
   arte anterior. Outros mundos mantêm seus assets.
5. Os objetos submarinos estão na categoria de decoração. O tile "Fundo marinho
   (decorativo)" é pintável na camada fundo, sem colisão. Use blocos sólidos
   separados se quiser limitar a passagem do jogador.

### Novidades
- Seis camadas de paralaxe: céu, falésias distantes, baía, vila/porto, barcos,
  gaivotas. A vila, vegetação, farol e barcos são modelos 3D renderizados.
- Água com crista animada, três bandas submersas com emendas exatas, quatro
  quadros por banda, reflexos estilizados no fundo e iluminação por profundidade.
- A camada visual da água é composta sobre os sprites para colorir os pilares
  e decorações submersos. Ela não adiciona colisão.
- Três sprites submarinos originais (rochas e algas, algas, cardume) e dois
  tiles de sedimento. O pacote tem 10 objetos editáveis; a fase de 50 tiles
  contém 48 instâncias de objetos.
- A exportação Godot inclui tiles, animações, sprites, recursos de paralaxe
  e a camada visual da água. As camadas visuais não implementam a física de
  natação: essa é uma etapa futura do jogo.

### Reprodução
Na raiz do repositório, Blender, Python com Pillow/NumPy/SciPy, Node com
@napi-rs/canvas e Godot 4.x:
```sh
blender -b -t 8 --python experiments/w1_visual/atmosphere/render_coast.py -- --out /tmp/w1-atmosphere --samples 32
blender -b -t 8 --python experiments/w1_visual/atmosphere/render_seabed.py -- --out /tmp/w1-atmosphere --samples 32
python experiments/w1_visual/atmosphere/package_seabed.py --renders /tmp/w1-atmosphere
python experiments/w1_visual/atmosphere/build_atmosphere.py --renders /tmp/w1-atmosphere
CAVEAUST_PROJECT=experiments/w1_visual/atmosphere/fase_costa.json CAVEAUST_PACK=experiments/w1_visual/atmosphere/pacote_costa.json node experiments/w1_visual/modular/test_editor.cjs /tmp/w1-atmosphere-test
```
A captura de tela resulta do mesmo método de renderização usado no editor, via
Canvas nativo. Não é uma pintura conceitual. Testes de integração Godot em
`validate_coast.gd` e `../modular/validate_walk.gd`; veja instruções anteriores
para criar project.godot e importar antes de executá-los. O jogo completo não
está implementado e a interface do navegador não foi testada manualmente.
