# Caveaust — W1 Mercado dos pescadores
Experimento original de direção artística do primeiro mundo, sem assets de terceiros.
 
## Abrir
1. Abra o index.html em um navegador.
2. Em Fase, importe o pacote "pacote_mercado.json" na seção Objetos.
3. Carregue "fase_mercado.json". Selecione W1 · Mercado dos pescadores.
4. Em Cenários, a opção Tábuas profundas permite comparar com os módulos anteriores (píer 3D deve estar ligado).
5. Selecione e arraste um objeto. O botão Alternar camada do objeto ou L percorre atrás/meio/frente. Objetos na mesma camada se ordenam pela posição vertical no modo tábuas profundas.

## O que mudou
- A dimensão física da superfície de madeira de 0,62 passou para 1,116 unidades de tile. Projeção superior nominal a 96 px/tile: 28 → 50 px. Os pilares traseiros e dianteiros acompanham a ampliação.
- 20 módulos 3D, com as mesmas bordas e colisão unidirecional no topo da célula. Modo antigo preservado.
- 7 novos sprites individuais (barracas vermelha/azul, rede, corda, âncora, boia, bandeirolas); total de 17 sprites no pacote.
- Quarta fase: 64 × 14 tiles, 83 objetos, 8 segmentos de plataformas em níveis diferentes, incluindo um submerso. Estruturas e objetos podem ser editados separadamente.
- O oceano de fundo usa a linha da água, não a altura das plataformas. Objetos e pilares submersos recebem a sobreposição de água.
- Visual de duas faixas, sem mudança de colisão nem movimento 3D do jogador. A face frontal é visual; não existe uma segunda superfície física de locomoção.

## Validação
O teste Node com Canvas nativo exercita o próprio código do editor. Os percursos de 2, 10 e 50 tiles preservam pixel RGBA de borda, variantes, apagar/recolocar e colisão unidirecional. A nova fase tem 63 células de plataforma e 55 juntas horizontais exatas. A camada individual de objeto sobrevive à serialização e à exportação Godot. Godot importou a cena e confirmou os 83 sprites, a sobreposição de água sem colisão e as 63 plataformas. O teste de física anterior confirmou os percursos contínuos de 2, 10 e 50 tiles.
 
Ainda é um protótipo de cenário; a jogabilidade completa, equilíbrio dos saltos, obstáculos funcionais e interação com objetos não foram implementados nesta etapa.
