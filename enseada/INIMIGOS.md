# Inimigos da Costa

Em **Editar fase → Level Design → Inimigos**, escolha um siri na lista ou no mapa. Na Travessia, o segundo siri faz uma pausa nas pontas; no Farol, o vigia no piso Y 12 persegue o personagem. Esses exemplos não substituem mapas salvos anteriormente. Exporte o seu JSON antes de abrir outro exemplo.

- **Inserir** ou **Mover** espera um clique na superfície de um piso fixo. Esc cancela. **Excluir**, **Desfazer** e **Refazer** usam o histórico do editor, inclusive para o marcador de inimigo. O objeto inteiro é a fonte do comportamento, não o marcador.
- **Patrulha** vai e volta, com raio, velocidade, orientação inicial e pausa ajustáveis. **Parado** bloqueia o caminho sem se deslocar.
- **Vigia** observa a região amarela, medida a partir do posto, até um tile acima ou abaixo. O aviso dura 0,30 s antes da perseguição. Ao sair da área, o siri volta ao posto. A linha clara mostra o percurso possível, limitado pela borda do piso.
- **Coral** marca a faixa de risco horizontal possível, não o dano instantâneo. O contato lateral depende da posição do siri e custa uma proteção de Nilo ou o retorno ao ponto seguro. Pisar no siri durante a descida o remove e dá um pequeno impulso.
- Clique em **Testar trecho** e escolha um piso livre de saída. O treino não grava progresso de campanha. Volte a **Saltos** para medir o resultado e rever o movimento.

## Limites e dados

A colocação aceita plataformas de tiles ou objetos fixos com colisão e largura mínima de 0,80 tile. Não há patrulha sobre barcos em movimento ou elevadores. Um siri sem apoio aparece sinalizado e fica inativo no jogo. Ao mover o piso, confira a posição do siri. O trajeto pertence a um único piso contínuo e não desvia de obstáculos ou de outros siris.

O JSON salva `patrol` no objeto `enseada_siri`. Unidades: tiles, tiles/s e segundos. Mapas sem os campos novos mantêm a patrulha de raio 0,87 e velocidade 1,30. A direção inicial usa o espelhamento do objeto.

O ZIP de edição exporta `metadata/patrulha` no nó da instância em Godot. O projeto jogável da Costa lê os valores em `jogar.gd`. Os limites absolutos `lo`, `hi`, `home` e `y` são calculados na exportação; se mover o nó diretamente no Godot, ajuste também esses valores ou reexporte pelo Studio.

Testes: `node experiments/w1_visual/patrulhas.cjs`. Para reconstruir os projetos e rodar os percursos no Godot, use `bash experiments/w1_visual/build.sh` com as dependências descritas no script.
