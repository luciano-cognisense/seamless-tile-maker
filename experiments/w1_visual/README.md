# Caveaust — Mundo 1 / prova de conceito 3D

**Status: experimental, não substituir o pacote oficial.** A meta é aproximar os sprites da estética de diorama 2.5D das duas pranchas do Píer da Vila fornecidas em 09/12/2026. Nenhuma arte conceitual foi copiada para o repositório.

## Diagnóstico e hipótese
As pranchas mostram madeira dourada em peças espessas, ferragens, cordas, pedras angulares, luz solar quente, mar turquesa e arquitetura funcional. O pipeline atual usa máscaras 2D, mapas de relevo e iluminação procedural. O comparativo de assets original/experimental mostra a diferença entre relevo local e geometria 3D explícita. O POC testa a segunda abordagem em um conjunto pequeno, não reestrutura o editor nem os oito mundos.

## Entregas

- `render_assets.py`: sete modelos originais gerados por código em Blender, câmera ortográfica compartilhada, luz quente + preenchimento azul, materiais e geometria modular.
- `package_assets.py`: oito sprites (caixa também em uma versão menor) em atlas STM v1, respeitando as dimensões e os pivôs do catálogo; preserva configuração, camadas, marcadores e geometria da fase de demonstração.
- `output/pacote_w1_poc.json`: pacote importável; `output/fase_w1_poc.json`: cópia do demo com dez colocações de objetos redirecionadas para os sprites experimentais.
- `output/comparativo_assets.jpg`: render atual extraído dos WebP oficiais, versus render 3D no mesmo espaço de frame.
- `output/montagem_pier.jpg`: montagem ilustrativa modular com fundos existentes. **Não é captura do editor.**
- `capture.py`: harness de captura real do renderer do editor, usando cópia temporária com uma função de teste exposta; não altera index.html.
- `validate_godot.gd`: verifica as texturas e instancia objetos Sprite2D em Godot, sem precisar da exportação completa.

## Teste local no editor

1. Abra o index.html atual e vá à etapa Fase.
2. Importe o pacote `output/pacote_w1_poc.json` pelo botão Importar pacote.
3. Abra `output/fase_w1_poc.json` no projeto. O editor prefixa IDs importados com `u_CaveaustW1_`; a cópia da fase usa esse prefixo. O pacote oficial continua disponível.
4. Compare com `fase_demo_mundo1.json`, mantenha a câmera e a configuração iguais. O módulo de deck está na categoria Construções para experimentação visual; não é um autotile nem tem colisão própria.

## Reproduzir
Na raiz do repositório, com Blender 4.3+ e Python com Pillow:

```sh
blender -b -t 8 --python experiments/w1_visual/render_assets.py -- --out /tmp/w1-renders --samples 48
python experiments/w1_visual/package_assets.py --renders /tmp/w1-renders
python experiments/w1_visual/assemble_preview.py
godot --headless --script experiments/w1_visual/validate_godot.gd -- experiments/w1_visual/output/pacote_w1_poc.json
```

Com Chromium instalado e Playwright:
```sh
python experiments/w1_visual/capture.py --out /tmp/w1-baseline --browser /caminho/chromium
python experiments/w1_visual/capture.py --out /tmp/w1-poc --browser /caminho/chromium --pack experiments/w1_visual/output/pacote_w1_poc.json --project experiments/w1_visual/output/fase_w1_poc.json
```

## Validação e limites

- Blender 4.3.2, Cycles CPU, 512×512, 48 amostras; todos os sete renders concluídos. Denoiser desativado porque esta compilação não oferece OpenImageDenoise.
- Verificações de transparência, dimensões, pivôs, formato WebP e preservação de camadas/marcadores/configuração: passaram.
- Godot 4.7.2 headless: teste de carregamento de oito texturas e instanciação de Sprite2D passou. Não equivale a testar a exportação da fase inteira.
- Captura de navegador bloqueada: o executável Chromium era um link sem binário e a instalação Playwright foi impedida pela rede. O harness fica preparado, mas não declaramos o teste visual completo do editor.
- Lanterna e guindaste são estáticos neste POC, ao contrário dos sprites animados oficiais. O deck visual não possui continuidade garantida, não altera colisão e não é colocado automaticamente na cópia da fase.
- O fundo, água, iluminação local, personagens e terreno ainda são os oficiais/não foram melhorados. O salto de fidelidade precisa ser avaliado em uma cena integrada antes de expandir para os demais mundos.

Próximo marco: validar visualmente o POC dentro do editor e transformar o deck em módulos encaixáveis com bordas/apoios, definir iluminação e água em camadas e completar a vertical slice do Mundo 1.

## Etapa 2

O [píer 3D contínuo](modular/README.md) substitui a antiga prova de conceito isolada por tiles encaixáveis, integrados ao editor e testados no Godot.
