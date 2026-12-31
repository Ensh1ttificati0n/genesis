# Contexto ativo — GENESIS

Estado em 2026-12-31. Leia também o bloco inicial de index.html, GPT.md e PLAN.md antes de continuar.

## Alpha 0.1.5 — Atualizações públicas

Base `v0.1.4` em `3b2d413`. A versão 0.1.5 usa o provedor GitHub público do electron-updater. O launcher consulta ao abrir e mantém os botões para baixar e instalar. Falhas de rede permitem jogar offline e repetir a consulta. Sem alterações no jogo ou nas dependências.

Para migrar sem credenciais da 0.1.4, instalar manualmente a versão pública uma vez. A configuração privada faz parte dos launchers antigos. O [fluxo de publicação](../.github/workflows/release.yml) separa a migração da versão original, com acesso temporário para a 0.1.4, da atualização pública completa iniciada por um pacote de teste 0.0.0 em outro runner Windows. Nenhum pacote 0.0.0 vai para a release.

Antes do envio, passaram `npm test` com Node 24.14.1, a compilação Windows x64 e `npm run verify:dist`. O executável sem GH_TOKEN ou GITHUB_TOKEN consultou o canal público. Com resolução de nomes bloqueada, exibiu o aviso de conexão e permitiu jogar e retornar ao launcher. O teste do pacote verifica que o canal é público e não contém token.

## Alpha 0.1.4 — Do Sistema Solar à primeira aldeia

A main integra a linha aprovada de `develop/gen-sim-001` (`00d3690`) à Alpha 0.1.3 (`67c187e`). A versão inclui clima, movimentação orbital, aldeias, WebGL2, câmera contínua, superfície detalhada e otimização da simulação. O limite de 500 pessoas continua valendo para o mundo inteiro. Sem salvamento de partidas.

O fluxo [release.yml](../.github/workflows/release.yml) testa o instalador Windows x64 e a atualização a partir de v0.1.3. Consulte a [release](https://github.com/Ensh1ttificati0n/genesis/releases/tag/v0.1.4) e o [histórico de execuções](https://github.com/Ensh1ttificati0n/genesis/actions/workflows/release.yml). Nessa versão, o launcher usava o feed com credencial de leitura. A [atualização de 0.1.3 para 0.1.4](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52898827034/job/163769402046) passou no Windows.

Antes do envio, passaram localmente `npm test` com Node 24.14.1, `npm run verify:dist` e o teste offline de `GENESIS.exe` no Windows x64. O HTML conserva o código de `00d3690` com mudanças apenas na memória, no título e no banner.

As seções de desenvolvimento abaixo registram as validações e limitações na época de cada branch, antes da integração da 0.1.4.

## GEN-SIM-001 — desempenho da simulação

[Branch de desenvolvimento](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-sim-001) sobre `develop/gen-gfx-002` em `56003f750a660a6f69d559e83b7b1e090f254c9e`. A Alpha continua em 0.1.3. O proprietário testou e aprovou a GEN-SIM-001.

### Implementação e limites

- Antes, cada aldeia percorria toda a capacidade do mundo para distribuir moradia a cada dez ticks e procurar famílias a cada cem. Agora cada uma mantém uma lista ordenada das vagas dos próprios moradores. Nascimentos e mortes atualizam a lista. A busca de vaga começa no primeiro índice que pode estar livre. A iteração global termina na última vaga ocupada. A ordem continua sendo a das vagas, inclusive depois de reutilizadas.
- A busca em largura mantém os quatro vizinhos na mesma ordem e os mesmos limites de 18 passos para rotas e 12 para obras. Cada distrito usa uma tabela local de 37 × 37 entradas, predecessores em Uint16Array e profundidades em Uint8Array. A longitude continua circular. A tabela tem custo fixo mesmo em ilhas pequenas.
- No desenho, pessoas e obras fora do intervalo vertical da câmera são descartadas antes da projeção. A camada de marcadores do minimapa pertence ao mundo atual e recebe apenas novas aldeias. Isso depende da regra atual de que os centros não mudam nem são removidos. O reinício cria um novo mundo.
- Mantidos 500 moradores jogáveis, 100 ticks/ano, teto de 1 ano/s com população, orçamento de oito ticks por quadro e acúmulo de atraso sem descarte. Sem Worker, novas dependências ou alteração das decisões. Os testes passam capacidades maiores diretamente ao modelo.

### Custo da simulação isolada

Windows x64, Ryzen 5 4600G, Node 24.14.1. Execute `node --expose-gc tests/sim-bench.cjs 56003f7` e depois sem a revisão. Grade sintética terrestre de 1024 × 512, semente 17, aldeias com dez fundadores e capacidade preenchida. Aquecimento de 500 ticks e medição individual de mais 500. Valores antes → depois da rodada com verificação de estado.

| Pessoas | Média em ms/tick | P95 em ms/tick | Média a cada 10º tick em ms | Memória incremental em MiB |
|---:|---:|---:|---:|---:|
| 500 | 0,169 → 0,101 | 0,446 → 0,148 | 0,477 → 0,107 | 8,03 → 5,56 |
| 5.000 | 5,669 → 1,211 | 36,781 → 1,709 | 37,592 → 1,280 | 32,86 → 7,90 |
| 20.000 | 69,568 → 5,262 | 595,321 → 6,041 | 611,569 → 5,534 | 127,35 → 26,62 |

A memória é uma estimativa da variação de heap usado e ArrayBuffers após coleta de lixo, com o mapa já criado. Exclui a janela, desenho e GPU. As três comparações do estado normalizado após 1.000 ticks coincidiram, incluindo recursos, pessoas, aldeias e árvores de navegação. A capacidade preenchida limita nascimentos. O teste `tests/sim.cjs` incluído em `npm test` cobre famílias e reciclagem de vagas em cinco aldeias nas sementes 17, 41 e 73, com referências de `56003f7` aos 800 e 2.600 ticks e dois modos de avanço. Também verifica o limite de 500 e a recuperação das dez vagas finais. Em verificação auxiliar, oito grades de 1 × 1 até 128 × 64 coincidiram com a base.

### Superfície com tempo ativo

`node tests/sim-frames.cjs`, Chromium 159.0.8154.113 sem interface, 1280 × 800, Terra do jogo, 500 ticks prévios e aproximadamente três segundos a 1 ano/s por amostra. O teste injeta as aldeias, mede intervalos entre callbacks de requestAnimationFrame, verifica a contagem de ticks e contabiliza o atraso restante. Para a base foram usados `56003f7 500 5000` e `56003f7 20000` como argumentos, em processos separados. Valores de uma passagem da base e uma da implementação final.

| População inicial | P95 em ms antes → depois | Ticks antes → depois | Atraso final antes → depois |
|---:|---:|---:|---:|
| 500 | 8,4 → 9,2 | 300 → 300 | 0 → 0 ms |
| 5.000 | 22,9 → 8,9 | 300 → 300 | 0 → 0 ms |
| 20.000 | 256,0 → 11,5 | 124 → 300 | 1.703 → 0 ms |

Uma repetição local na ordem 20.000, 5.000 e 500 registrou P95 de 11,7, 8,8 e 7,9 ms respectivamente, com 300 ticks e atraso final zero em cada caso. Os intervalos variam com a carga e a câmera. Com 500 pessoas o ganho no modelo não se traduziu em ganho demonstrado de fluidez. Estas amostras curtas não estabelecem um limite seguro para partidas longas ou máquinas diferentes. O teste não mede apresentação física nem tempo isolado da GPU.

### Validação da revisão

Passaram `npm test` na base e na revisão, as oito suítes visuais (aldeia, superfície, câmera, geografia, órbitas, espaçamento, Terra e sistema), `npm run verify:dist` e `tests/windows.cjs offline` no executável Windows x64. As 12 capturas do teste de detalhes de superfície coincidiram com a GEN-GFX-002. O HTML no pacote é idêntico ao da revisão local. Pacote gerado com publicação desativada e sem assinatura. Instalação e atualização online não testadas.

### Revalidação após aprovação da GEN-SIM-001 em 2026-12-31

- Passaram `npm test` com Node 24.14.1, as oito suítes visuais, `npm run verify:dist` e o teste offline do executável Windows x64. As 12 capturas da superfície coincidiram com a revisão aprovada. Entre os pacotes da revisão e da consolidação, apenas o título e a memória do HTML mudaram.
- Para 500, 5.000 e 20.000 pessoas, o benchmark isolado registrou médias de 0,099, 1,313 e 5,002 ms por tick, respectivamente. Os estados normalizados após 1.000 ticks coincidiram com os registros de `56003f7` e da revisão aprovada nas três cargas. O benchmark inicial `tests/civ-bench.cjs` também foi executado para 10, 100 e 500 pessoas.
- Na superfície em Chromium, os intervalos P95 foram 8,1, 8,8 e 11,5 ms para 500, 5.000 e 20.000 moradores, respectivamente. Cada amostra completou 300 ticks em cerca de três segundos, com atraso final zero. O limite jogável continua em 500.

## GEN-GFX-002 — detalhes da superfície

A [branch de desenvolvimento](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-gfx-002) parte de `a731e6b60ae6b74d3e81e7e6d1ea4de07c49e1ac` em `develop/gen-cam-001`. O proprietário testou e aprovou a GEN-GFX-002. A versão permanece Alpha 0.1.3, sem integração à main ou nova release.

### Implementação

- A superfície usa quatro texturas progressivas com 2, 4, 8 e 16 amostras por eixo de cada célula. As cores e o relevo seguem a altura, a declividade e o ambiente. Os blocos de 128 × 128 pixels são gerados sob demanda. O cache retém até 192 blocos com uma camada de solo e outra opcional de plâncton. A preparação antecipada distribui parte do trabalho por vários quadros.
- O oceano varia com a profundidade. Faixas de areia, espuma e reflexos acompanham a costa. A animação dos reflexos usa o tempo visual ativo e para na pausa. O gelo marinho segue o estado térmico de cada célula. A vegetação e os elementos de relevo usam variações estáveis em pixel art. Caminhos conectam células vizinhas com quatro ou mais passagens.
- A função pura `resourceKind` preserva a regra de distribuição da GEN-CIV-001. Antes da primeira aldeia, ela permite mostrar os recursos sem instanciar uma sociedade. Depois, os desenhos usam a quantidade disponível no mundo. O grupo de árvores de uma célula representa um único depósito. Grama, flores, pequenas pedras e cristas de rocha são decorativas.
- Limitações. A grade continua em 1024 × 512. O desenho mais fino da praia pode divergir da célula de água ou solo junto à borda. A inspeção, a criação de habitantes e a navegação usam a grade. Os reflexos são visuais e a costa não se desloca. Alguns padrões se repetem. Saltos para regiões fora do cache podem custar mais que o arrasto local.

### Verificação

- Node 24.14.1. `npm test` passou antes e depois. O teste `tests/surface-detail-visual.cjs` mantém a célula 299414 nas quatro escalas, compara sete paisagens, acompanha a árvore 297316 durante esgotamento e rebrota e verifica pausa, gelo, degelo, plâncton, longitude circular e reinício.
- Em uma comparação auxiliar com a base, os recursos iniciais e os estados das aldeias após 1.500 ticks coincidiram nas sementes 17, 41 e 73 em uma grade sintética 1024 × 512.
- As oito suítes visuais de superfície, geografia, câmera, aldeia, espaçamento, órbitas, Terra e sistema passaram. O instalador Windows x64 foi gerado com publicação desativada e passou em `verify:dist`. Um teste offline da primeira compilação falhou na visibilidade do minimapa após o impacto. A repetição instrumentada manteve o minimapa visível até o comando de saída. A causa da primeira falha não foi confirmada. O teste original passou duas vezes na compilação final. Nenhuma alteração em testes anteriores.
- No executável com tempo ativo, 1264 × 761 e DPR 1, um percurso de roda até o terreno e de volta avançou do ano 1 ao 7. Nos intervalos de requestAnimationFrame durante voo e superfície, a base GEN-CAM-001 registrou 479 amostras, mediana 5,6 ms, P95 5,7 ms e máximo 11,3 ms. A GEN-GFX-002 registrou 373 amostras, mediana 5,6 ms, P95 16,6 ms e máximo 22,2 ms. Uma passagem por versão nesta máquina. Essas medições incluem os custos da apresentação e não isolam a GPU.

### Revalidação após aprovação em 2026-12-31

- Passaram `npm test`, as oito suítes visuais e `npm run verify:dist`. O benchmark de geografia completou as duas resoluções. As 12 capturas de superfície coincidiram byte a byte com as da revisão aprovada. O HTML dos pacotes difere apenas na memória e no título. A comparação das aldeias com `a731e6b` voltou a coincidir após 1.500 ticks nas três sementes.
- Na primeira execução offline do pacote x64 durante os testes visuais, `tests/windows.cjs` leu “Terra · Circular · 599 u” ao esperar uma elipse na linha 82. O mesmo teste passou duas vezes seguidas em isolamento no mesmo executável, inclusive nas verificações de órbita e minimapa. A causa da falha intermitente segue em aberto. O instalador foi gerado localmente sem assinatura e sem publicação. Instalação e atualização online não foram testadas nesta etapa.

## GEN-CAM-001 — concluída e aprovada

Base `develop/gen-gfx-001` e `origin/develop/gen-gfx-001` em `6b8766d59d2aa53ef1e290bc86688d2a531443c6`. O proprietário testou e aprovou a câmera na [branch de desenvolvimento](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-cam-001). A versão permanece Alpha 0.1.3, sem integração à main ou nova release.

### Percurso e limites

- O mesmo canvas visível ocupa a janela da visão geral ao terreno. A roda sobre a Terra permite iniciar a aproximação. Também é possível selecioná-la, girar o globo e usar a roda ou os botões de zoom. Ver superfície e Voltar à órbita percorrem o mesmo trajeto. Esc fecha primeiro a ferramenta, a seleção ou o diálogo em uso. Afastar pela roda permite retornar até o sistema inteiro.
- A ampliação usa uma escala global. A câmera acompanha a rotação da Terra durante a descida. A projeção do globo perde curvatura gradualmente e a imagem da grade 1024 × 512 entra no trecho final. Quando a superfície preenche a janela, a interface exibe o minimapa, o inspetor e as ferramentas da aldeia. A escala local de 4× a 64× toma a maior dimensão da janela como referência. O minimapa preserva a visão global e cruza o antimeridiano.
- Os polos limitam o centro do enquadramento para manter a janela coberta. A região sob o cursor pode se deslocar nesse limite ou ao sair do disco na subida. Só a Terra possui terreno navegável. As células continuam sendo tiles, sem detalhe geográfico adicional além da grade. A reserva Canvas usa uma projeção de 184 × 184 em foco com iluminação simplificada. Os outros corpos preservam seus sprites na reserva.
- A preparação das camadas de terreno usa lotes de 32 linhas na primeira aproximação. Se o voo alcançar a composição antes do fim, as linhas restantes são concluídas no quadro de entrada. O relógio, os impactos, o clima, a vida, as órbitas e a aldeia conservam suas regras.

### Testes da câmera

- Node 24.14.1. `npm test` passou na base e após a implementação. O teste de runtime compara os pixels da Terra no mesmo instante de rotação, antes e após reiniciar. A máquina virtual usa a referência local ao objeto Math nativo. Os testes aguardam a animação, usam a extensão visível do terreno e escolhem coordenadas pelo minimapa em vez de presumir que a janela contém o mundo inteiro.
- `tests/camera-visual.cjs` acompanha um ponto fora do centro, incluindo uma inversão de sentido. O ponto chegou à célula 194228 nos dois renderizadores. Verificações em WebGL2 com DPR 1 e em Canvas com DPR 1,25, com o mesmo canvas em 1200 × 760 e depois 744 × 501. Cobertura de polos, longitude circular, limite local de 64×, Esc, pausa, órbitas, redimensionamento durante o voo e reinício.
- Na verificação de geografia da Terra em WebGL2, 80.210 de 80.217 amostras coincidiram exatamente. Desvio máximo de uma célula, sem divergência em gelo ou crateras. Na aldeia, a câmera móvel preservou o estado da simulação.
- Teste complementar no Electron com entrada de roda pelo Playwright, 1264 × 761, DPR 1. Com o tempo ativo, o ano avançou de 1 a 6 durante a ida e volta. Na primeira medição, antes de preparar as camadas em lotes, houve 147 intervalos de animação durante a transição, mediana de 5,6 ms, P95 de 5,7 ms e máximo de 44,5 ms. Com os lotes no Electron de desenvolvimento, foram 158 intervalos, mediana de 5,5 ms, P95 de 5,7 ms e máximo de 16,6 ms. Na compilação final do Windows, 168 intervalos durante a transição entre 906 quadros observados, mediana de 5,6 ms, P95 de 5,7 ms e máximo de 10,9 ms. São intervalos de requestAnimationFrame neste computador, sujeitos à carga e à frequência do monitor.
- As sete suítes visuais de câmera, geografia, aldeia, espaçamento, órbitas, Terra e sistema passaram novamente após o ajuste. O benchmark de geografia executou em 1280 × 800 e 1920 × 1080. Oito capturas de controle do percurso guiado ficaram idênticas antes e depois do ajuste. Windows x64 com publicação desativada, `verify:dist` e teste offline do executável aprovados. Sem assinatura, instalação ou atualização online.

### Revalidação após aprovação da GEN-CAM-001

Em 2026-12-31, passaram `npm test` com Node 24.14.1, as sete suítes visuais, a compilação local do Windows x64 com publicação desativada, `verify:dist` e o teste offline. A comparação do HTML empacotado com o da build aprovada mostrou apenas a atualização da memória e do título da janela. O benchmark de geografia rodou nas duas resoluções. No teste de roda no executável, o canvas permaneceu o mesmo e o relógio avançou do ano 1 ao 6. Em 166 intervalos de transição, a mediana foi de 5,6 ms, o P95 de 5,7 ms e o máximo de 11,2 ms. Sem instalação ou atualização online.

## GEN-GFX-001 — concluída em `develop/gen-gfx-001`

O proprietário testou e aprovou as quatro entregas da [branch gráfica](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-gfx-001). A etapa 3A e a correção dos anéis estão no commit `c881184afa405971a22a900a4073217f3f304fc3`. A 3B conclui a GEN-GFX-001. A main permanece na Alpha 0.1.3, sem integração desta branch ou nova release.

### Renderização

- Os nove corpos compartilham um contexto WebGL2. A orientação de cada esfera combina a câmera com a inclinação do eixo e a rotação própria. As novas texturas usam o campo de ruído 3D gerado por semente, com deslocamento por corpo. O Sol emite luz, com granulação, manchas e coroa animadas. Os planetas usam a direção solar e preservam detalhes no lado noturno. Os grupos de nuvens e as bandas têm movimento relativo. Impactos acompanham a rotação e desaparecem atrás do limbo.
- Períodos visuais em segundos ativos por volta, na ordem Sol, Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno — 69, 120, −138, 48, 46, 23, 24, −40 e 30. Valores negativos indicam rotação retrógrada. São parâmetros artísticos. Todos os ciclos se repetem em 5.520 segundos. Nenhuma mudança no relógio BigInt, na geração de impactos, no clima ou na vida.
- Nos anéis, a interseção do raio da câmera com o plano equatorial distingue frente e fundo. O planeta projeta sombra nos anéis e os anéis escurecem o hemisfério iluminado. O foco automático limita o conjunto a 52% da menor dimensão para evitar sobreposição com os controles ao olhar os polos. Zoom manual preservado. Em ângulo rasante, os anéis podem ficar mais finos que um pixel.
- A primeira composição com uma transferência por corpo custou 12,084 ms de intervalo médio na visão geral. Agora a renderização agrupa os corpos visíveis em uma textura de 672 × 672, respeitando a ordem de profundidade e a transparência. A reserva em Canvas mantém os sprites de 160 × 160 e a luz fixa da implementação anterior.

### Validação

- Node 24.14.1, npm test aprovado na base e no resultado. Passaram os testes visuais de órbitas, espaçamento em três escalas, geografia, aldeia, Terra e sistema. As seis capturas de referência da Terra, incluindo os dois polos, foram idênticas byte a byte às da 3A.
- tests/system-visual.cjs captura os nove corpos em ângulos de inspeção, testa rotação, volta completa, iluminação, polos, marcas, reinício e reserva Canvas. Comparação no shader dos dois lados dos anéis, incluindo as aberturas em Saturno e Urano. Nos três tamanhos testados, os canais WebGL foram idênticos entre desenho agrupado e isolado. Na composição Canvas de 480 × 480, 116 pixels diferiram com raio lógico 11 devido à amostragem em posições fracionárias. Com raios 32 e 40 nenhum pixel diferiu.

### Revalidação da GEN-GFX-001 após aprovação da 3B

- Node 24.14.1. Passaram `npm test` e as seis suítes visuais de sistema, Terra, espaçamento, órbitas, geografia e aldeia. As 36 combinações orbitais iniciais mantiveram folga mínima de 13,48 u. A auditoria da Terra repetiu 80.210 correspondências exatas em 80.217 amostras e nenhum erro de gelo ou cratera.
- Windows x64. Build isolado com publicação desativada, `verify:dist` e execução offline aprovados. O teste com GPU no executável coletou 3.600 quadros em dez cenários sem consultas inválidas ou pendentes. Os intervalos médios variaram entre 5,556 e 7,130 ms. Na visão geral, a repetição registrou 7,130 ms por quadro, 1,404 ms de JS e 0,052 ms de GPU WebGL2. A tabela abaixo preserva a medição original da 3B.

### Desempenho da etapa 3B

Windows x64. Build com publicação desativada, verify:dist e teste offline aprovados. Sem assinatura, instalação ou atualização online. No executável local com GPU habilitada, tests/earth-timing.cjs mediu 360 quadros por cenário com arrasto, após 60 de aquecimento. Electron 45.8.3, área útil de 1264 × 761, DPR 1, NVIDIA GeForce RTX 5050 via ANGLE D3D11. Jogo em foco. Não houve consultas pendentes ou inválidas.

| Cena | JS médio | JS P95 | GPU média | GPU P95 | Intervalo médio | Intervalo P95 | Memória |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Sistema Solar | 1,050 | 1,300 | 0,0431 | 0,0578 | 5,556 | 5,700 | 166,70 |
| Sol | 0,672 | 0,800 | 0,1449 | 0,2207 | 5,649 | 5,700 | 156,38 |
| Mercúrio | 0,694 | 0,900 | 0,1279 | 0,1646 | 5,556 | 5,700 | 155,32 |
| Vênus | 0,622 | 0,800 | 0,1118 | 0,1820 | 5,571 | 5,700 | 155,62 |
| Terra | 0,598 | 0,800 | 0,0450 | 0,1011 | 5,555 | 5,700 | 154,54 |
| Marte | 0,569 | 0,800 | 0,0793 | 0,1620 | 5,571 | 5,700 | 155,72 |
| Júpiter | 0,581 | 0,800 | 0,0801 | 0,1588 | 5,556 | 5,700 | 155,80 |
| Saturno | 0,585 | 0,800 | 0,1157 | 0,2358 | 5,556 | 5,700 | 156,07 |
| Urano | 0,557 | 0,800 | 0,0788 | 0,1820 | 5,556 | 5,700 | 155,96 |
| Netuno | 0,511 | 0,700 | 0,0500 | 0,1040 | 5,571 | 5,700 | 156,27 |

Tempos em ms por quadro e memória residente do processo de renderização em MiB. JS inclui a instrumentação e o envio de comandos. GPU soma os drawArrays WebGL2 de todos os corpos visíveis no quadro com EXT_disjoint_timer_query_webgl2. Não inclui a composição Canvas ou a apresentação física. Os tempos podem se sobrepor. Na nova medição de referência em desenvolvimento da 3A, intervalo médio de 5,633 ms na visão geral e 5,556 ms na Terra. Só havia um passe WebGL para a Terra. Os resultados variam com a máquina, a orientação e os corpos visíveis.

## GEN-GFX-001 — etapa 3A aprovada

A etapa 2 foi aprovada e isolada no commit local `011314a91d87ebda8f0939b5850fc369deddc610`. A versão continua 0.1.3. Sem integração ou publicação.

- Antes da 3A, a faixa orbital passou a incluir a extensão dos anéis em ambos os extremos. Saturno ocupa 42 u de raio e Urano 27,52 u. A menor folga inicial entre 36 pares é 13,48 u, entre esses dois planetas. Margem exigida de 5 u. Testes dos limites 399 e 427,48 u para Saturno e 493,52 e 537,48 u para Urano, exatamente na fronteira e a ±0,001 u em trajetórias circulares e elípticas. O teste visual de elipse usa 405 em lugar de 385 u para respeitar a nova faixa.
- Somente a Terra tem esfera WebGL2. O shader usa as células de planetMap (1024 × 512), relevo, biomas, gelo, poeira, plâncton e marcas. A posição do Sol orienta a iluminação. Uma volta visual leva 48 s ativos, com deriva relativa de nuvens em 230 s. Pausar congela ambos. Movimento visual independente do relógio geológico. Os outros corpos e a reserva da Terra em caso de falha WebGL2 usam o desenho anterior.
- tests/earth-visual.cjs verificou giro sem diferença entre 0° e 360°, luz, nuvens, pausa, reinício, gelo, degelo, plâncton, crateras e reserva sem WebGL2. Em 80.217 amostras, 80.210 células idênticas à referência JS e sete com desvio de uma célula por precisão numérica. Nenhuma divergência de gelo ou cratera nas células consultadas. Os polos exatos são vistas de teste. A câmera do jogador mantém o limite de ±88°. As capturas variam o meridiano central com luz fixa para comparação.
- tests/earth-timing.cjs com Electron 45.8.3 em foco, arrasto ativo, 1264 × 761, DPR 1, GeForce RTX 5050 via ANGLE D3D11. Após 60 quadros de aquecimento, 360 por cenário. Médias e P95 em ms por quadro, sem consultas GPU pendentes ou inválidas.

| Cena | Loop JS | GPU da Terra | Intervalo rAF | Memória residente do renderizador |
| --- | --- | --- | --- | --- |
| Sistema | 0,873 / 1,2 | 0,00414 / 0,00643 | 5,602 / 5,7 | 169,61 MiB |
| Terra em foco | 0,474 / 0,6 | 0,02179 / 0,02413 | 5,556 / 5,7 | 159,23 MiB |

O tempo de processamento mede a duração do callback JS incluindo envio do desenho. A consulta EXT_disjoint_timer_query_webgl2 envolve o drawArrays da Terra. A composição Canvas e a apresentação física estão fora desse tempo de GPU. As medições podem se sobrepor. A etapa 2 não tinha um passe WebGL comparável. Testes visuais de espaçamento, órbitas, geografia e aldeia passaram também com a 3A.

Comparação com o mesmo instrumento de tempo por quadro em uma cópia do commit 011314a, usando as dependências locais. Sistema e Terra respectivamente, JS médio de 0,667 e 0,341 ms, intervalos de 5,556 e 5,556 ms, memória residente de 164,82 e 161,81 MiB. As primeiras tentativas de medir a cópia foram descartadas por falha de abertura e interrupção da coleta. A execução válida confirmou o foco a cada quadro.

Node 24.14.1, npm test aprovado. No Windows x64, build local com publicação desativada, verify:dist e tests/windows.cjs offline aprovados. Também foi medido o executável descompactado com GPU ativa em 360 quadros por cena. Sistema e Terra respectivamente, JS médio de 0,948 e 0,567 ms, GPU da Terra de 0,00446 e 0,02992 ms, intervalos de 5,571 e 5,556 ms e memória de 169,16 e 159,07 MiB. Sem assinatura, instalação ou atualização online.

## GEN-GFX-001 — etapa 2 aprovada

A etapa 1 aprovada está no commit local `0e30df3c049c4dd34c067eeb5b83aee798bcbaa6`. Os resultados a seguir são anteriores à inclusão dos anéis no espaçamento.

- A faixa ocupada vai de a(1−e)−r até a(1+e)+r. A margem mínima entre as bordas é 5 u, com tolerância numérica de 1e−8. Verificação dos 36 pares incluindo o Sol, com 30 u de folga mínima inicial entre Mercúrio e Vênus. A prévia inválida lista todos os conflitos, permanece aberta e conserva a órbita e o histórico. Desfazer revalida a trajetória anterior e o reinício verifica todas as órbitas originais.
- Na reprodução a 327 u, antes a Terra ocupava a faixa de Júpiter. Agora o aviso cita Júpiter e a Terra mantém 184 u. No alinhamento frontal, Júpiter chega a 7% de opacidade, preservando a Terra e sua seleção. Quando não há espaço livre para um rótulo, ele é omitido. O buffer do Canvas segue a dimensão CSS multiplicada por devicePixelRatio, com interpolação desativada para sprites e mapa.
- npm test com Node 24.14.1 e testes visuais de órbitas, geografia, aldeia e espaçamento aprovados. tests/spacing-visual.cjs verificou 96 orientações e 787 nomes por escala em 1×, 1,25× e 2× no Chromium, além de seleção, mapa, minimapa e ponteiro. Os testes de posicionamento usam distâncias válidas. A elipse extrema de teste continua verificada geometricamente, mas sua confirmação é bloqueada. Cobertura de 200 fases por elipse, entradas válidas, múltiplos conflitos, desfazer e reinícios sucessivos.
- `node tests/electron-frames.cjs` com janela em foco, simulação ativa e arrasto. Electron 45.8.3, área útil 1264 × 761, DPR 1. O Canvas passou de 632 × 380 a 1264 × 761. Após 60 quadros, medidos 360 intervalos de requestAnimationFrame por cenário. Média de 5,556 ms antes e depois nos dois casos. P95 no sistema 5,7 → 5,6 ms, Terra 5,6 → 5,7 ms. Memória residente do processo de renderização em MiB, sistema 155,21 → 158,20 e Terra 162,57 → 160,08. A cadência do navegador não mede diretamente a apresentação física da GPU. Uma tentativa foi descartada por perda do identificador da janela em foco na coleta de memória. O teste passou a buscar o processo pela URL e continua exigindo foco durante a medição.
- `node tests/camera-bench.cjs 0e30df3` e depois sem argumento. Mediana por chamada em Chromium, 1280 × 800 de 0,3408 → 0,3700 ms e 1920 × 1080 de 0,3583 → 0,4433 ms. As medições dependem da carga e da máquina. A memória de GPU e o desempenho em monitores físicos de alta densidade não foram aferidos.
- Windows x64, build isolado com publicação desativada, verify:dist e tests/windows.cjs offline aprovados. Sem assinatura, instalação ou atualização online.

## GEN-GFX-001 — etapa 1 aprovada

A branch `develop/gen-gfx-001` parte de `origin/develop/gen-civ-001` (ca08fca). O proprietário autorizou dedicar o arrasto orbital à câmera. Nenhuma integração, alteração de versão ou publicação. A etapa 1 foi aprovada antes do início da etapa 2.

- Antes das alterações, npm test passou com Node 24.14.1. Reprodução em Chromium 159 com a Terra em foco e tempo pausado. Arrastar de (640,384) até (800,440) alterou o raio orbital de 184 para 175,448 e manteve o azimute em 0,32 rad. A nova asserção de câmera falhou na base porque a prévia abriu indevidamente.
- Controles atuais. Acima de quatro pixels CSS de deslocamento o arrasto gira a câmera, inclusive sobre um planeta. Um quarto da largura corresponde a 90°. Elevação limitada a ±88°. A velocidade decai por até 320 ms após soltar. Clicar interrompe a inércia. O indicador de ângulos aparece durante o giro. A simulação continua durante o giro se já estiver em execução. Só **Mover planeta** inicia a prévia e suspende o tempo para editar. O arrasto do mapa mantém a navegação terrestre.
- Pendências reproduzidas na base. A função destination aceitou para a Terra o raio orbital 327 de Júpiter. Com a câmera alinhada ao plano orbital e Júpiter à frente, os dois centros coincidiram na projeção e a Terra foi ocultada. Em 1280 × 800, o Canvas orbital é 640 × 400. A textura terrestre de 160 × 160 permaneceu idêntica após meia volta, exceto pelas atualizações ambientais que dependem da simulação. O vetor de luz em sprite é constante. Sobreposição e nitidez ficam para a etapa 2. Esferas e iluminação solar ficam para a etapa 3.
- npm test passou após a mudança. tests/runtime.cjs verifica uma volta por planeta e o cancelamento no modo explícito. tests/orbit-visual.cjs mantém os testes de posicionamento circular, elipse, cancelamento e desfazer e verifica giro, zoom, relógio durante o gesto e sensibilidade em 1440 × 900 e 744 × 501. Testes visuais de geografia e aldeia aprovados. Build Windows x64 sem publicação, verify:dist e tests/windows.cjs offline aprovados. Teste adicional no Electron empacotado com um quarto de volta sobre cada um dos oito planetas, sem editar órbitas. Sem assinatura nem teste de atualização.
- Medição em Chromium 159 sem interface. Executar `node tests/camera-bench.cjs ca08fca` e `node tests/camera-bench.cjs`. Terra em foco, tempo pausado, arrasto simulado, um lote de aquecimento e mediana de nove lotes de 120 chamadas de drawFrame com giro e leitura de um pixel ao fim de cada lote. Em 1280 × 800, 0,3225 → 0,3192 ms/quadro e heap JS 1.183 → 1.195 KiB. Em 1920 × 1080, 0,3350 → 0,3475 ms/quadro e heap JS 1.180 → 1.300 KiB. Armazenamento externo reportado pelo V8 de 3.406 → 3.407 KiB em ambas. Memória medida após coleta de lixo. Os lotes não incluem eventos de entrada, composição, memória total do Electron ou GPU. Valores locais sujeitos a variação.

## GEN-CIV-001 — em `origin/develop/gen-civ-001`

Base por merge de db5bb0f e 67c187e. A antecipação da aldeia foi autorizada. Node 24.14.1. Antes das alterações, npm test passou na cópia limpa de db5bb0f e, depois, na etapa 0 (de08bc9).
- Etapa 1. Pessoas, navegação por árvore de busca em largura com vizinhança ortogonal, 100 ticks/ano. npm test e tests/civ-visual.cjs aprovados. O teste de zoom passou a aguardar 600 ms porque em 500 ms a transição chegava a 63,9989×. Índices de velocidade deslocados para incluir 0,1 e medição em dez segundos para obter anos inteiros.
- Etapa 2. Reservas exclusivas por ID, coleta e carga até o depósito. A morte perde a carga. Rebrota após 220 ticks para alimento e 600 para árvores. Pedra finita. Testes de conservação separam extração de entregas.
- Etapa 3. Obras com entrega de materiais, quatro profissões, moradias e famílias. Aguardando revisão do proprietário. Os quatro commits estão no GitHub em ca08fca, sem alteração da versão pública.

### Evidências e limites da GEN-CIV-001

- Nas sementes 17, 41 e 73 do mapa de teste com barreiras, primeira criança no tick 400, quatro casas e três nascimentos no ano 6. Em 25 anos, o estado completo coincidiu em salto único e em passos unitários. Verificados balanços, ocupação, herança, crescimento, alternância de atividades, movimentos por terra e liberação de reservas após morte. Após extinção, a rebrota pendente termina e as vagas podem receber novos IDs.
- Em Chromium, o interior do Brasil chegou a quatro casas e 13 habitantes no ano 6. Comparados os estados com câmeras distintas, atraso de um segundo, criação com e sem faísca, zoom, ficha, reset e retorno das velocidades. Testes existentes de geografia e órbitas passaram. Apenas runtime e geography-visual precisaram de ajustes nos índices das velocidades. O tempo de espera do zoom mudou somente em runtime.
- `node tests/civ-bench.cjs`, Windows, Ryzen 5 4600G. Sementes 17 a 21, grade de terra 1024 × 512, dez pessoas por aldeia, 99 ticks de aquecimento por semente e quatro lotes de 50 antes dos nascimentos. Média / mediana / p95 das médias dos lotes em ms por tick. 10 pessoas 0,0097 / 0,0068 / 0,0284. 100 pessoas 0,0306 / 0,0289 / 0,0381. 500 pessoas 0,1488 / 0,1457 / 0,1876. Não inclui geração do mapa, Canvas, clima nem DOM.
- [Regras e balanço](PLANETA_VIVO.md#primeira-aldeia-viva--parâmetros-da-gen-civ-001). O alcance limitado, ilhas pequenas, a falta de pedra e a sobreposição de distritos podem impedir expansão. Os caminhos pela árvore podem fazer desvios. Não há colisão entre pessoas, salvamento, migração ou efeito direto do clima e dos impactos nos moradores. A árvore familiar retém IDs dos pais, sem arquivo histórico dos mortos. O limite de 500 vale para todas as aldeias juntas.
- npm test passou na base e nas etapas 0 a 3. No Windows x64, npm run dist com publicação desativada, verify:dist e tests/windows.cjs offline passaram. Uma segunda execução do Electron empacotado, pela interface a 1 ano/s, chegou a 13 habitantes, três nascimentos e quatro casas, com 35 alimentos, 31 madeiras e 34 pedras. Reinício e velocidades conferidos. Pacote sem assinatura, sem instalar ou testar o updater online.
- O próximo passo é a revisão do ritmo de crescimento e da legibilidade pelo proprietário antes de qualquer integração. A antecipação da GEN-CIV-001 não aprova as propostas técnicas anteriores.

## Estado anterior à Alpha 0.1.4
- Alpha 0.1.3 na main (67c187e): Electron 45.8.3, JS/Canvas autocontido, launcher e build Windows x64. Godot foi substituído por solicitação do responsável.
- Jogo implementado: Sol + 8 planetas, câmera orbital/zoom, Terra habitável, faísca, tempo até 1.000.000 anos/s, água ficando verde por plânctons.
- Reiniciar exige confirmação e restaura todo o Sistema Solar no ano zero a 1 ano/s. Cancelar e Esc preservam a simulação. A idade da vida continua depois do plâncton a 100%.
- Meteoros, chuvas de meteoros e asteroides atingem os oito planetas. Rochosos acumulam crateras, poeira e resfriamento. Gigantes desenvolvem tempestades com aquecimento. O aviso acompanha o alvo e o histórico exibe 12 eventos.
- A 0.1.3 inclui a superfície navegável da Terra. O clima dinâmico está em develop/gen-clim-001 no GitHub. A [branch de órbitas no GitHub](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-orbit-001) reúne o clima e a GEN-ORBIT-001. A aldeia está em develop/gen-civ-001 no GitHub. A branch develop/gen-cam-001 reúne essa base, a renderização da GEN-GFX-001 e a câmera contínua da Terra. Continuam ausentes Lua, outras galáxias e salvamentos. Visão geral só redefine a câmera.
- Alpha 0.1.0 publicada e instalada em Windows x64 no GitHub Actions. O launcher empacotado lê app-update.yml e abre o jogo mesmo sem token. O instalador corrigido vem de 317f655. A tag original permanece em 9274dec. O PR #1 sobre Godot foi fechado sem merge.
- [Teste de atualização 0.1.0 → 0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163117310516) aprovado. O runner Windows conferiu o SHA-256 da versão publicada 0.1.0 antes de instalá-la. O launcher detectou e baixou a 0.1.1 pelo feed privado, instalou e reiniciou. A versão atualizada abriu o jogo, cancelou por Esc e em pausa, voltou ao ano zero com confirmação e disponibilizou a faísca novamente.
- O repositório Ensh1ttificati0n/genesis está público. A configuração privada das versões 0.1.1 a 0.1.3 exige credencial de leitura para consultar atualizações. O download manual e o jogo funcionam sem credenciais.

## GEN-ARCH-000 — consolidação local da base

Merge de `origin/main` (67c187e) em `develop/gen-orbit-001` (db5bb0f, filho de 1b7885c). A versão 0.1.3, o lockfile e as novidades vêm da main. O banner **ALPHA 0.1.3 · DEV LOCAL** identifica o desenvolvimento. A release oficial permanece sem clima e sem reposicionamento. O merge não foi enviado ao GitHub.

- Base limpa após fetch. Windows x64, Node 24.14.1 e npm 11.11.0. Em db5bb0f, `npm ci` instalou 293 pacotes e auditou 294. Foram reportadas 8 vulnerabilidades moderadas e 1 alta. Nenhuma dependência foi alterada. `npm test` passou antes (0.1.2) e depois da integração (0.1.3), incluindo 524.288 células, clima, oito planetas móveis, elipses e restauração.
- Conflitos em GPT.md, index.html, CHANGELOG.md, README.md, CONTEXT.md e PLAN.md. O HTML foi comparado byte a byte com db5bb0f, excluindo a memória inicial, o título e a versão do banner. O restante é idêntico.
- `tests/geography-visual.cjs` e `tests/orbit-visual.cjs` passaram com CHROMIUM_PATH apontando para o Brave. Testados navegação, recuperação, gelo, degelo, arrasto, câmera, pausa, desfazer, elipse e janela compacta.
- `npm run dist` com publicação desativada e diretório isolado, `npm run verify:dist` e `tests/windows.cjs offline` passaram na versão 0.1.3. O executável de win-unpacked abriu o launcher e o jogo e passou pelos testes de órbita, superfície, impacto e recuperação. Pacote sem assinatura. Sem instalação sobre a versão publicada ou teste de atualização online.

## GEN-ORBIT-001 — implementação original

O [commit db5bb0f](https://github.com/Ensh1ttificati0n/genesis/commit/db5bb0ff3c669b8d6223ed37f51270ebb8dfb526) está no GitHub e tem base direta em `1b7885c`. Texturas procedurais originais de 160 × 160 geradas na abertura. Tons do oceano e do gelo na esfera da Terra são recalculados com camadas pré-iluminadas a partir da mesma grade geográfica.

- A projeção inversa do ponteiro posiciona o planeta no plano orbital. Com a câmera quase de perfil, o arrasto direto só altera o eixo horizontal visível. **Mover planeta** fornece uma vista inclinada para escolher qualquer direção.
- A distância é limitada entre a soma dos raios do Sol e do corpo mais cinco unidades e o teto de 650 unidades. A trajetória padrão é circular. Com Shift, as distâncias nova e anterior são os extremos da elipse e o Sol ocupa um foco. A posição é calculada pela equação de Kepler a partir da fase. A velocidade média mantém a escala visual anterior, dependente do semieixo maior. Sem gravitação mútua, colisões entre planetas, ejeção, efeito da distância no clima ou persistência entre sessões.
- `npm test` passou com os oito planetas, Sol fixo, inversão da projeção, limites, 200 amostras de elipse, restauração, cancelamento e reinício. `node tests/orbit-visual.cjs` validou arrasto com o mouse, câmera, botão de posicionar, Shift, tempo suspenso, Esc, desfazer, continuidade, reset e janela compacta. Gera capturas do jogo e uma prancha com os nove astros em escala de comparação. `node tests/geography-visual.cjs` passou novamente, incluindo gelo e degelo.
- Pacote local Windows x64 criado com `npm run dist` e publicação desativada. `npm run verify:dist` passou. A checagem inicial do Electron leu a prévia circular antes da confirmação. O teste final inspeciona a prévia durante o clique com Shift e passou duas vezes seguidas em `tests/windows.cjs offline` no executável de win-unpacked, incluindo desfazer, pausa, superfície, impacto e recuperação. Sem assinatura ou instalação sobre a versão oficial.

### Limitações abertas da GEN-ORBIT-001

- A direção da luz é fixa e independe da posição do Sol.
- As órbitas ficam em `planets`, fora de `state`. A fase avança pelo tempo real ativo com um fator visual que depende da velocidade selecionada, separada do relógio em anos simulados.
- Há um único nível de desfazer. `previousOrbit` guarda apenas a última trajetória alterada.
- **Inicialização mais lenta.** `node tests/geography-bench.cjs` em Chromium 159 sem interface, 1280 × 800 e 1920 × 1080. Inicialização de 717,9 e 463,9 ms contra 351,6 e 161,3 ms na revalidação de 1b7885c. Custo orbital em lote de 0,486 e 0,556 ms. A geração inicial de texturas custa tempo e memória. Medições locais sujeitas à carga da máquina, sem equivalência direta a FPS.

## GEN-CLIM-001 — [branch no GitHub](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-clim-001)

Em 2026-12-30, nova verificação de integridade com git fsck e git diff --check, testes de lógica, navegador, desempenho, pacote completo e abertura no Windows aprovados. Push autorizado somente da branch do clima. Fetch após envio confirmou o commit [1b7885c](https://github.com/Ensh1ttificati0n/genesis/commit/1b7885c7438b7843f79396a2151ac6dda955e28b) sem diferenças.

A branch deriva diretamente de `cd03bec` de `develop/gen-surf-002`. No commit 1b7885c, o pacote e o launcher usavam a versão 0.1.2 dessa base. O jogo sinaliza DEV LOCAL. A revisão não deve ser instalada sobre a versão oficial. Abrir o HTML diretamente ou usar npm start.

- [Modelo e limites](PLANETA_VIVO.md#gen-clim-001--clima-em-revisão). A classificação de terreno continua estática. A temperatura, a área de água líquida e o gelo marinho evoluem inclusive fora da câmera. Efeitos do clima no plâncton ficam para GEN-CLIM-002.
- `npm test` aprovado. Conferência independente da média, da área oceânica e da máscara de gelo nas 524.288 células em três fases. A área congelada foi 15,1% no ano zero (13,2 °C), 42,8% no ano 1.500.000 (−2,8 °C) e 5,6% no ano 4.500.000 (21,2 °C). No ano 7.342.000, a poeira terrestre reduziu a temperatura em mais 15 °C. Após a dissipação, a temperatura retornou à curva natural. Pausa, reinício, saltos de tempo, estado após 207 milhões de anos em um salto ou 207 etapas e relógio além de 2⁵³ anos verificados.
- `node tests/geography-visual.cjs` passou em Chromium. No Pacífico, perto de 45° N e 150° O, o cursor parado registrou gelo a −9 °C e água líquida a 15 °C. Mapa e minimapa voltaram à imagem inicial após o ciclo de seis milhões de anos sem impacto terrestre. Inspeção, resumo orbital, janela compacta de 744 × 501, navegação, recuperação e reinício verificados.
- `node tests/geography-bench.cjs` no Chromium 159 sem interface. Em 1280 × 800 e 1920 × 1080, os lotes com passos de 25.000 anos na superfície demoraram 1,097 e 1,160 ms por passo. Primeira entrada em 51,3 e 51,9 ms, contra 29,4 e 33,6 ms em cd03bec na mesma sessão. São medições locais sujeitas a variação. O campo térmico adiciona 512 KiB e a máscara RGBA 2 MiB, além do Canvas e das estruturas auxiliares.
- `npm run dist` isolado, publicação desativada. `npm run verify:dist` e `tests/windows.cjs offline` passaram no pacote completo Windows x64. Sem assinatura de código, instalação ou atualização oficial desta branch. A limitação de `npm run pack` permanece.

## Verificação da Alpha 0.1.3
- [Instalação limpa e publicação](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52749877711/job/163263994393) aprovadas. Tag v0.1.3 em 67c187e. SHA-256 do instalador Windows x64 `c3b1421cc7e5d0b31b37c63f0bccf0c4275844973bf5b4331610524c4e600b28`.
- [Atualização 0.1.2 → 0.1.3](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52749877711/job/163265264399) aprovada no Windows. Origem conferida por SHA-256, download autenticado pelo launcher, instalação, reinício automático, nova versão, superfície e recuperação da vida validados.

## Verificação da Alpha 0.1.2
- A semente 358 reproduz o asteroide terrestre no ano 7.342.000. Com vida iniciada no ano zero, o plâncton cai de 100% para 25%. O crescimento volta à meia velocidade no ano 7.972.000. A poeira se dissipa no ano 8.692.000 e a cobertura chega a 100% novamente no ano 12.082.000.
- Testes locais compararam o estado da vida, todos os impactos retidos e o histórico após 207 milhões de anos em um salto e em 207 etapas. Resultados idênticos. Pausa, histórico, cancelamento, observação de outros corpos e reinício verificados.
- [Instalação limpa e publicação da v0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163137371421) aprovadas no Windows x64. O jogo abriu sem credenciais e o workflow confirmou o SHA-256 dos três arquivos publicados.
- [Atualização 0.1.1 → 0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163138760348) aprovada. Após conferir o SHA-256 e instalar a 0.1.1 oficial, o teste usou o launcher para baixar a 0.1.2 pelo feed privado e instalar a atualização. Após o reinício automático, confirmou a versão e verificou o reinício da simulação, o impacto terrestre, o histórico e a recuperação do plâncton de 25% para 100%.

## GEN-SURF-002 — integrada da branch `develop/gen-surf-002`

A base verificada é `b43dc77978cd45ed007702fe6fd4900ec3776119` de `develop/gen-surf-001`. A Alpha 0.1.3 integra cd03bec da GEN-SURF-002.

### O que mudou

- A grade global 1024 × 512, semente 17 e versão de geração 2 substitui o antigo hemisfério. A órbita, o minimapa, a superfície e as marcas projetadas usam os mesmos dados. A semente 358 dos fenômenos, o relógio, a vida e as regras de impacto foram preservados.
- A grade tem 32 regiões de 128 × 128 e 512 chunks de 32 × 32. O armazenamento de elevação, terreno e ambiente custa exatamente 2 MiB, contra 60 KiB na base. As duas texturas RGBA correspondem a mais 4 MiB brutos, contra 480 KiB. Esses valores excluem buffers temporários de geração, sprites, outras superfícies do Canvas e memória do navegador. A resolução foi mantida porque distingue as cordilheiras e as costas no zoom, com custo de armazenamento limitado e sem geração durante a navegação.
- Selecione Terra e clique em **Ver superfície**. Passe o mouse sobre o mapa para consultar coordenadas, ambiente e altura ou profundidade. Teste o minimapa, ajuste o zoom de 1× a 24× e atravesse o Pacífico. Esc retorna à órbita. [Geografia e convenções](PLANETA_VIVO.md#gen-surf-002--terra-global).

### Validação local

- Windows x64, Node 24.14.1. `npm test` passou antes e depois. Os testes da grade anterior foram adaptados para dimensões globais, novos IDs, zoom e bordas. Todos os 524.288 endereços foram testados em latitude, longitude, região e chunk. Duas gerações com semente 17 produziram os mesmos três arrays. Alterar para 18 mudou a classificação água/terra de 12.093 células, mantendo as amostras dos sete continentes e oceanos.
- Os testes cobrem latitude limitada, passagem pelo antimeridiano, zoom no cursor, redimensionamento, pausa, reset, cinco trocas de vista e equivalência de 207 milhões de anos. A queda de 100% para 25% no ano 7.342.000 e a recuperação no ano 12.082.000 permanecem reproduzíveis. A marca do asteroide fica no noroeste da África, próxima de 17,46° N e 7,07° O.
- `node tests/geography-visual.cjs` passou em Chromium com capturas de 1440 × 900 e 744 × 501, sem erros JavaScript observados. Comparações de pixels comprovaram a reentrada na posição anterior e o mapa inicial após reinício. A pasta de saída padrão é `dist/surface`.
- `npm run dist` com publicação desabilitada em diretório isolado e `npm run verify:dist` com o mesmo package.json e teste na pasta de saída passaram. O teste `tests/windows.cjs offline` no executável win-unpacked do pacote completo confirmou launcher, navegação, reset, impacto e recuperação. Instalação sobre a versão oficial e atualização entre releases ficaram fora desta revisão. A limitação de `npm run pack` descrita abaixo continua aberta.

### Medições comparativas

Brave com Chromium 159.0.8154.113 sem interface, AMD Ryzen 5 4600G, cerca de 16 GiB de RAM. Execute `node tests/geography-bench.cjs b43dc77` e depois `node tests/geography-bench.cjs`. Valores em ms. Abertura do script até o primeiro desenho, geração inicial e primeira entrada são amostras únicas por janela. Geração posterior e pintura são medianas de cinco amostras após aquecimento. Os demais tempos por chamada são medianas de cinco lotes de 100 chamadas após um lote de aquecimento. Simulação pausada para isolar o desenho. O teste de cor varia a cobertura de 0 a 99% em memória. O teste isolado do minimapa copia a textura base.

| Operação | 001 · 1280×800 | 002 · 1280×800 | 001 · 1920×1080 | 002 · 1920×1080 |
|---|---:|---:|---:|---:|
| Inicialização do script | 116,2 | 376,8 | 59,5 | 168,3 |
| Geração na abertura | adiada | 149,2 | adiada | 106,7 |
| Primeira entrada | 55,3 | 37,5 | 55,7 | 35,0 |
| Geração após aquecimento | 28,5 | 36,9 | 29,5 | 36,0 |
| Pintura das texturas | 17,4 | 23,2 | 16,5 | 17,5 |
| Órbita | 0,329 | 0,312 | 0,356 | 0,362 |
| Mapa estático | 0,009 | 0,009 | 0,008 | 0,010 |
| Arrasto | 0,070 | 0,110 | 0,095 | 0,200 |
| Zoom | 0,067 | 0,094 | 0,094 | 0,159 |
| Cor dos oceanos | 0,083 | 0,115 | 0,114 | 0,197 |
| Cópia do minimapa | 0,023 | 0,022 | 0,023 | 0,020 |

Também foram medidos 90 intervalos de requestAnimationFrame em movimento contínuo por caso. Mediana 5,6 ms nas quatro condições, percentil 95 de 5,6 ms em 1280 × 800 e 5,7 ms em 1920 × 1080 nas duas versões. São intervalos do navegador sem interface. Os lotes medem execução JS, comandos de desenho e leitura de um pixel por Canvas ao fim do lote. Não estimam FPS do Electron.

A grade agora é necessária antes do primeiro desenho orbital. A geração inicial bloqueia o thread principal por uma fração de segundo. A medição por etapa motivou limitar a rasterização às linhas atravessadas por cada polígono e simplificar o cálculo dos vizinhos nas costas. Os três arrays da semente 17 permaneceram idênticos após essas otimizações. Movimentação e cor têm custo maior com o mapa ampliado. Os tempos variam entre execuções.

### Limites da revisão

A forma global é estilizada, com orientação orbital fixa e alongamento perto dos polos. Altitudes e profundidades são unidades relativas. Classificações estáticas não modelam clima, biologia regional ou gelo dinâmico. Crateras não deformam a elevação. O progresso ainda se limita à sessão.

## GEN-SURF-001 — revisão em `develop/gen-surf-001`

- O commit-base 99784e09362e9ef516a74a01958d22bf8ec82bcc realinhou o planejamento. Naquela etapa, a última versão publicada era a 0.1.2. A consolidação foi autorizada apenas na branch de desenvolvimento para revisão, sem merge na main, mudança de versão ou release. O launcher e o fluxo de atualização não mudaram.
- Selecione Terra, aguarde a aproximação e clique em **Ver superfície**. Arraste, use setas, roda, botões de zoom (1× a 6×) ou minimapa. Esc ou **Voltar à órbita** preserva a Terra selecionada. Observar um evento foca o alvo em órbita. Reiniciar com confirmação restaura o sistema e a câmera. [Decisões do mapa](PLANETA_VIVO.md#protótipo-gen-surf-001).
- Node 24.14.1, Windows x64. npm test passou na base e com o protótipo. O teste novo compara sementes, paletas, posição da câmera, cinco idas e voltas em pausa, faísca, histórico, reset, evolução até o impacto no ano 7.342.000 e recuperação no ano 12.082.000. Um salto de 207 milhões de anos na superfície reproduziu o estado de tempo, vida e impactos de 207 etapas na órbita.
- Chromium (Brave, Playwright) em 1280 × 800 e 744 × 501. A imagem do Canvas após reiniciar e reentrar ficou idêntica à inicial. Zoom, poeira, cratera e recuperação observados sem erros JavaScript no fluxo testado.
- Teste indicativo em Chromium sem interface, 1280 × 800, velocidade de 1 ano/s, Terra selecionada, sem vida. Cinco lotes de 500 chamadas do loop com passo sintético de 16 ms após um aquecimento. Mediana na órbita de 137 ms antes e 140 ms depois, com variação ampla (70 a 359 ms na base, 77 a 271 ms depois). Primeira entrada com geração de mapa em 48 ms. Mediana de 4 ms por lote com o mapa parado em cache. Medidas de execução JS e envio de comandos de desenho, sem medir FPS, composição ou custo de arrasto.

### Limitações da GEN-SURF-001 e do empacotamento

- A grade plana de 320 × 192 cobre somente o hemisfério visível estilizado, com bordas fechadas. Há dois tipos de célula, água e terra. As cores de praia e profundidade são visuais. Não há relevo físico, biomas ou representação dos continentes reais.
- A cobertura de plâncton é global. As marcas dos três últimos impactos terrestres aparecem no mapa sem deformar as células. A posição da câmera e o progresso só persistem durante a sessão.
- No Windows x64, `npm run pack` gerou `win-unpacked` sem `resources/app-update.yml`. O launcher mostrou GENESIS em vez do nome do repositório e o teste offline falhou nessa verificação. A limitação permanece aberta.
- O pacote completo de `npm run dist` com publicação desativada inclui o arquivo de atualização. Na consolidação da branch, passaram novamente `npm test`, `tests/dist.cjs` (SHA-512, tamanho, blockmap, notas e feed) e `tests/windows.cjs offline` no executável de `win-unpacked` (launcher, reset, navegação, impacto e recuperação). Não houve instalação sobre a versão oficial nem teste de atualização entre versões nesta tarefa.

## Próximo desenvolvimento

Partir da main com a Alpha 0.1.5 após conferir a tag e os testes de atualização. Aguardar a definição do próximo escopo pelo proprietário.

## Evidências e limites anteriores
- Teste local Node 24 com DOM/Canvas simulado: 1.100 intervalos de 8.400.000 segundos no máximo, depois 1 segundo a 1 ano/s. Resultado exato de 9.240.000.000.000.001 anos. Uma execução levou 1,70 s e variou o heap em +983.336 bytes. Essas medidas incluem o desenho simulado, dependem da coleta de lixo e não representam o FPS real.
- Resolução do relógio de um milionésimo de ano, com intervalos ativos derivados de performance.now(). Não há avanço offline. A órbita visual é estilizada e usa ponto flutuante.
- Preservar gameplay, não acrescentar galáxias, cidades, naves ou civilizações prematuramente.
- GEN-ALPHA-004 concluído. O teste de atualização exige o instalador da versão anterior publicada e verifica seu SHA-256. A execução 52705701741 validou os três jobs para a tag v0.1.1 em a74d9cb.

## Ordem de leitura para retomar
1. AGENTS.md.
2. Comentário de memória completo no topo de index.html + GPT.md (devem ser idênticos).
3. docs/PLAN.md (ideias e prioridades) e este arquivo.
4. docs/ROADMAP.md, docs/PLANETA_VIVO.md para a direção de superfície/vida/universo, ADRs e código apenas para a tarefa atual.
Executar npm test depois de alterações; conferir HEAD, versão e diff; registrar bloqueios, não fingir testes.

## Histórico
- A antiga proposta Godot/C# e seu roadmap foram superados pela especificação Electron/HTML, sem perder a visão do universo e da evolução aberta. Veja ADR-0002 e histórico Git.
