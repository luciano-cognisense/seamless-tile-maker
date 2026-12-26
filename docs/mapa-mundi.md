# Caveaust — mapa-múndi (R3)

Seleção de campanha em dois níveis: mapa de oito regiões e mapa regional da Costa dos Pescadores. A direção visual usa dioramas isométricos originais, com geografia legível, caminhos, silhuetas de biomas, mar e construções. As artes são imagens WebP; os marcadores são controles HTML sobrepostos em coordenadas percentuais, separados dos pixels da ilustração.

O Mundo 1 contém nove pontos, vinculados ao catálogo oficial de fases e suas revisões. Os outros sete mundos são prévias de ambientação, sem fases lançáveis. A seleção é livre para fins de playtest; desbloqueios, registro de progresso e movimentação do protagonista no mapa ficam para a integração definitiva. A biblioteca do Studio continua disponível para edição e exportação. O botão Mapa no playtest retorna ao Mundo 1.

O hash `#mundo-1` permite acesso direto ao mapa regional. Em telas estreitas, o mapa permite rolagem horizontal; os controles inferiores também abrem diretamente os pontos disponíveis, sem depender de interações exclusivamente gráficas. Os marcadores do Mundo 1 e de suas nove fases são links clicáveis que navegam imediatamente; as regiões planejadas mostram uma prévia sem lançar jogo. A barra superior do Studio oferece acesso ao mapa-múndi.

Validação: `node qa/world-map.cjs` e `node qa/mundo-1-final.cjs`.


## Modo videogame

A seleção ocupa toda a janela, com HUD compacto, lista de destinos sob demanda e botão para fullscreen nativo. As fases são abertas no quadro de jogo da mesma página, preservando a tela cheia ao ir e voltar. O quadro usa a versão web real do playtest, sem alterar as fases ou a física. A comunicação de retorno verifica origem e janela de origem; links diretos continuam funcionando. Em navegadores sem suporte de fullscreen, mantém-se o modo de janela imersivo.
