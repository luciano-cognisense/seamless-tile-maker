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
