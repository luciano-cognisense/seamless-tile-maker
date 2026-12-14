# Câmera e zonas

Na biblioteca do [Caveaust Studio](https://luciano-cognisense.github.io/seamless-tile-maker/), escolha **Editar fase → Câmera**. O zoom de navegação do editor não altera o jogo.

- **Câmera padrão** é o enquadramento fora das zonas. A escala do personagem em repouso é medida sem a margem transparente da arte. A 100%, o quadro mostra 16 × 9 tiles.
- **Nova zona**: arraste um retângulo no mapa. Ajuste os limites em tiles desde a esquerda e o topo. Os pés do protagonista ativam a zona. Se duas áreas se sobrepõem, a última da lista prevalece.
- **Seguir protagonista**: configure zoom, posição dos pés e movimento vertical. No modo horizonte, a referência é a altura de partida. No modo pousos, a câmera acompanha mudanças de plataforma.
- **Câmera fixa**: posicione o centro X/Y em tiles. Os limites da fase e a visibilidade do personagem têm prioridade quando o enquadramento não comporta a área toda.
- **Prévia**: selecione um trecho ou clique no mapa para simular a posição dos pés. A moldura branca mostra o quadro final. Selecionar outra câmera na lista isola seus ajustes. Para conferir a transição em movimento, escolha **Aplicar à fase → Testar fase**. Use +/− para testar outro zoom e 0 para voltar ao automático.
- **Aplicar à fase** confirma as mudanças. **Cancelar** descarta todas as edições do painel. No editor, marque **Zonas de câmera** para ver os limites de ativação durante a construção. Salve o JSON para transportar o projeto.

## Exemplos

**1-1 · Mercado da Maré** — a câmera acompanha o jogador e se aproxima até 112%. Ao sair, volta ao zoom padrão.

![Câmera de acompanhamento](../exemplos/camera-mercado.webp)

**1-2 · Lanterna do Farol** — o topo da torre usa um quadro fixo a 108%.

![Câmera fixa](../exemplos/camera-farol.webp)

## Godot

Cada fase salva a lista em `zonasCamera` e a cena exportada recebe o metadado `camera_zonas`. O JSON usa `x, y, w, h` para a área de ativação, `cx, cy` para o centro fixo, `fixa` para o modo e `camera` para o perfil. O retângulo inclui as bordas esquerda e superior, não a direita e a inferior. Projetos sem zonas usam a câmera da fase. A leitura e a transição estão implementadas em `jogar.gd` nos projetos jogáveis da Costa. Uma cena de nível exportada isoladamente não contém controlador de jogador ou câmera.
