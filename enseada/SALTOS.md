# Simulador de saltos

Na [biblioteca do Caveaust Studio](https://luciano-cognisense.github.io/seamless-tile-maker/), abra **Editar fase → Level Design** na Travessia da Enseada ou no Caminho do Farol. O botão **Arte** volta à montagem do mapa. **Teste** joga desde o início; **Testar daqui** inicia um treino manual parado na saída selecionada. O treino não altera o progresso da aventura.

1. Clique na superfície de uma plataforma. O círculo branco marca a saída. Use **Centralizar** para reenquadrar.
2. Varie a direção, a velocidade inicial, o tempo segurando a direção e o instante do segundo impulso. As alturas são medidas em relação aos pés na saída. Alcance é a distância horizontal até o pouso ou a interrupção, não o alcance máximo teórico.
3. Escolha **Mirar pouso** e clique em outro piso. O simulador procura, entre os testes realizados, um pouso próximo ao ponto indicado, com preferência por apoio seguro. Ele ajusta os controles, não o mapa.
4. Confira a margem. É a menor distância horizontal entre a colisão do personagem e a borda do piso no contato. Abaixo de 0,20 tile o editor avisa que o espaço é apertado. Uma margem negativa indica apoio parcial. A margem não inclui o espaço necessário para frear.

## Exemplos

Na Enseada, partindo parado de X 3,60 e Y 6 e mantendo a direita, o pulo simples (verde) chega ao barco. Com o segundo impulso no quadro 28 (0,47 s, losango), o duplo (amarelo) chega ao próximo píer.

![Travessia da Enseada](../exemplos/salto-enseada.webp)

No Farol, partindo de X 17,60 e Y 19, segure a direita por 0,80 s. Os dois saltos encontram o mesmo elevador em alturas diferentes. A arte marca o instante inicial e as linhas tracejadas indicam o convés ou elevador na chegada.

![Guindaste da Falésia](../exemplos/salto-farol.webp)

## Interpretação

Cada previsão começa em uma cópia independente do teste web a 60 passos/s, com os obstáculos e mecanismos no estado inicial. O controle de velocidade máxima supõe que já há embalo. No treino manual, é preciso ganhar essa velocidade. O Mundo 3 usa apenas o salto simples de seu protótipo.

Uma faixa colorida indica que pelo menos um salto amostrado alcançou o piso. A busca varia o tempo de direção em passos de quatro quadros e testa o salto simples e, na Costa, cinco instantes do segundo impulso. Não testa inversões, pulsos curtos, outros instantes de partida nem todas as combinações possíveis. A ausência de faixa não prova que uma rota seja impossível. Valide no jogo final em Godot.
