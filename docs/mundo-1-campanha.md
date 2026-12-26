# Mundo 1 — Costa dos Pescadores
## Base de produção: oito fases e um chefe

Proposta de sequência de design. As fases 1-1 e 1-2 existentes são protótipos jogáveis, não mapas definitivos. Os nomes e o escopo a seguir são hipóteses para orientar o level design e podem ser revistos. O chefe será desenhado depois de fixar seu papel narrativo e a arena; não está implementado nesta preparação.

### Princípios de produção

- Protagonista com proporção visual de referência de 16%, pulo duplo e câmera ajustável por fase e zona. Não deformar o personagem para resolver enquadramento.
- Arte original, elementos interativos com contraste em relação ao fundo, silhueta legível e aviso visual antes de qualquer dano temporizado.
- Cada fase ensina uma ideia nova em segurança, pratica a ideia e combina com habilidades anteriores. Alternar esforço, pausa e recompensa. Recompensas secundárias podem pedir exploração; a progressão principal não deve depender de adivinhar uma interação.
- Pedras, moedas, caixas, cristais, picareta e relíquia conservam suas funções. A coleta de pedras pode ser renovada perto do início de uma fase que as exige. Confirmar o fluxo de inventário entre fases antes de tornar uma ferramenta obrigatória.
- Nas placas de siri, não exigir a eliminação do inimigo que emite o sinal. Se houver um risco de tornar a solução impossível, fornecer fonte alternativa ou reinício explícito. A patrulha é limitada ao piso de origem: colocar sua área de movimento livre de grades, barreiras e jatos.
- Projetar todo salto crítico com margem de aterrissagem; testar pulo simples, duplo, queda voluntária, retorno do checkpoint, câmera e resolução pequena.
- Estabelecer uma rota de referência do início ao fim e rotas de exploração; não confundir a vitória da IA com uma auditoria completa da experiência humana.

### Sequência provisória

| Fase | Identidade | Mecânica em destaque | Combinação / objetivo |
|---|---|---|---|
| 1-1 Travessia da Enseada | Vila e píeres baixos | Movimento, pulo duplo, pedras e caixas | Ensino, barcos, recompensa acima da rota |
| 1-2 Caminho do Farol | Falésias e mirantes | Plataformas móveis e sinais simples | Deslocamento vertical, leitura de trajetórias e minério opcional |
| 1-3 Oficina das Redes | Oficina e cais de reparos | Barreiras frágeis e distração | Usar ferramentas sem eliminar o siri necessário |
| 1-4 Baía das Marés | Passagens sobre água | Jatos com aviso e plataformas horizontais | Sincronizar janelas seguras, alternar desafio e repouso |
| 1-5 Gruta das Marés | Gruta e galerias | Picareta, passagens, placas de pressão | Exploração não linear curta, retorno e segredos; garantir rota alternativa |
| 1-6 Cais da Correnteza | Estruturas expostas e passarelas | Interruptores temporizados e alternados | Combinar mobilidade e tempo com checkpoints intermediários |
| 1-7 Encosta dos Ventos | Escalada e barcos | Condições E, OU e N de M | Combinar fontes de sinais com inimigos e plataformas |
| 1-8 Portão das Marés | Muralha costeira e píeres finais | Síntese | Duas sequências compostas, última área segura antes do chefe |
| Chefe Guardião das Marés (nome de trabalho) | Arena costeira original | Padrões com aviso, janela vulnerável, controle do ambiente | Aprendizado do mundo aplicado a um único encontro; vitória e saída claramente indicadas |

### Chefe — especificação a decidir na fase de design

Proposta: guardião da infraestrutura das marés, não uma cópia de personagem existente. A arena poderá usar jatos, plataformas e válvulas como elementos de controle, com um ciclo de ataque anunciado, oportunidade de contra-ataque e recuperação. Não exigir a picareta se sua obtenção permanecer opcional. Definir silhueta e identidade artística, quantidade de fases de ataque, vida, colisões, dano, mecanismo de vitória, checkpoint da arena, teste de reinício e acessibilidade antes de implementá-lo. A infraestrutura de sinais e jatos já é reutilizável; a IA e o sistema de vida do chefe ainda precisam ser criados para o design escolhido.

### Checklist de entrega por fase

1. Conceito: mapa de setores, curva de dificuldade, pontos de interesse e regras de desbloqueio.
2. Blockout: início, fim e checkpoint, piso contínuo ou saltos demonstráveis, tamanho da câmera e limites.
3. Interações: canais resolvidos no mesmo trecho, trajetórias livres, avisos de perigo, fonte alternativa quando necessário, itens persistentes.
4. Arte final: contraste de objetos, paralaxe, composição, transições e legibilidade com câmera aproximada/afastada.
5. QA: `node qa/validar-fase.cjs arquivo.json --rota`, teste manual com teclado e toque, circuito alternativo, retorno e coleta; exportação F5 em Godot. Para rotas obrigatórias acionadas por ferramentas, o agente atual não simula F/E: verificar manualmente ou com um teste específico de comandos.
6. Publicação: versionar JSON, teste de regressão, disponibilizar no Studio; revisar antes da próxima fase.

### Infraestrutura disponível

Movimentação, câmera por zonas, checkpoint, caixas/recompensas, inimigos (siri, peixe, papagaio-do-mar), pedra com mira, distração de patrulha, barreira frágil, interruptores, placas de pressão, grades, plataformas móveis, jatos de maré, lógica E/OU/N de M, gruta e picareta. O editor salva parâmetros em JSON e exporta cenas e controlador F5. O controlador F5 é um ambiente de validação, não o jogo final: inventário, dano completo, integração de campanha e persistência do progresso ainda exigem implementação definitiva quando o jogo migrar para produção no Godot.

Os oito mapas e o chefe não são criados neste marco. Começar o próximo ciclo pelo mapa de setores e blockout da fase 1-1.
