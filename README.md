# Caveaust Studio · Seamless Tile Maker

## Campanha de produção — Costa dos Pescadores

[**Mapa-múndi jogável**](https://luciano-cognisense.github.io/seamless-tile-maker/campanha/mapa/?v=11) · [Mapa da Costa dos Pescadores](https://luciano-cognisense.github.io/seamless-tile-maker/campanha/mapa/?v=11#mundo-1) · [Design do mapa](docs/mapa-mundi.md).

[**Biblioteca da campanha**](https://luciano-cognisense.github.io/seamless-tile-maker/#campanha) · [Planejamento e resultados](docs/mundo-1-producao.md). Rodada artística 02 concluída: [1-1 Travessia](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-1&v=3), [1-2 Farol](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-2&v=2), [1-3 Oficina](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-3&v=3), [1-4 Baía](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-4&v=2), [1-5 Gruta](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-5&v=3), [1-6 Cais](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-6&v=2), [1-7 Encosta](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-7&v=2), [1-8 Portão](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-8&v=2), [Guardião](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=1-chefe&v=2). Os mapas e links experimentais abaixo continuam disponíveis, independentes da nova campanha.

[Editor de fases](https://luciano-cognisense.github.io/seamless-tile-maker/#travessia) · [Jogar a Travessia da Enseada](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=travessia) · [Projeto Godot anterior](https://luciano-cognisense.github.io/seamless-tile-maker/enseada/Travessia_Godot.zip)

A fase 1 do Mundo 1 tem seis trechos. Use as setas ou A/D para andar. Segure espaço para um salto alto, solte antes para um salto curto. Baixo + espaço permite descer de uma passarela. A bandeira azul é o ponto de retorno, a vermelha é a chegada.

### Ferramentas do protagonista · pedras

[Experimente o desafio de pedras](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=pedras) na Oficina dos Pescadores. Recolha as pedras, pressione **F** para arremessar, use **↑/↓** para alterar a mira. Os arremessos têm gravidade, intervalo entre disparos e podem quebrar caixas, atingir siris e abrir grades após acertar um interruptor. O desafio é independente das duas fases da campanha.

No editor, insira **Pedras para arremessar**, **Interruptor de impacto** e **Grade acionada por interruptor** na paleta de objetos. Selecione o interruptor e a grade e atribua o mesmo **Canal do mecanismo**. Um interruptor abre todas as grades do mesmo canal no trecho; um canal diferente permanece fechado. O JSON guarda os vínculos e o projeto F5 inclui a interação. A versão atual usa pedras reutilizáveis, sem contagem de munição.

A Oficina agora inclui uma **barreira frágil** e um **siri vigia**. Selecione a barreira no editor e ajuste a resistência de 1 a 3 impactos. Ao romper, a colisão desaparece, sem alterar a contagem de caixas. Na análise de inimigos, ajuste **Audição do impacto** (0 a 8 tiles; 0 desativa): um siri móvel investiga o ponto de impacto por 2,4 s, dentro dos limites do percurso, antes de retomar seu comportamento normal. O ponto de impacto é visível por um breve círculo e o siri distraído apresenta “?”. O contato lateral continua perigoso. Impactos no piso, em sólidos e objetos podem produzir distração, inclusive quando a pedra erra o inimigo. O teste F5 reproduz essas interações para siris.

### Mecanismos temporizados e reversíveis

No editor, selecione um **Interruptor de impacto** e escolha o comportamento:

- **Permanente:** o primeiro impacto mantém a grade aberta (padrão dos projetos antigos).
- **Temporizado:** um impacto abre a passagem por 1 a 30 segundos, com ajustes de 0,5 s. Um novo impacto renova o tempo. O contador aparece no interruptor e acima da grade.
- **Alternado:** cada impacto liga ou desliga o interruptor. A abertura não expira.

Grades do mesmo canal e trecho ficam abertas enquanto pelo menos um interruptor correspondente estiver ativo. Quando o sinal acaba, a colisão volta; se o protagonista estiver atravessando a grade, o fechamento espera até que ele libere a passagem. Os estados duram a tentativa atual e reiniciar a fase restaura as condições iniciais. A Oficina dos Pescadores tem exemplos dos três modos; o desafio temporizado usa 3,5 segundos. Os novos modos também estão no controlador de teste F5 e são registrados nos metadados das cenas exportadas.

### Plataformas móveis

Adicione **Plataforma móvel** na paleta de mecanismos e selecione-a para configurar:

- **Eixo:** horizontal ou vertical.
- **Deslocamento:** distância assinada de 0,5 a 12 tiles (positivo: direita/baixo; negativo: esquerda/cima).
- **Ciclo completo:** 2 a 30 segundos, incluindo ida e volta, com aceleração e desaceleração suaves.
- **Acionamento:** automático ou por canal. Quando o sinal do canal é desligado/expira, a plataforma congela no ponto atual; quando retorna, retoma o percurso sem reiniciar.
- A vista de colisões exibe o caminho e a posição final. Percursos que excedem o mapa são limitados à área da fase; o inspetor avisa quando a rota cruza um bloco sólido. Projete rotas livres de obstáculos e com espaço para o jogador.

O personagem é carregado pela plataforma, pode saltar e pode descer com ↓ + Espaço. A colisão é de sentido único. Os elevadores antigos conservam suas regras e objetos. O projeto Godot exporta um `AnimatableBody2D` com script próprio (`plataforma_movel.gd`); o controlador F5 fornece o sinal dos interruptores. A Oficina dos Pescadores inclui uma travessia horizontal acionada por impacto e uma plataforma vertical automática, com checkpoint antes do vão de água.

### Mecanismos combinatórios

[Experimente o circuito de combinações](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=combinacoes), um treino independente da campanha e do desafio de pedras.

Selecione uma grade ou uma plataforma móvel acionada por canal. Em **Canais de entrada**, informe até seis nomes distintos, separados por vírgulas. Escolha a condição do receptor:

- **OU:** basta um canal ativo.
- **E:** todos os canais precisam estar ativos simultaneamente.
- **N de M:** defina a quantidade mínima de canais ativos.

Vários interruptores do mesmo canal produzem um único sinal (OU dentro do canal); a contagem considera canais distintos, não a quantidade de impactos. As regras podem misturar interruptores permanentes, alternados e temporizados. Se uma entrada expirar, a condição é reavaliada: grades fecham quando a passagem está livre e plataformas pausam no ponto atual. O contador do receptor indica o progresso da condição e, quando aplicável, o tempo até deixar de ser satisfeita. A vista de colisões mostra os vínculos do mecanismo selecionado; o inspetor indica canais sem emissores no trecho. Projetos anteriores mantêm a regra OU com seu canal original.

O circuito possui uma grade E com um sinal permanente e um temporizado, uma plataforma que exige dois de três sinais e uma grade OU. A combinação também funciona na exportação F5 para Godot.

### Campanha · integração dos mecanismos

- **1-1 — Travessia da Enseada:** pedras logo no início, barreira de dois impactos junto à caixa do deque elevado, plataforma horizontal acionada por `regata` e plataforma vertical com condição E (`vento-sul` permanente + `vento-norte` temporizado por 10 s).
- **1-2 — O Caminho do Farol:** pedras no início, grade da alcova com condição 2 de 3 (`gruta-A` permanente, `gruta-B` alternado, `gruta-C` temporizado por 6 s), e plataforma horizontal com condição OU (`cais-esquerda` permanente ou `cais-direita` temporizado por 8 s).
- O terreno, as caixas, cristais, moedas, elevadores originais, picareta e progressão da gruta foram preservados. As rotas principais continuam sem novas exigências de sinal; os mecanismos incentivam a exploração de percursos alternativos e recompensas.
- O protótipo da gruta inclui os mesmos mecanismos da parte exterior. O teste `node experiments/w1_visual/campanha.cjs` verifica os mecanismos nos mapas reais.

O pacote ZIP estático da biblioteca é de uma versão anterior. Para usar as mecânicas atuais no Godot, abra cada fase em **Editar fase** e gere o ZIP F5 pelo exportador.

### Interações ambientais e preparação do Mundo 1

[Experimente o Circuito Ambiental](https://luciano-cognisense.github.io/seamless-tile-maker/?jogar=ambiente). No editor, os dois novos objetos estão na paleta **Ferramentas e mecanismos**:

- **Placa de pressão:** configure quem aciona (protagonista, siri ou ambos), canal e retenção de 0–8 s após sair. Um siri vivo pode pisar na placa, inclusive após investigar o impacto de uma pedra. Placas sem retenção emitem apenas enquanto ocupadas; a morte de um siri deixa de sustentar a placa.
- **Jato de maré temporizado:** configure largura, altura, intervalo seguro, aviso e atividade. Apenas o estado ativo causa dano; no navegador, Nilo absorve um impacto quando disponível. Um jato pode ser bloqueado por uma condição E, OU ou N de M. Quando o sinal acaba, o ciclo recomeça seguro.
- A vista de colisões exibe a área configurada do jato selecionado; os vínculos por canal ligam placas, interruptores e receptores. A Travessia e o protótipo da Gruta têm uma placa para o siri na área dos deques; o Farol tem uma placa do protagonista que bloqueia um jato perto do primeiro cristal.
- O F5 exporta esses parâmetros e reproduz sinal, distração, jato e retorno ao checkpoint. O controlador F5 continua sendo um teste de física, sem a reprodução integral do dano e inventário do jogo web.

Valide a estrutura dos mapas com `node qa/validar-fase.cjs`. Passe o JSON de uma fase e `--rota` para executar a análise de percurso e tentativa do agente (rotas que exigem ferramentas precisam também de testes de interação específicos). Testes dirigidos: `node experiments/w1_visual/ambiente.cjs`; no pacote F5 do circuito, copie `qa/ambiente-godot.gd` para a raiz e execute `godot --headless --path . -s ambiente-godot.gd`.

[Plano de produção do Mundo 1 — oito fases e um chefe](docs/mundo-1-campanha.md). Os mapas existentes são protótipos e o encontro de chefe ainda será definido no design.

### Testar a fase que você está editando no Godot

1. Na Biblioteca, abra a Travessia da Enseada ou O Caminho do Farol em **Editar fase**. Salve uma cópia JSON antes de abrir outro exemplo.
2. Mantenha um marcador **Início** em cada fase. Na etapa **Exportar**, escolha **Godot · Projeto para testar com F5**. O ZIP inclui as fases do projeto e começa pela fase selecionada.
3. Extraia o ZIP em uma pasta vazia, importe `project.godot` e pressione **F5**. Edite as cenas em `fases/`, salve e pressione F5 novamente. O controlador fica separado em `teste/`.

Use **A/D** ou as setas para andar, **Espaço** para saltar e novamente no ar para o salto duplo. **↓ + Espaço** desce de passarelas. **E** usa passagens e aciona elevadores vinculados. **R** volta ao checkpoint, **Home** reinicia, **PgUp/PgDn** alternam fases e **H** oculta o painel.

Os percursos da Enseada e do Farol foram verificados no Godot 4.8. O teste inclui barcos, elevadores, pisão nos siris e zonas de câmera. Para verificar a gruta trancada, desative **Picareta de Teste** no nó **Teste**. O teste inclui agora a coleta de pedras, arremessos e mecanismos por canal. Dano, coleta de outros itens, inventário completo e missões ficam fora desse modo.

Para usar seu próprio controlador, escolha **Godot · Fases editáveis e objetos** e copie a pasta do mundo para `res://`. Guarde o JSON do Studio. As edições no Godot não são sincronizadas de volta ao navegador.

### Rodar localmente

Execute `python -m http.server 8080` na raiz e abra http://localhost:8080/. Sirva também as pastas de recursos: o editor carrega imagens e exemplos separadamente. A edição anterior em HTML único continua disponível [neste commit](https://github.com/luciano-cognisense/seamless-tile-maker/tree/1f044e74be910f2d2ce6d910ff9fbb6891a1e1f8).

### Ferramentas

- **Modo Seamless**: transforma uma imagem em tile contínuo (Poisson/FFT, deslocamento, crossfade, espelhamento), com medidor de continuidade, retoque e exportação.
- **Modo Terreno**: gera um tileset de terreno para plataforma 2D (rampas 45° e 2:1, camadas, variações, colisão) e exporta atlas, tiles, TileSet e cena para Godot 4.
- **Modo Cenários**: kits de tiles prontos para os 8 mundos do jogo (blocos autotile de 47 peças, plataformas one-way com poste, pilares, água/lava animadas, caixas, blocos quebráveis, escadas, cordas/correntes/cipós). Materiais: madeira, rocha, pedra talhada, metal e gelo; topos de neve/musgo/grama; franjas de gelo/cipó. Opção 2.5D: face de cima e lateral visíveis nos tiles. Exporta um kit por mundo (ou os 8 de uma vez) com TileSet do Godot 4 (colisão, terrenos, animação, dados `tipo`).
- **Modo Level**: editor de fases (até 256 × 128 tiles) com autotile automático, 3 camadas, pincel/retângulo/balde/borracha/conta-gotas, desfazer/refazer, seleção com copiar/colar/mover/espelhar, zoom e arrastar, marcadores (início, checkpoint, moeda, inimigo, segredo, final), várias fases por projeto, autosave, salvar/abrir projeto e exportação para Godot.

Abra `index.html` no navegador.


## Fundo com parallax
No modo Level, a seção "Vista" liga camadas de fundo procedurais (8 temas, um por mundo) que rolam em velocidades diferentes e se repetem sem emenda. O ZIP de exportação inclui `fundo/camada_XX.png` e `fundo/fundo.gd` (ParallaxBackground), instanciado pelo script da fase. Ainda não testado no Godot.

## Texturas importadas, estilo e verificação de emendas
No modo Cenários, a seção "Texturas e estilo" permite:
- **Importar textura** para o Bloco A, B ou Plataforma, com emenda por mistura suave, espelhamento (emenda garantida) ou "já é seamless", repetições por tile e opção de usar as cores da paleta do bloco.
- **Imagem de referência**: extrai paleta de 5 tons por bloco, cores do céu e um destaque a partir de uma arte ou screenshot.
- **Verificar emendas**: mede a continuidade do preenchimento, das variações, das bordas do autotile e das peças de plataforma, e mostra uma prévia 3×3.

## Fluxo guiado
O app agora segue quatro etapas na barra lateral: **1 Estilo** (galeria de mundos, cores, estilo a partir de imagem), **2 Tiles** (materiais, acabamento, textura própria, verificação de emendas), **3 Fase** (editor de level com parallax) e **4 Exportar** (um único .zip com tiles, fases e fundo). Atalhos: Alt+1 a Alt+4. O status de emendas e o salvamento automático aparecem ao vivo, e o Seamless e o Gerador de terreno continuam como ferramentas avulsas (o Seamless envia o tile direto para o kit).

## Rampas e objetos (novo)
- Rampas 45° e suaves (22°) no editor de fases, com colisão em polígono no TileSet.
- Objetos livres (props, coletáveis, marcos, decoração, construções) com animação, espelhar, camadas atrás/meio/frente; exportam como `AnimatedSprite2D` em grupos `obj_<grupo>` (apenas visuais).
- Pacote de artes do Mundo 1 (Costa dos Pescadores) embutido; pacotes próprios via Importar/Exportar pacote (.json).

## Caveaust — Costa dos Pescadores (experimentação)
A etapa **1 Estilo** agora inclui uma galeria de capturas reais das cenas: vila, mercado, transição para falésia e costa rochosa. Clique em uma imagem para ampliá-la. Os novos recursos e a fase editável estão em `experiments/w1_visual/village/`; os demais mundos permanecem disponíveis.
