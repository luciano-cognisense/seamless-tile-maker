# Mundo 1 — Costa dos Pescadores | campanha de produção
Data: 26/12/2026. Base: `docs/mundo-1-campanha.md`. Esta é uma implementação incremental, não substitui os protótipos.

## Diagnóstico
- Travessia experimental: 96 × 10 tiles, 6 setores, 194 objetos, 3 siris, 8 caixas e 3 cristais. Já incorpora barreira de 2 impactos, jato condicionado por placa, plataforma horizontal permanente e plataforma vertical E (um sinal temporizado). É um excelente laboratório de combinação, mas introduz demasiadas regras para 1-1.
- Farol experimental: 72 × 25, 6 setores, 108 objetos; dois elevadores, grade N de M, plataforma OU, placa e jato. A escalada é a identidade a preservar; simplificar os circuitos para o segundo nível.
- Gruta anexa: versão experimental de 112 × 10. Preservar como referência de revisitação, não misturar na introdução.
- Arte disponível: madeira salgada com pilares duplos, barcos completos, redes e mercado, mar em paralaxe, atmosfera costeira e falésias. Colisão deve continuar independente da arte. Não reutilizar as capturas antigas como se fossem imagens do novo blockout.
- Runtime web e export F5 existentes. O F5 não constitui o jogo completo; persistência e chefe continuam fora deste incremento.

## Progressão de produção
| Fase | Identidade visual | Introdução | Prática e síntese | Exploração opcional | Intensidade alvo |
|---|---|---|---|---|---|
| 1-1 Travessia da Enseada | Amanhecer, vila baixa, barcos, varal e mercado | andar, saltar, duplo, caixa e pedra | atravessar cais e barcos; dois siris isolados | 2 cristais elevados, caixas | 1–2/5 |
| 1-2 Caminho do Farol | Falésias em luz de poente, vista vertical | elevador sem condição; sinal permanente simples | subir, voltar e atravessar | minério em mirante; retorno futuro | 2/5 |
| 1-3 Oficina das Redes | Madeira gasta, oficina e pequenos canais | barreira frágil, distração | pedra + travessia; sem sinal de siri obrigatório | caixa escondida atrás de barreira | 2–3/5 |
| 1-4 Baía das Marés | Água aberta e plataformas sobre espuma | jato com aviso, plataforma horizontal | observar ciclo; salto e pausa em piso seguro | rota curta mais difícil | 3/5 |
| 1-5 Gruta das Marés | Calcário, luz de cristais e câmaras úmidas | picareta e placas | pequena exploração não linear, retorno claro | segredo e relíquia; progressão sem ferramenta opcional | 3/5 |
| 1-6 Cais da Correnteza | Píeres angulares e guindastes | tempo e alternância | ativar, executar, recuperar; checkpoints | desafio cronometrado | 3–4/5 |
| 1-7 Encosta dos Ventos | Escalada, velas e falésias expostas | E, OU, N de M | fontes alternativas, siri preservado | rota de domínio | 4/5 |
| 1-8 Portão das Marés | Muralha e costa industrial antiga | nenhuma mecânica nova | duas sínteses com zona segura entre elas | último cristal opcional | 4/5 |
| Chefe Guardião das Marés | Arena original de válvulas e pedra | leitura de padrões, contra-ataque | jatos e plataformas com telegráficos; três ciclos candidatos | sem ferramenta opcional obrigatória | 4–5/5 |

O chefe é hipótese de design; fechar sua silhueta, papel narrativo e regras de vitória antes de código. Não implementar sistemas de campanha até validar as fases individuais. Cada fase tem mapa, blockout, distribuição, balanceamento, arte, teste e publicação.

## 1-1 — Blockout 01
Arquivo `campanha/mundo-1/1-1.json` (editável no Studio). Gerador determinístico `campanha/mundo-1/gerar-1-1.cjs`; reexecute apenas se quiser reconstruir o blockout de código, pois sobrescreve o JSON. Preserva os mapas experimentais.

| Setor | X em tiles | Jornada | Saída / retorno |
|---|---|---|---|
| Vila do Amanhecer | 0–11 | chão seguro, Nilo, pedras, primeira caixa, moedas orientam aproximação | vão de 1 tile |
| Cais das Redes | 12–22 | subida de 1 tile e primeiro siri lento, com espaço antes/depois | descer ao varal |
| Varal dos Pescadores | 23–31 | duas alturas: piso aberto abaixo, plataformas com cristal e caixa acima | retornar pela borda ou queda controlada |
| Mercado da Enseada | 31–46 | barco com convés flutuante entre píeres e checkpoint no cais amplo (X40) | trecho de descanso |
| Mirante das Velas | 47–58 | segundo siri, cristal elevado 3 tiles sobre piso, caixa no nível principal | descer ao cais; desafio opcional |
| Ponta do Farol | 58–74 | segundo barco e aterrissagem ampla; caixa e bandeira final | fim X72 |

74 × 10 tiles; câmera padrão 100% (16 × 9 tiles) e três zonas 94–107%, sem mudar escala do protagonista ou física. Três zonas incluem dois enquadramentos abertos nas rotas altas e aproximação do mercado. 43 moedas, 6 caixas, 2 cristais e 2 siris. Nenhum interruptor ou ferramenta exigida para o fim. Nilo e pedras são apresentados longe de ameaças; arremessar/acionar caixa é opcional. Os barcos ondulam com o runtime existente; sua colisão fica sobre o convés. O mínimo de um checkpoint é uma escolha inicial de design, a revisar com teste humano.

### Validação
Executar da raiz: `node campanha/mundo-1/gerar-1-1.cjs`, `node qa/validar-fase.cjs campanha/mundo-1/1-1.json --rota`, `node qa/mundo-1-1.cjs`.
Resultado do runtime web: 537 ensaios de salto; cinco transições da rota de referência (duas amplas e três de atenção; nenhuma sem pouso), margens de pouso de 0,37 a 1,62 tile. O agente chegou em 942 quadros (~15,7 s de execução simulada), 6 saltos, 3 duplos, 0 mortes, 1 contato protegido, checkpoint ativado. Ele escolheu pular diretamente sobre os barcos; a travessia por convés foi validada em quatro ensaios de salto simples, margens entre 0,68 e 1,28 tile no instante inicial; ainda precisa de teste manual contínuo. A prova de regressão exercitou Nilo/pedras, quebra de caixa, retorno e cinco saltos opcionais.

A rota automática não demonstra coleta completa nem dificuldade humana. As provas locais de salto não equivalem a uma execução integral de 100%.
### Próxima rodada
Playtest humano no teclado/toque e export Godot F5, conferir contraste de cada setor em movimento, acabamento da composição, posições de objetos e trilha de moedas. Revisar a curva antes de iniciar o blockout 1-2. Não declarar a fase final sem isso.

## R1 — sequência jogável antes de polimento final (decisão 26/12/2026)
A prioridade passa a ser concluir uma única rodada por fase, com mapa jogável, composição artística, análise automatizada e publicação; depois revisar o Mundo 1 em conjunto. Não avançar para arte final ou novos sistemas antes de ter as oito fases e o chefe disponíveis. O catálogo reúne as nove posições, com link de jogo/edição/JSON apenas para as fases existentes. Conclusão oferece a próxima fase disponível; sem desbloqueio e sem persistência de inventário entre as novas fases nesta etapa.

### 1-1 rodada artística 01
Mantém o percurso e os resultados do blockout 01. 33 novas instâncias decorativas não atravessáveis: congregação de casa, cordas e amarras na vila; contraventamentos e redes no cais; bandeirolas e apoios sob o varal; fundação rochosa no mercado e Ponta do Farol; detalhes de vegetação e coral. As camadas atrás/meio preservam silhuetas dos objetivos e a separação entre colisão e arte. O pacote gráfico permanece o original do Studio. Reproduzir com `node campanha/mundo-1/gerar-1-1.cjs` seguido de `node campanha/mundo-1/arte-1-1.cjs`.

### 1-2 Caminho do Farol · rodada 01
72 × 25 tiles, seis setores, aproveitando o excelente blockout de falésias do protótipo: Vila do Poente, Guindaste da Falésia, Gruta de Cristal, Ponte dos Ciprestes, Mirante da Encosta e Lanterna do Farol. O mapa mantém a escalada e os dois montacargas, mas remove jato, placa exclusiva e circuito 2 de 3/OU. Há uma grade opcional abaixo do arco (um único interruptor permanente) e uma plataforma horizontal sempre ativa; o percurso superior não depende de pedra. Elevadores mais lentos, vigia final substituído por patrulha simples. Composição ao poente, contrastes quente/frio da gruta, mirante com farolete, decoração de cordas e ciprestes, três zonas de câmera (94–108%). O minério experimental foi retirado até desenharmos a missão de picareta e a persistência conjunta, evitando uma missão de retorno sem inventor na 1-1 de produção. Gerador: `campanha/mundo-1/gerar-1-2.cjs`.

### 1-3 Oficina das Redes · rodada 01
70 × 10 tiles, cinco setores próprios: Pátio da Oficina, Bancada das Redes, Depósito do Vigia, Cais de Reparos e Telhado dos Mestres. A primeira barreira de um impacto está no piso seguro; duas barreiras de dois impactos aparecem nas prateleiras opcionais. O siri vigia no depósito tem área de patrulha ampla, com espaço de arremesso antes da área de percepção; distrair com mira baixa, saltar ou superar são alternativas. Um barco e checkpoint conduzem ao telhado de recompensa e bandeira. Seis caixas, dois cristais; nenhuma condição de sinal obrigatória. Casa, guinchos, redes, travamentos, depósitos e banco de trabalho compõem a identidade sem confundir decoração com interação. Na inspeção da cena publicada, o poste do primeiro guindaste foi deslocado para separar sua silhueta da barreira; a banca inicial distingue visualmente o pátio da oficina da casa inicial na 1-1. Gerador: `campanha/mundo-1/gerar-1-3.cjs`.

### QA R1
- `node qa/validar-fase.cjs campanha/mundo-1/1-1.json campanha/mundo-1/1-2.json campanha/mundo-1/1-3.json --rota`: rotas completas com 942, 1121 e 905 quadros, respectivamente. Todas as três chegam à bandeira.
- `node qa/mundo-1-1.cjs`: mantém os testes de saltos simples em barco, coleta, checkpoint e saltos opcionais.
- `node qa/mundo-1-r1.cjs`: colisão idêntica antes/depois da arte da 1-1; catálogo; grade permanente, transporte vertical e plataforma horizontal na 1-2; quebra de barreiras de 1 e 2 impactos, distração sem matar o vigia e checkpoint na 1-3.
- Critérios ainda pendentes na rodada conjunta: teste humano integral, toque/teclado, inspeção artística de todos os setores, exportação F5 em Godot, revisitação, persistência e chefe. Não são fases finais.
- Próximo lote: 1-4 e 1-5, depois 1-6/1-7 e 1-8/chefe. Manter identidade e introduzir uma habilidade de cada vez.

## R2 — Baía das Marés e Gruta das Marés

### 1-4 Baía das Marés · rodada artística 01
80 × 10 tiles, cinco setores. Píer dos Jatos: primeiro ciclo de jato com piso de espera amplo; Recife da Espuma: barco flutuante e abrigo rochoso; Travessia da Balsa: plataforma horizontal automática com percurso de 6 tiles em 7 s, sem canal; Ilhas das Marés: dois jatos com durações distintas e mirante opcional; Abrigo da Costa: retorno às estruturas de madeira e bandeira. Composição aberta, poucos edifícios, água, recifes, espuma e sinais marítimos. Dois cristais, cinco caixas, três jatos, um checkpoint, dois barcos. Câmera 92–102% nas zonas de maior atenção. Sem requisitos de ferramenta para a saída.

### 1-5 Gruta das Marés · rodada artística 01
76 × 12 tiles, sendo 56 de rota principal e 20 de câmara secreta. Cinco setores: Veio de Calcário (minério em plataforma baixa), Bancada do Inventor (fabricação), Galeria das Placas (placa do protagonista, retenção de 6 s, grade, caixa e atalho alto), Rocha da Pérola (geodo e entrada opcional), Câmara Secreta (plataformas ascendentes, cristal, caixa e portal de volta). Fundo de rocha, paleta fria, objetos de calcário e cristais do kit existente; a câmara usa a iluminação de gruta existente. A missão do minério/picareta/pérola é autocontida nesta fase; o caminho até a bandeira nunca exige escavação. O runtime ajusta exclusivamente falas da missão quando os três objetos estão no mesmo mapa, sem alterar os protótipos anteriores. Não implementa persistência entre fases. Câmera 93–104%.

### QA R2
- `node qa/validar-fase.cjs campanha/mundo-1/1-4.json campanha/mundo-1/1-5.json --rota`: bandeiras alcançadas em 1064 e 821 quadros. A rota automatizada não garante domínio de todas as mecânicas.
- `node qa/mundo-1-r2.cjs`: catálogo, ciclo seguro/aviso/ativo e dano de jato, transporte horizontal, checkpoint; bloqueio de entrada sem ferramenta, coleta de minério, fabricação local, abertura e fechamento de grade por placa, mineração, entrada na câmara, cristal e retorno.
- Geradores determinísticos: `node campanha/mundo-1/gerar-1-4.cjs` e `node campanha/mundo-1/gerar-1-5.cjs`. Regerar sobrescreve os mapas JSON.
- Revisão humana, Godot e equilíbrio geral aguardam a rodada conjunta; próximo lote 1-6 e 1-7.
- Revisão visual da abertura publicada: 1-4 abriu com composição de cais, água e jato legível; na 1-5, substituídos pisos de bloco A por maciços do bloco B até a base e acrescentados arcos de gruta decorativos nas galerias. A rota continua em 821 quadros e as provas da câmara continuam aprovadas. Revisão 2 da 1-5, sem mudança de objetivos.

## R3 — Cais da Correnteza e Encosta dos Ventos

### 1-6 Cais da Correnteza · rodada artística 01
86 × 10 tiles, seis setores. Comporta do Armazém (sinal temporizado de 4 s, grade e atalho alto); Balsa de Carga (alternado para iniciar ou parar a travessia, barco baixo de recuperação); Pátio dos Guindastes (checkpoint); Válvula da Correnteza (temporizado de 5 s desativa o jato); Guincho das Redes (alternado movimenta plataforma vertical, recompensa superior); Cais de Vigia (siri e bandeira). Identidade de porto de trabalho, cordas, cargas, guindastes e estruturas de madeira; canais legíveis com a arte dos mecanismos existente. Câmeras 94–100%. A rota principal permite alternativas de salto, inclusive no caso de um mecanismo desligado; sem perder o inventário por reinício de sinal.

### 1-7 Encosta dos Ventos · rodada artística 01
78 × 21 tiles, seis setores, subida de 16 para 6 tiles, com terraços rochosos e pequenas passarelas. Terraço dos Dois Sinais (E de impacto permanente e placa do protagonista com retenção de 8 s); Varanda do Poente e Ponte dos Ventos (OU de dois interruptores alternados, um por margem, acionam a plataforma); Mirante do Nascente (checkpoint); Galeria das Três Rajadas (2 de 3, com fontes permanente, alternada e temporizada de 7 s); Cume das Velas (patrulha e bandeira). Vegetação, torres, bandeirolas e blocos rochosos articulam o percurso ascendente. Câmeras 93–103%. Os circuitos facilitam travessias e acesso a caixas, mas as rotas por salto permitem terminar sem todos os sinais ativos. O design não introduz mecânicas novas nem dependência de progresso persistente.

### QA R3
- `node qa/validar-fase.cjs campanha/mundo-1/1-6.json campanha/mundo-1/1-7.json --rota`: estrutura aprovada e bandeiras alcançadas em 1211 e 1197 quadros.
- `node qa/mundo-1-r3.cjs`: arremessos reais ativam os canais, grade temporizada expira, balsa transporta e congela, jato desativa e volta, guincho vertical é acionado; E por interruptor/placa, OU por ambas as margens, 2 de 3 e expiração, checkpoints; catálogo conecta 1-5 → 1-6 → 1-7.
- Os testes locais posicionam o protagonista em pisos válidos para exercitar cada interação. Não substituem a experiência humana de resolver o percurso completo.
- Geradores: `node campanha/mundo-1/gerar-1-6.cjs` e `node campanha/mundo-1/gerar-1-7.cjs`; sobrescrevem os JSON correspondentes.
- Próximo lote: 1-8 e chefe; depois revisitar arte, contraste, balanceamento e validação Godot do mundo inteiro.

## R4 — Portão das Marés e Guardião das Marés (sequência completa)

### 1-8 Portão das Marés · rodada artística 01
92 × 12 tiles, seis setores: Arco dos Pescadores (pedras, barreira de dois impactos e vigia), Eclusa da Muralha (sinal de 5 s desativa jato; cristal alto), Ponte do Portão (plataforma horizontal e apoio baixo), Refúgio das Sentinelas (checkpoint, caixas e descanso), Selos das Marés (E de impacto temporizado de 8 s com placa de 6 s), Muralha do Guardião (último jato, patrulha, mirante e bandeira). Composição de fortaleza costeira, arcos, torres, maciços rochosos e madeira de trabalho. Caminhos alternativos por salto mantêm a fase recuperável sem dominar todos os sinais; as rotas opcionais deverão receber balanceamento humano. Sem mecânica nova. Câmera 94–104%.

### Chefe · Guardião das Marés · protótipo funcional 01
Arena de 16 × 10 tiles, tela única, automato original de calcário e bronze, com carapaça e pinças de siri, coroa evocando o farol e núcleo central. A arte do chefe é procedural provisória no runtime canvas, não uma sprite final. O cenário editável reaproveita os objetos e tiles do Studio. O núcleo é um objeto cv_target com canal reservado guardiao-nucleo; assim o editor preserva o identificador no JSON sem schema novo. O controlador em campanha/mundo-1/guardiao.js só se ativa na presença do núcleo. A única extensão do sistema de pedras é um callback opcional que intercepta o impacto no núcleo; os demais alvos e mecanismos mantêm seu comportamento.

Três pontos de vida e padrões de jato progressivos:
1. Um jato mirando a posição registrada do protagonista.
2. Dois jatos em posições espelhadas.
3. Três colunas em posições fixas, com corredores entre elas.

Cada padrão anuncia a área de dano em laranja antes de ativar; ela não segue o jogador depois do aviso. Jatos duram 1,05 s; a abertura verde do núcleo dura 4,3 / 3,9 / 3,45 s. Uma pedra válida fecha imediatamente o núcleo, evitando atingir mais de um ponto de vida por abertura. Recomeço restaura HP e ciclo; Nilo pode absorver impacto. Chegar à bandeira antes da derrota do chefe não concede vitória; a bandeira aparece após o terceiro impacto. Após a vitória, a conclusão retorna à campanha. O chefe é jogável no runtime web; a exportação Godot do comportamento e da arte procedural não está implementada nesta rodada. O JSON pode ser editado, porém a arena exportada sem portar o controlador não representa o encontro completo.

### QA R4
- `node qa/validar-fase.cjs campanha/mundo-1/1-8.json --rota`: bandeira alcançada em 1318 quadros.
- `node qa/validar-fase.cjs campanha/mundo-1/1-chefe.json`: estrutura aprovada. O solver de plataforma não é um agente de combate; a vitória é testada por roteiro de controle separado.
- `node qa/mundo-1-final.cjs`: barreira, jato, checkpoint e circuito E de 1-8; núcleo protegido, dano e retorno; combate integral a partir do início com comandos reais (879 quadros, três padrões e zero mortes), liberação da saída após os três impactos.
- Geradores: `node campanha/mundo-1/gerar-1-8.cjs` e `node campanha/mundo-1/gerar-1-chefe.cjs`.
- Catálogo: oito fases e chefe acessíveis; transição de 1-7 para 1-8 e 1-8 para o chefe, sem bloqueio e sem persistência.
- Próxima campanha: rodada artística 02, teste manual em teclado e toque, curvas de dificuldade, arte definitiva do guardião, portabilidade Godot e persistência/seleção de mundos.
- Inspeção publicada: Portão e arena abriram com HUD e controles; o chefe mantém arte procedural provisória e silhueta própria. Ajuste de entrada: o primeiro ciclo só começa após coletar as pedras; teste de 600 quadros parado no início confirma ausência de dano e a luta integral segue aprovada em 879 quadros.

## R5 — Início da segunda rodada artística
### Guardião das Marés · arte 02
Sprite original de bronze patinado, calcário, ornamentos marinhos, flores, pinças e torre-lanterna, gerado para o projeto e armazenado em `campanha/mundo-1/arte/guardiao-bronze.webp` (1300 × 839, WebP com canal alfa). O runtime carrega a imagem com fallback procedural; a arte é composta atrás do protagonista. O centro da válvula permanece no alvo original (x=8, y=6,34); o brilho verde, anel de tempo e impacto são efeitos sobrepostos, não alterações de hitbox. Squash visual discreto por estado, desaturação na derrota, jatos com filamentos de água e brilho mantêm os retângulos de aviso e os limites reais de dano.
Na arena, arcos de pedra substituem os dois faroletes laterais repetidos; passarelas laterais ganham apoios decorativos. Nenhum tile de colisão, marcador, núcleo, regra ou tempo de batalha mudou. A arte do chefe ainda não é uma animação esquelética ou de sprites completa; o renderer web usa uma ilustração composta e efeitos por estado. Editor continua representando o núcleo como alvo e a arena como level editável; a sprite e lógica do chefe aguardam portabilidade Godot.
QA: comparação de superfícies e camada de colisão antes/depois idênticas; `node qa/mundo-1-final.cjs` mantém combate integral em 879 quadros, três padrões, zero mortes.
### Prioridades artísticas para os demais níveis
1. 1-1/1-3/1-6: acentuar a identidade de vila, oficina e porto industrial, reduzindo repetição de guindastes, tecidos e casas; garantir contraste de alvos interativos.
2. 1-2/1-7: variar silhuetas, estratificação rochosa e composição da subida; eliminar a repetição evidente dos maciços de pedra.
3. 1-4: abrir áreas de mar e dar leitura distinta a recife, balsa e jatos, com espaço visual de antecipação.
4. 1-5: aumentar a transição costa/gruta e contrastar iluminação fria versus exterior.
5. 1-8: fortalecer identidade de fortificação antiga e transição para a arena. Revisar depois as nove fases em conjunto.

## R6 — rodada artística 02 · 1-1 Travessia da Enseada
Quatro construções originais em WebP com transparência e pivô de base (casa dos pescadores, abrigo de redes, mercado e farol), coerentes com os marcos de Costa dos Pescadores no mapa mundial. Cada marco substitui uma instância decorativa existente na vila, cais, mercado e chegada; o abrigo de redes fica atrás do percurso. O varal e mirante conservam os objetos menores do kit e a geometria original. As novas artes estão no catálogo do editor para reutilização e consumidas pela mesma renderização e exportador de objetos; a exportação Godot não foi executada nesta rodada.
A gradação de cenário utiliza CostaContrast, preservando a distinção dos elementos jogáveis. Revisão 3 da fase. Reproduzir com `node campanha/mundo-1/gerar-1-1.cjs`, `node campanha/mundo-1/arte-1-1.cjs`, `node campanha/mundo-1/arte-1-1-r2.cjs`.
QA: quatro sprites validados; comparação direta com a revisão anterior confirma camadas, marcadores, sectores, câmera e superfícies idênticos. `node qa/mundo-1-arte-r2.cjs`, `node qa/mundo-1-1.cjs`, `node qa/mundo-1-r1.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-1.json --rota` aprovados. Rota automática permanece em 942 quadros. Próxima revisão: 1-2 Caminho do Farol.

## R7 — rodada artística 02 · 1-2 Caminho do Farol
Quatro sprites originais reutilizáveis em WebP com transparência: falésia de calcário estratificado, ponta rochosa, arco natural com abertura transparente e galeria interna do farol com arcos e lanternas âmbar. Sete instâncias substituídas seletivamente, mantendo parte da variedade do kit anterior; as três superfícies possuem dimensões e pivôs equivalentes aos originais. A gradação ao poente mantém o contraste dos mecanismos. A lanterna final conserva seu identificador, e as zonas de câmera, geometria, alvos, elevadores e recompensas permanecem intactos. Revisão 2 da fase.
Reprodução: `node campanha/mundo-1/gerar-1-2.cjs` seguido de `node campanha/mundo-1/arte-1-2-r2.cjs`. QA: `node qa/mundo-1-arte-farol.cjs`, `node qa/mundo-1-r1.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-2.json --rota`: rota automática preservada em 1121 quadros. Comparação integral da fase anterior após normalizar IDs confirma apenas mudanças de arte. A exportação Godot e o teste manual completo permanecem pendentes. Próxima revisão: 1-3 Oficina das Redes.

## R8 — rodada artística 02 · 1-3 Oficina das Redes
Quatro sprites originais, reaproveitáveis em WebP com alfa: oficina aberta com redes, estendal de secagem, depósito fechado de equipamentos e guincho com embarcação em reparo. Substituem quatro instâncias decorativas; a casa da saída reutiliza o marco da vila de 1-1, conectando a identidade visual. Cada setor possui um marco reconhecível; os objetos menores, embarcação navegável, mecanismos e colecionáveis continuam intactos. Os cinco marcos ficam na camada atrás, com gradação ambiental. Revisão 3 da fase.
Reprodução: `node campanha/mundo-1/gerar-1-3.cjs` seguido de `node campanha/mundo-1/arte-1-3-r2.cjs`. QA: `node qa/mundo-1-arte-oficina.cjs`, `node qa/mundo-1-r1.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-3.json --rota`: comparação integral confirma alteração apenas dos cinco IDs decorativos; rota automática preservada em 905 quadros. Teste manual completo e exportação Godot pendentes. Próxima revisão: 1-4 Baía das Marés.

## R9 — rodada artística 02 · 1-4 Baía das Marés
Dois recifes originais com corais ocres e violetas, uma base de calcário estratificado sob o píer e uma balsa de madeira com três flutuadores. Os recifes são decorativos, graduados em tons subaquáticos com transição inferior suave; o mercado, oficina de reparos e casa reutilizam o vocabulário da vila. Treze marcos decorativos substituídos sem alterar coordenadas, câmera ou física. O objeto da balsa mantém o identificador cv_moving, largura de pouso 1,6 tile e pivô superior; a imagem específica é selecionada pelo slug da fase no editor/runtime. A arte do jato recebe filamentos, espuma e partículas confinados à área de dano real, apenas em 1-4, preservando os avisos, tempos e estados.
Reprodução: `node campanha/mundo-1/gerar-1-4.cjs` e `node campanha/mundo-1/arte-1-4-r2.cjs`. QA: `node qa/mundo-1-arte-baia.cjs`, `node qa/mundo-1-r2.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-4.json --rota`: rota preservada em 1064 quadros, superfície e ciclo dos jatos idênticos, recorte visual validado. Teste manual completo e exportação Godot pendentes. Próxima revisão: 1-5 Gruta das Marés.

## R10 — rodada artística 02 · 1-5 Gruta das Marés
Cinco artes originais em WebP: arco de calcário irregular, cortina de estalactites, agrupamento de minerais opacos, estalagmites e panorama pintado da câmara secreta. Doze substituições decorativas e quatro novos elementos, todos atrás dos objetos interativos; reaproveitamento de uma falésia de 1-2 e guincho de 1-3. O panorama ocupa precisamente as colunas 56–76, sem invadir o percurso principal; as formações escuras e o véu moderado da câmara contrastam com o litoral e preservam a legibilidade dos cristais. Nenhuma nova mecânica, alteração de colisão, marcador, câmera ou portal. Revisão 3.
Reprodução: `node campanha/mundo-1/gerar-1-5.cjs` e `node campanha/mundo-1/arte-1-5-r2.cjs`. QA: `node qa/mundo-1-arte-gruta.cjs`, `node qa/mundo-1-r2.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-5.json --rota`. Percurso principal continua em 821 quadros; minério, missão, picareta, placa, passagem, recompensa e retorno exercitados no teste de integração. A revisão manual integral e exportação Godot permanecem pendentes. Próxima revisão: 1-6 Cais da Correnteza.

## R11 — rodada artística 02 · 1-6 Cais da Correnteza
Quatro novas estruturas originais: armazém com telha de ardósia, guindaste de carga, guincho de bronze e torre de vigia. Seis substituições decorativas nos setores portuários, dez recifes reutilizados da Baía para continuidade costeira. Contraste atmosférico mantém alvos, caixas, moedas e mecanismos em primeiro plano. A geometria, os canais, os receptores, os pontos de partida e chegada, as recompensas e a câmera não mudam.
Reprodução: `node campanha/mundo-1/gerar-1-6.cjs` e `node campanha/mundo-1/arte-1-6-r2.cjs`. QA: `node qa/mundo-1-arte-cais.cjs`, `node qa/mundo-1-r3.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-6.json --rota`. Teste manual completo e exportação Godot pendentes. Próxima revisão: 1-7 Encosta dos Ventos.

## R12 — rodada artística 02 · 1-7 Encosta dos Ventos
Dez marcos decorativos substituídos por quatro sprites originais: casa de calcário, ciprestes vergados pelo vento, mirante de bandeiras e moinho de velas (meramente decorativo). Panorama exclusivo de falésias e mar em altitude, com repetição horizontal espelhada e paralaxe suave; contraste reduzido no cenário para os sinais permanecerem legíveis. Não altera circuitos E, OU ou N de M, câmera, terreno, colisão ou recompensas.
Reprodução: `node campanha/mundo-1/gerar-1-7.cjs` e `node campanha/mundo-1/arte-1-7-r2.cjs`. QA: `node qa/mundo-1-arte-encosta.cjs`, `node qa/mundo-1-r3.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-7.json --rota`. Teste manual integral e paridade visual Godot pendentes. Próxima revisão: 1-8 Portão das Marés.

## R13 — rodada artística 02 · 1-8 Portão das Marés
Quatro sprites originais de arquitetura costeira (portão monumental de conchas de bronze, torre de sentinela, muralha de calcário, maquinaria da eclusa) e panorama pintado exclusivo de fortificação sobre o mar ao poente, com repetição horizontal espelhada. Nove substituições e três novos marcos decorativos em segundo plano. As áreas de dano, o circuito E, o piso, os ângulos de câmera, os checkpoints e as recompensas permanecem intactos. A maquinaria e o portão novos são decorativos; os alvos e receptores existentes continuam funcionais.
Reprodução: `node campanha/mundo-1/gerar-1-8.cjs` e `node campanha/mundo-1/arte-1-8-r2.cjs`. QA: `node qa/mundo-1-arte-portao.cjs`, `node qa/mundo-1-final.cjs`, `node qa/world-map.cjs` e `node qa/validar-fase.cjs campanha/mundo-1/1-8.json --rota`. Rodada 02: todas as oito fases e o chefe revisados, sem alterar a geometria de jogo. Próxima rodada sugerida: playtest integral, mobile, balanceamento, variedade de materiais/tiles e paridade Godot. Integração de persistência e portabilidade do chefe seguem futuras.
