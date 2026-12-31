# GENESIS — Terra viva e universo procedural

> Direção de design revisada em 2026-12-30 pelo responsável. Detalhamento de [PLAN.md](PLAN.md). Este documento distingue o planejamento das implementações registradas em [CONTEXT.md](CONTEXT.md). Nenhuma mecânica aqui deve ser implementada sem autorização do marco correspondente.

## Direção planejada e aprovada na GEN-ARCH-000

A GEN-CIV-001 antecipou os agentes individuais, a Terra em miniatura e a criação dos habitantes por poder divino. Cada célula da grade 1024 × 512 é um tile sem escala em quilômetros. A câmera contínua da GEN-CAM-001 foi aprovada pelo proprietário. A evolução a partir do plâncton e o tempo real continuam para depois. As propostas de arquitetura e sequência estão separadas no [plano](PLAN.md#propostas-ainda-sem-aprovação).

## Primeira aldeia viva — parâmetros da GEN-CIV-001

- O relógio usa milionésimos de ano em BigInt. Cada fronteira de 10.000 unidades dispara um tick, totalizando 100 por ano. Com pessoas vivas, há pausa, 0,1 e 1 ano/s. Cada quadro processa até oito ticks e guarda o atraso. O modelo usa estado inteiro e gerador congruente com semente da Terra. A câmera só lê a simulação.
- Cada clique em terra no modo de criação gera dez adultos de 18 a 30 anos. Há 500 vagas compartilhadas, reutilizáveis com IDs crescentes. A velocidade de 8 a 13 pontos por tick paga 20 por passo. Força de 3 a 6 afeta carga, tempo de coleta e trabalho. A longevidade inicial varia de 62 a 86 anos. Aos 60 de fome o agente procura uma refeição, aos 100 perde saúde. Abaixo de 30 de energia tenta dormir. Um adulto termina o transporte antes de reavaliar suas necessidades.
- A busca em largura alcança 18 passos ortogonais a partir da fundação, com longitude circular e mar bloqueado. Os trajetos seguem a árvore da busca. Canteiros ocupam terrenos livres de recursos num raio de 12 passos, espaçados dentro da aldeia. Pessoas podem compartilhar o mesmo tile.
- A primeira fundação gera depósitos por semente, ambiente e altura. Cada arbusto fornece 8 alimentos, árvore 10 madeiras e rocha 14 pedras. O recurso é reservado pelo ID. Alimento e árvore esgotados voltam após 220 e 600 ticks. A pedra é finita. A morte libera reservas e perde a carga em trânsito.
- A fogueira e o armazém recebem materiais diretamente. As casas recebem do armazém. Custos em madeira, pedra e pontos de trabalho são 5/3/70, 10/5/135 e 12/4/160, respectivamente. A profissão muda com a demanda. Depois de três casas, a aldeia amplia a moradia quando resta até uma vaga. Cada casa abriga quatro pessoas.
- A cada ano, pode nascer uma criança por aldeia. Dois moradores de 18 a 47 anos, com casa, saúde ≥ 80, fome ≤ 42 e intervalo de quatro anos desde o último filho precisam de vaga e pelo menos cinco alimentos em estoque. O nascimento consome dois. Excluem-se pais com filhos e irmãos. Cada característica vem de um dos pais. Os filhos passam a trabalhar aos 18 anos.
- Contabilidade por recurso em duas etapas para evitar dupla contagem. Depósitos iniciais + rebrota = depósitos restantes + extração. Estoque inicial zero + extração = materiais nos canteiros + estoque + carga + alimentação + materiais incorporados + perdas. Retiradas e entregas internas transferem bens entre contas.

## 1. Dois pilares, uma única simulação
- **Prioridade atual: Sistema Solar, especialmente a Terra.** O jogo espacial já existente será a porta de entrada para uma simulação de superfície em pixel art 2D, vista de cima, navegável e modificável. A referência de WorldBox é o gênero sandbox divino e a vida emergente — não copiar seus assets, mapas, interface, conteúdo, fórmulas específicas ou jogo.
- **Horizonte futuro: universo procedural.** A referência de No Man's Sky é a variedade, escala e descoberta de mundos gerados sob demanda. GENESIS continuará um sandbox de observação e intervenção em pixel art, não um jogo de exploração em primeira pessoa, sobrevivência ou voo obrigatório. Seu universo, regras e estética serão originais.
- A existência de uma camada superior não substitui a inferior. O planeta visto do espaço e sua superfície são apresentações do mesmo corpo e do mesmo estado autoritativo. A simulação não começa quando se entra no mapa e não desaparece ao sair.
- Não há objetivo de vitória ou derrota obrigatório, missões roteirizadas, construção manual obrigatória ou minijogos desconectados por era. A intervenção é opcional; a vida, economia e sociedades agem por iniciativa própria.

## 2. Vertical slice da superfície (GEN-SURF-001/002)
1. Selecionar a Terra na órbita, aproximar ou acionar uma entrada clara para a superfície. Retornar à órbita sem perder tempo, vida, eventos, seleção ou mudanças da superfície. Não confundir entrar/sair com reiniciar o mundo.
2. Mapa pixelado original com oceanos, terra, relevo/altitude, água e biomas básicos identificáveis. Começar por uma grade limitada determinística; evoluir para regiões contíguas. A GEN-SURF-002 definiu a grade e a projeção descritas abaixo. A apresentação deve privilegiar legibilidade, pixels nítidos e zoom/pan fluentes.
3. Identidade espacial estável: bodyId, regionId/chunk e coordenada local; um tile representa uma unidade de solo/água e dados ambientais, não só sua cor. Definir limites, vizinhança, unidades e escala de amostragem. Geração independente da ordem em que as regiões são visitadas.
4. Reutilizar o relógio global, a faísca e a cobertura de plâncton existentes. Inicialmente refletir a cobertura planetária no mapa por uma regra documentada; depois migrar para um modelo espacial conservando o estado e sem criar um segundo relógio/vida duplicada. Impactos continuam ocorrendo fora da câmera.
5. Evoluir o clima global já planejado (GEN-CLIM-001/002) e propagá-lo em regiões: insolação, temperatura, altitude, umidade, água líquida, gelo, biomas, flora, recursos, crateras e recuperação. Congelamento/degelo, aquecimento, desastres e, mais tarde, geologia/vulcanismo têm efeitos reais na habitabilidade. A Terra do espaço deve refletir agregados do mapa quando este for autoritativo.
6. Ferramentas futuras: inspeção de tile, moldar relevo, criar água/biomas, semear vida, editar regras, desastres e observar/selecionar seres. Introduzir uma ferramenta por vez. A Lua e demais planetas receberão superfícies/ambientes próprios usando os contratos validados na Terra, não uma implementação paralela.

Primeiro aceite: mesma seed e mesmos comandos geram o mesmo mapa; zoom/pan, entrada/saída, pausa, tempo, faísca e reinício conservam o comportamento da Alpha; sem população fictícia, sem cidades, naves ou outro sistema. Em etapas ambientais, mudanças na superfície e na órbita são coerentes e reproduzíveis.

### Protótipo GEN-SURF-001

Protótipo histórico de `develop/gen-surf-001`, anterior à Alpha 0.1.3.

- A grade plana cobre o hemisfério visível estilizado. O centro de cada célula amostra longitude e latitude normalizadas em unidades de π entre −0,5 e 0,5. A função de costa da órbita usa a semente 17. Um ruído mais fino detalha as margens no mapa. O gelo decorativo da esfera fica fora desse modelo. Sem escala em quilômetros nem reprodução dos continentes reais.
- A grade de 320 × 192 cabe em 61.440 bytes de dados de terreno. No corpo `earth`, o índice é `y * 320 + x`, com origem no canto superior esquerdo, x para a direita e y para baixo. Em `Uint8Array`, 0 é água e 1 é terra. Os limites são fechados. O sombreamento das costas usa os oito vizinhos disponíveis. As cores de praia e profundidade são visuais.
- A primeira entrada gera a grade e dois mapas de cores em memória. O mapa estático pode ser reutilizado no reinício com a mesma semente. A câmera local conserva o enquadramento ao sair e volta ao centro no reinício. O mapa redesenha quando a câmera, janela, porcentagem de plâncton, poeira ou última colisão mudam.
- A mistura entre as paletas de água usa a cobertura global truncada em pontos percentuais, igual à indicação no painel. A terra conserva a cor. A poeira afeta toda a vista. As três marcas recentes vêm de `state.sky.worlds.earth.marks` e usam a projeção inversa das coordenadas do disco. Há uma marca visual distinta para água e solo. A apresentação não altera o terreno nem cria vida, eventos ou tempo locais.

### GEN-SURF-002 — Terra global

O responsável aprovou a direção híbrida. A implementação de `develop/gen-surf-002`, integrada na Alpha 0.1.3, substituiu a grade experimental anterior. O desenho global é original, com contornos simplificados escritos diretamente em pares de longitude e latitude e linhas de referência para cordilheiras. Não usamos mapas, serviços ou dados externos.

#### Geografia e geração

- A configuração `geo` reúne parâmetros da geração v2, semente 17, dimensões 1024 × 512, região de 128, chunk de 32, zoom de 1× a 24× e meridiano central da esfera em 10° L. A grade aceita dimensões 2:1 com altura múltipla de 64 e da região. A resolução é parte da identidade da geração.
- O preenchimento por linhas de varredura combina polígonos de terra e recorta mares interiores. O cálculo de distância aproximada à costa trata as colunas extremas como vizinhas. O gerador local usa a semente em quatro campos interpolados, com períodos de 64, 16, 4 e 2 células. A última amostra da malha de ruído em cada linha repete a primeira para manter a continuidade horizontal. As latitudes extremas não são vizinhas.
- O campo de distância com ruído perturba costas, ilhas e baías. A profundidade cresce com a distância da costa, com variações regionais. Em terra, a altura combina a distância ao litoral, a variação regional e a proximidade às linhas das cordilheiras. O relevo altera o sombreamento conforme as células ao norte e oeste.
- `planetMap` contém os dados estáticos de todas as 524.288 células. A grade é gerada uma vez na abertura e reutilizada no reinício. A geração independente da câmera evita reconstruir terreno ao navegar e permite que a esfera já use os mesmos dados no primeiro quadro.

#### Convenções de dados

`height` é um Int16Array com uma unidade relativa inteira por célula, limitada a −1000…1000. A unidade é estilizada, sem equivalência em metros. Zero é nível do mar e pertence à praia. Valores negativos representam água, com profundidade igual ao módulo. `cells` e `biome` são Uint8Array separados.

| ID | Terreno | Elevação em u |
|---:|---|---:|
| 0 | Oceano profundo | −1000 a −236 |
| 1 | Oceano raso | −235 a −46 |
| 2 | Água costeira | −45 a −1 |
| 3 | Praia | 0 a 11 |
| 4 | Planície | 12 a 119 |
| 5 | Colina | 120 a 244 |
| 6 | Planalto | 245 a 419 |
| 7 | Montanha | 420 a 1000 |

Os ambientes potenciais são tropical (0), temperado (1), árido (2), frio (3), polar (4) e alpino (5). A regra usa latitude absoluta perturbada, elevação e ruído regional. Prioriza polos e grandes elevações. A aridez só é atribuída em terra. Tons claros nas regiões polares e cumeadas representam classificação estática. Na GEN-SURF-002 ainda não havia clima dinâmico.

#### Endereços e visualizações

- Origem a noroeste. X cresce para leste e volta ao início após 180°. Y cresce para sul e fica entre as linhas 0 e 511. A projeção equiretangular amostra o centro da célula e exagera áreas nas altas latitudes. Não mede distâncias geodésicas.
- O índice estável dentro de `earth`, versão e resolução é `y * largura + x`. `indexAt` normaliza a grade e `geoIndex` converte graus. `locate(i)` devolve coordenadas centrais, região e chunk com IDs em ordem de linha e coordenadas locais u,v. `block(id, geo.region)` ou `block(id, geo.chunk)` retorna origem, tamanho e `at(u,v)`, que valida e devolve o índice para consultar os três arrays.
- 32 regiões de 128 × 128, cada uma com 4 × 4 chunks de 32 × 32, totalizando 512 chunks. Cada chunk abrange 4 KiB de dados úteis. A granularidade de 32 permite consultar uma área quatro vezes menor que um chunk de 64 sem criar objetos ou atualizar blocos por quadro. O armazenamento é global e os blocos são calculados sob demanda.
- Para o disco orbital, X aponta para a direita e Y para baixo. Em coordenadas de raio unitário, z = √max(0, 1 − x² − y²). A longitude é 10° + atan2(x,z) e a latitude é −asin(y), com ângulos convertidos em graus. `diskIndex` amostra a mesma célula para o sprite e para as posições normalizadas das marcas de impacto, inclusive chuvas. A esfera tem orientação fixa. A retenção permanece em três impactos por planeta, sem deformação dos dados.
- Na primeira entrada, `buildAtlas` produz duas texturas RGBA com o mesmo relevo. A cobertura global do plâncton interpola as cores da água, preservando profundidade e terra. O minimapa e a superfície desenham essas texturas em escalas diferentes. O retângulo da câmera se divide ao cruzar o antimeridiano. `screenIndex` usa o enquadramento arredondado do Canvas para inspecionar a célula sob o cursor.
- A separação entre o desenho e a simulação preserva o relógio, a faísca, o histórico e as regras de poeira e recuperação. A GEN-CLIM-001 mantém essas regras. Ecologia regional, deformação permanente e salvamentos dependem de marcos posteriores.

### GEN-CLIM-001 — clima em revisão

- A cada célula corresponde uma temperatura de referência em meios graus Celsius. A base de 28 °C no equador diminui em 43 vezes o quadrado do seno da latitude. Somam-se uma variação regional de até ±4 °C com semente geográfica + 516 e uma correção de −0,024 °C por unidade de altitude ou +0,003 °C por unidade de profundidade. Esses valores são escolhas de jogo.
- O relógio inteiro fornece a fase de um ciclo de seis milhões de anos. Para o seno da fase `s`, a anomalia natural é `−12s − 4s²` em °C. A poeira terrestre subtrai mais `P/5` até se dissipar. A soma das anomalias é arredondada ao meio grau antes de ser aplicada à grade. O indicador Δ do painel de impacto continua seguindo a regra original de arredondamento para cima em módulo.
- Uma célula oceânica congela a 0 °C ou menos e volta ao estado líquido acima disso. A altitude e o ambiente potencial permanecem intactos. O gelo marinho cobre visualmente o plâncton. Continentes não ganham gelo marinho. Sem inércia térmica, espessura, salinidade, circulação, mudança do nível do mar ou efeitos biológicos adicionais.
- A média global inclui solo e oceanos. Os percentuais de fase usam apenas o oceano. Cada célula pesa pelo cosseno da latitude central. Um histograma cumulativo fornece a área congelada sem percorrer o planeta a cada avanço. A máscara do mapa é recalculada quando muda a anomalia e o mapa está visível. A esfera consulta o mesmo limiar. A câmera não interfere no clima.

## 3. Vida emergente: de baixo para cima
O estudo fornecido pelo responsável sugere uma cadeia causal a adaptar, não copiar integralmente:

| Camada | Plano original do GENESIS |
| --- | --- |
| Ambiente | Água, temperatura, energia, biomas, solo, nutrientes e recursos regeneráveis definem a capacidade de sustentar vida. Fogo, impactos e alterações ambientais geram efeitos persistentes. |
| Biologia | Plâncton como origem inicial já existente; posteriormente organismos simples, flora e fauna, dieta, energia, fome, metabolismo, reprodução, herança, mutação, envelhecimento e morte. Populações se adaptam, competem, migram, evoluem, podem se extinguir. |
| Cognição | Capacidades de aprendizagem, memória, emoção/afinidade, planejamento e comunicação emergem progressivamente de características herdáveis e desenvolvimento. Não vincular progresso a um único artefato ou espécie. |
| Agente | Ações possíveis dependem de necessidades, ambiente e capacidades: alimentar-se, fugir, procurar parceiros, comunicar, cooperar, trabalhar, descobrir e criar. Decisões individuais ponderadas, prioridades de sobrevivência e variação probabilística; não rotinas cosméticas. |
| Sociedade | A partir de indivíduos surgem famílias, linhagens, grupos, assentamentos, especializações, culturas, idiomas, crenças, instituições, fronteiras, nações, alianças, conflitos, migrações e história. Entidades coletivas inspecionáveis, não scripts de aparecimento de cidades. |
| Conhecimento | Ideias e descobertas difundem-se com interação local, ensino, registros/livros e futuras redes. Capacidade de inovar depende de necessidades, energia, matérias-primas, ferramentas, conhecimento, cooperação e custos. |

### Marcos a validar separadamente
- **GEN-LIFE-001:** conectar a faísca e os plânctons ao ecossistema de superfície; distinguir origem da vida, visualização e abundância. Sem agentes avançados inicialmente.
- **GEN-LIFE-002:** primeiro ecossistema com plantas/organismos e fauna simples; genoma compacto (candidatos: tamanho, velocidade, dieta, adaptação térmica, fertilidade e longevidade), energia, decisões, reprodução hereditária, mutação, mortalidade gradual e cadeias alimentares. Começar pequeno, prever seleção e especialização emergentes; não simular química molecular como pré-requisito.
- **GEN-COG-001:** cognição, relações, aprendizado, memória, comunicação e ferramentas simples; verificar que capacidades têm efeito nas ações e cooperação.
- **GEN-SOC-001:** primeiros humanos/seres inteligentes, famílias e aldeias; construir, produzir e expandir por necessidades e recursos; genealogias, profissões, culturas, idiomas, crenças, instituições e conflitos gradualmente conforme marcos separados.
- **GEN-TECH-001:** evolução contínua de tribos, agricultura/metalurgia, organização de sociedades até indústria e modernidade. Não trocar o motor subjacente para cada era.
- **GEN-TECH-002:** regimes energéticos/informacionais avançados, futuro tecnológico, vida sintética, bioengenharia, cibernética, terraformação e colônias do Sistema Solar. Não prometer todas essas ideias em uma versão; cada capacidade será uma tarefa específica.

## 4. Evolução tecnológica aberta
O objetivo distintivo é observar a mesma civilização avançar organicamente muito além da antiguidade/medievo, sem uma era final obrigatória. Exemplos de regimes, não uma lista rígida de desbloqueios:

| Regime | Capacidades ilustrativas | Feedback na simulação |
| --- | --- | --- |
| Pré-civilizacional/tribal | Adaptação, coleta, ferramentas, grupos | Sobrevivência, pressão ecológica, aprendizagem |
| Agrário/antigo/medieval | Agricultura, metalurgia, aldeias, rotas, armazenamento | Crescimento, comércio, organização e conflitos |
| Industrial | Máquinas, carvão, fábricas, ferrovias e logística | Produtividade, consumo de recursos, poluição |
| Moderno/digital | Eletricidade, transportes, medicina, indústria global, redes | Demografia, difusão de conhecimento, clima, desigualdade |
| Futuro e pós-biológico | Energia avançada, engenharia genética, IA/vida sintética, infraestrutura orbital | Transformação ambiental, novas formas de vida, colonização, novos riscos |

- Conhecimento como capacidades combináveis com pré-requisitos verificáveis, custo de pesquisa/produção, materiais, energia e efeitos causais. Gerar candidatos, validar, deduplicar, limitar complexidade e registrar origem; não fabricar nomes procedurais sem mecânica real.
- Sociedades podem divergir, estagnar, prosperar, entrar em colapso, regredir e se reorganizar sobre ruínas. Crises naturais e antropogênicas, escassez, poluição, degradação do solo, doenças e conflitos abstratos deixam efeitos históricos.
- Comércio entre sociedades com estoques, produção e rotas; difusão de informação desacoplada da circulação de mercadorias. Cada regime agrega novas possibilidades, não reinicia a civilização nem requer um clique para avançar.
- Futuras leis do mundo: ajustar desastres, taxas de mutação, teto tecnológico opcional, intervenção biológica e ambiental; inspeção de indivíduos, linhagens e grupos; favoritos persistentes e histórico de causas. Sem limite artificial obrigatório, respeitando orçamento real de CPU/RAM e regras existentes.

## 5. Engenharia compatível com Electron/Canvas
- Manter HTML único e JavaScript/Electron atuais. Separar responsabilidades dentro dele (estado autoritativo, comandos, relógio, regras, scheduler, renderização, UI); avaliar ADR se houver necessidade comprovada de separar arquivos, usar workers, WebGL/WASM ou outra stack. Não migrar automaticamente.
- Organizar tiles/chunks/regiões por índices compactos. Começar com arrays tipados adequados e geração por seed; estudar SoA/ECS, slots reutilizáveis e pools para agentes em grande escala, sem alocação desnecessária por frame. Zonas de 8×8 e chunks de 16×16 ou 32×32 são candidatos do estudo, não tamanhos aprovados.
- Separar renderização de ticks ambientais, biológicos, de decisões e macroeconômicos. Cadências escalonadas e budgets; ticks finitos, ordenados e independentes do FPS; progresso não depende de câmera. A aceleração extrema existente requer regras de agregação por intervalo: não iterar um milhão de anos ou todos os indivíduos a cada segundo. Definir como processos rápidos e escalas geológicas convivem, sem alterar as velocidades atuais sem aprovação.
- Utility AI orientada a dados: pré-condições, pontuações normalizadas, necessidades, prioridades e seleção probabilística (Softmax ou alternativa medida). Affordances descrevem o que um terreno/estrutura permite fazer; novos conhecimentos acrescentam ações, não reescrevem toda a IA. Usar RNG determinístico; registrar razões de decisões amostradas.
- Primeiro navegação simples em grade. Se perfilamento justificar, pathfinding hierárquico HPA* e campos de fluxo em cache para grupos com destinos comuns. Invalidar rotas afetadas por mudanças de terreno.
- LOD de simulação: agentes individuais em áreas detalhadas; populações/coortes agregadas em áreas distantes ou intervalos enormes, preservando IDs importantes, linhagens selecionadas, recursos, história e contagens. Reconciliação explícita, sem ressuscitar entidades ou alterar resultados só pela câmera. Não prometer equivalência exata entre granularidades antes de definir tolerâncias.
- LLM por cidadão não é arquitetura de tempo real. Eventual geração de crônicas/textos opcionais, fora do loop autoritativo, somente se solicitada.
- Metas de performance são hipóteses de benchmark, não fatos: medir 500, 5.000 e 20.000 indivíduos, frame time, ticks, heap e custo por região em ambiente conhecido; almejar fluidez (60 FPS quando viável) sem exigir resultados antes de medir. Prototipar limites práticos e adaptar representação.

## 6. Universo procedural — horizonte deliberadamente adiado
A estrutura conceitual é universo → galáxia → região estelar → sistema → estrela/corpos → planeta → região/chunk → tile/agente. Primeiro provar a Terra e o Sistema Solar; não gerar galáxias, sistemas extras nem viagem interestelar na Alpha atual.

Para o dia em que a expansão for autorizada:
- Semente raiz versionada, identificadores estáveis derivados de caminhos hierárquicos e seeds locais por domínio (estrela, sistema, corpo, terreno, vida, eventos). Gerar objetos necessários à escala observada sem materializar todo o universo. Mesma seed + versão do gerador + comandos = base reproduzível; a ordem das visitas não deve alterar a geografia.
- Gerar variedade com restrições e coerência: tipos de estrelas, órbitas, composição, atmosferas, temperatura, terrenos e recursos; possibilidades diferentes de vida e civilizações. Não copiar planetas/assets de outros jogos nem alegar realismo científico não validado.
- Distâncias e precisão em referenciais locais, coordenadas hierárquicas; avaliar deslocamento de origem e níveis de detalhe. Streaming/carregamento preguiçoso de regiões e descarte de caches, respeitando limites de RAM/CPU.
- Persistência por seed, versão das regras e deltas do jogador/simulação, snapshots e histórico seletivos; migrações versionadas. Regiões não observadas evoluem por modelos agregados/eventos e relógio comum; recarregar recupera consequências, não gera tudo de novo de modo divergente.
- Primeiro um sistema vizinho de teste, depois múltiplos sistemas próximos, regiões da galáxia e somente depois outras galáxias. Exploração, civilizações alienígenas, criação/modificação de mundos, colonização, comunicação/diplomacia interestelar, megaconstruções e arqueologia cósmica são marcos futuros independentes. Escala praticamente ilimitada é objetivo de design, não promessa de infinito computacional.

## 7. Teste do mundo vivo (aplicar conforme a fase)
- **Persistência de escala:** ver a Terra do espaço, entrar, modificar no marco autorizado, voltar e entrar novamente; verificar identidade, representação coerente, relógio e efeitos.
- **Autonomia:** sem intervenção, vida usa recursos, reproduz, compete e muda; na fase social, assentamentos, especialização e descobertas surgem sem roteiro obrigatório. Não exigir guerras ou um único resultado de toda seed.
- **Causalidade biológica:** modificar característica/adaptação e testar em sementes controladas efeitos no território, aptidão, sobrevivência ou cooperação.
- **Cicatriz histórica:** alterações ambientais e crises deixam consequências mensuráveis após recuperação, migração ou gerações; histórico explica causas.
- **Individualidade:** no marco de agentes, selecionar indivíduo, inspecionar necessidades, capacidades e linhagem, registrar razão da ação; preservar favoritos quando houver agregação.
- **Continuidade tecnológica:** mesmo mundo, relógio, motor e entidades de uma era a outra; descobertas alteram produção, transporte, energia ou sobrevivência, não apenas sprite.
- **Desempenho e determinismo:** medir carga em etapas; testar seeds, resets, saltos de tempo, câmera, LOD, invariantes, round-trip/migração de saves e regressões da Alpha. Definir hardware e orçamento antes de prometer escala.

## 8. Materiais de estudo e decisões abertas
- Material efetivamente recebido: “Anatomia de WorldBox e Arquitetura de Vida Emergente: Dos Primeiros Humanos ao Futuro Tecnológico”, fornecido pelo responsável em Texto colado.txt. Este plano registra a síntese de ideias arquiteturais e de design para GENESIS, não confirma detalhes internos, versões, métricas ou alegações externas do dossiê.
- A segunda referência (universo procedural inspirado em No Man's Sky) foi indicada pelo responsável, mas o segundo material de estudo não estava no anexo recebido. Acrescentar sua síntese quando fornecido, mantendo o universo no horizonte futuro.
- Permanecem em aberto a aprovação visual da geografia, parâmetros biológicos, intervalos ambientais, estratégia de LOD e critérios de desempenho. Nenhuma alteração de motor, gameplay, versão ou release é autorizada por este planejamento.
