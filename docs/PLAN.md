# GENESIS — Planejamento vivo

> Fonte detalhada das ideias aprovadas e propostas. 2026-12-31. Não é uma lista de recursos já implementados. Começar cada sessão lendo index.html (comentário inicial), GPT.md e este documento, depois CONTEXT.md e o item pertinente do ROADMAP.md.

## Alpha 0.1.5 — Atualização pública do launcher

Consultar a release pública ao abrir, sem conta ou token do jogador. Manter a confirmação para baixar e reiniciar. Conferir o caminho da 0.1.4 original e o ciclo completo iniciado pelo novo launcher sem credenciais. O jogo continua acessível se o GitHub estiver indisponível.

## Alpha 0.1.4 — Do Sistema Solar à primeira aldeia

Integração autorizada de `develop/gen-sim-001` em `00d3690` na main sobre `67c187e`. Clima, edição de órbitas, aldeias, planetas em WebGL2, câmera contínua, terreno detalhado e otimizações da simulação compõem a mesma entrega. Ver [histórico](../CHANGELOG.md) e [verificação](CONTEXT.md).

## GEN-SIM-001 — desempenho da simulação

Concluída e aprovada pelo proprietário em `develop/gen-sim-001`, a partir de `56003f7`. A simulação consulta os moradores por aldeia e usa rotas compactas. O desenho reaproveita os marcadores do minimapa e evita projetar pessoas e obras fora do intervalo vertical da câmera. O jogo mantém 500 vagas. As medições com 5.000 e 20.000 pessoas são testes de carga. Worker e aumento do limite dependem de avaliação posterior. Ver [medições e validação](CONTEXT.md#gen-sim-001--desempenho-da-simulação).

## GEN-GFX-002 — detalhes da superfície terrestre

Concluída e aprovada pelo proprietário em `develop/gen-gfx-002`, a partir da GEN-CAM-001 em `a731e6b`. A aproximação revela detalhes em pixel art, com relevo e solo por ambiente, vegetação nas posições dos recursos, faixas de profundidade, praias, espuma e gelo. A grade, as reservas da aldeia e o relógio foram preservados. Ver [implementação e validação](CONTEXT.md#gen-gfx-002--detalhes-da-superfície).

## GEN-CAM-001 — aproximação contínua da Terra

Concluída e aprovada pelo proprietário em `develop/gen-cam-001`, a partir da GEN-GFX-001 em `6b8766d`. A roda, os controles e os atalhos percorrem uma escala contínua do sistema até os habitantes. A câmera acompanha o ponto sob o cursor dentro dos limites da projeção. Durante a descida, a curvatura diminui e as células da mesma grade aparecem. Afastar inverte o percurso. A seleção de outros corpos, o minimapa, o arrasto, a aldeia, o relógio e a reserva Canvas foram preservados. Ver [validação e limites](CONTEXT.md#testes-da-câmera).

## GEN-GFX-001 — câmera e apresentação planetária

Concluída e aprovada pelo proprietário em `develop/gen-gfx-001`, a partir de `origin/develop/gen-civ-001` (ca08fca). O jogo permanece autocontido. Etapa integrada à Alpha 0.1.4.

- **1 · Controles** — Arrastar gira a câmera. **Mover planeta** inicia o posicionamento. Giro contínuo, limites verticais, inércia curta, zoom suave e Esc.
- **2 · Sobreposição e nitidez** — Margem de cinco unidades entre as faixas orbitais. Prévia com os nomes dos conflitos, foco protegido, rótulos sem sobreposição e resolução física da tela.
- **3A · Terra** — Anéis de Saturno e Urano considerados no espaçamento. Esfera WebGL2 ligada a `planetMap`, com iluminação solar, nuvens, gelo, plâncton e crateras.
- **3B · Sistema Solar** — Esferas WebGL2 para os demais planetas e o Sol, texturas procedurais 3D, rotação própria e anéis com sombras. Reserva Canvas para os nove corpos.

[Validação e custos de renderização](CONTEXT.md#desempenho-da-etapa-3b).

## GEN-CIV-001 — primeira aldeia viva

O proprietário autorizou antecipar a civilização na ordem proposta. Base de `develop/gen-civ-001` por merge de 67c187e em db5bb0f, sem rebase. Entregas locais em etapas verificadas.

- [x] 0. Consolidar a Alpha 0.1.3, sem mudar o jogo.
- [x] 1. Criar dez adultos em terra, simular necessidades e deslocamento por ticks inteiros, animar e inspecionar indivíduos. Com população, 0,1 a 1 ano/s. Tempo real fica para depois.
- [x] 2. Gerar recursos por semente, reservar alvos e transportar a produção até o armazém.
- [x] 3. Construir a aldeia, distribuir trabalho, herdar características e criar filhos.

[Parâmetros da aldeia](PLANETA_VIVO.md#primeira-aldeia-viva--parâmetros-da-gen-civ-001). A simulação dos habitantes não usa Worker nem aplica efeitos do clima e dos impactos às pessoas. A evolução do plâncton até os habitantes permanece adiada.

## 1. Visão corrigida: planeta vivo primeiro, universo depois
GENESIS é um sandbox espacial desktop original em pixel art. O jogo combina duas escalas contínuas do mesmo estado:
- **Sistema Solar → planeta Terra → superfície:** da câmera orbital existente, entrar em um mapa 2D visto de cima, de terreno, oceanos, biomas e recursos, inspirado conceitualmente no gênero sandbox divino de WorldBox. A vida deve existir de verdade na simulação, não só como alteração visual da esfera. Criar, observar, inspecionar e intervir opcionalmente; agentes e civilizações se desenvolvem autonomamente.
- **Universo procedural a longo prazo:** inspirado na amplitude e variedade de No Man's Sky, mas mantendo a identidade de sandbox e pixel art do GENESIS. Galáxias, estrelas, sistemas, planetas e regiões gerados deterministicamente sob demanda, com exploração de escalas hierárquicas e mundos persistentes. Não implementar fora do Sistema Solar agora.

O jogador não será obrigado a construir cidades manualmente ou trocar de minijogo por era. Geografia e clima condicionam biologia; herança, reprodução e seleção condicionam cognição e comportamento; indivíduos cooperam e originam famílias, sociedades, cultura, economia e tecnologia. Civilizações evoluem, adaptam-se, estagnam, regridem, colapsam e podem ocupar outros mundos. O planeta e a história permanecem quando o jogador troca de escala.

O diferencial é evolução aberta desde a faísca até o futuro tecnológico e pós-biológico, sem uma última tecnologia obrigatória. Conhecimento e capacidades combinam-se com requisitos, materiais, necessidades, energia, custos e efeitos reais; evitar apenas nomes e bônus procedurais. Não prometer infinitude de CPU/memória: gerar regiões e conhecimento sob demanda, manter orçamentos, verificação e história suficiente para continuar consistentemente dentro dos limites práticos.

O detalhamento desta direção, da arquitetura de vida emergente, do universo procedural adiado e dos critérios de validação está em [PLANETA_VIVO.md](PLANETA_VIVO.md). O estudo recebido de WorldBox foi sintetizado como referência conceitual, sem copiar conteúdo específico. O segundo material indicado ainda não foi recebido.

## 2. Base histórica — Alpha 0.1.0
Implementado no protótipo, sem expandir o escopo:
- Electron desktop; launcher, atualização por GitHub Releases e configuração de build Windows x64.
- HTML único autocontido (JavaScript, CSS, Canvas), sprites planetários 64×64 originais, projeção orbital em 3D com apresentação pixelada.
- Sol e 8 planetas: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno; Terra é o único habitável nesta Alpha.
- Câmera orbital, seleção e zoom profundo; visão geral.
- Tempo: pausa, 1, 100, 10 mil, 100 mil e 1 milhão de anos/segundo; relógio continua sem final de jogo fixo. Órbitas visuais estilizadas, separadas do relógio de evolução.
- Faísca de vida na Terra; a água fica progressivamente verde por representação de plânctons em aproximadamente 5 milhões de anos simulados.
- Testes estruturais e de lógica, execução em Chromium, instalação NSIS Windows x64 e abertura do jogo pelo launcher validados. Evidências de atualização em CONTEXT.md.
- Sem Lua, climática dinâmica, propriedades físicas completas, meteoros, eventos naturais, civilizações, cidades, naves, galáxias extras, salvamentos ou reset de simulação. O botão Visão geral reseta apenas a câmera.

## 3. Alpha 0.1.1 — tempo contínuo e reinício completo

- Decisão aprovada: **Reiniciar** no painel de tempo pede confirmação sempre. O diálogo congela a simulação. Cancelar ou Esc preserva o estado e a velocidade anterior, inclusive se já estava em pausa.
- Confirmar repõe o ano zero, a velocidade inicial de 1 ano/s, as órbitas originais, a câmera, a seleção e a Terra sem vida. A faísca volta a ficar disponível ao se aproximar da Terra. **Visão geral** continua limitada à câmera.
- Na Alpha 0.1.1 foram mantidas as seis posições do controle de velocidade. A regra planejada para mundos com população está na seção 5. O relógio e a idade desde a faísca continuam após a colonização dos oceanos. O marco de 100% encerra só a progressão visual do plâncton.
- Medir intervalos ativos com precisão de microssegundos e acumular milionésimos de ano em inteiros de precisão arbitrária. Avançar por intervalo mesmo com FPS baixo, sem iteração por ano. Separar a animação da câmera do tempo lógico. Suspender o avanço quando o documento estiver oculto, sem acumular tempo ao voltar.
- Validar reinícios sucessivos, cancelamento, pausa, velocidades, simulações longas, cores da Terra e a instalação sobre a versão publicada 0.1.0. Fenômenos ambientais continuam no escopo futuro.

## 4. Alpha 0.1.2 — fenômenos naturais

- GEN-NAT-001/002. Meteoros, chuvas de meteoros e asteroides atingem os oito planetas, inclusive longe da câmera. O gerador usa a semente 358 e sorteia a ordem dos oito alvos a cada 16 milhões de anos. Cada intervalo de 2 milhões recebe uma colisão e um aviso prévio. As frequências e grandezas são estilizadas para o jogo.
- Solos rochosos acumulam crateras. Poeira reduz a luz e resfria a superfície. Gigantes desenvolvem vórtices e aquecimento transitório. A intensidade E vai de 12 a 85 e determina a duração de 300.000 + 14.000 × E anos. A perturbação se dissipa linearmente antes do próximo evento. O painel mostra luz disponível e variação térmica em relação ao normal do corpo. Para uma perturbação residual P, a luz é 100 − P por cento e a variação é −P/5 °C nos rochosos e +P/4 °C nos gigantes, com magnitudes arredondadas para cima. Os três impactos mais recentes por corpo deixam marcas visíveis em mundos rochosos. O total por planeta permanece.
- A Terra perde E% da população de plâncton existente. Com luz disponível abaixo de 60% há dormência. De 60% até a dissipação da poeira, o crescimento é de 50% da taxa normal. O tempo de dormência é calculado pelo cruzamento desse limiar e os intervalos são integrados em inteiros. A idade desde a faísca continua. Não há extinção total nesta etapa.
- Registro dos 12 impactos mais recentes com data, alvo, intensidade e consequências. O registro suspende o tempo. Reiniciar limpa tudo e reproduz a sequência. Pausar não gera eventos.
- Saltos de muitas eras podem agregar ciclos inteiros. Para recompor os contadores, o histórico, as marcas e a vida, bastam os quatro ciclos completos anteriores e o atual. Há só um impacto terrestre por ciclo. Entre três impactos sucessivos, ao menos um intervalo supera os 6,5 milhões de anos necessários para recuperação completa. Assim o efeito da população de partida desaparece antes da janela do histórico.

### Expansões ambientais posteriores
O Sistema Solar deve apresentar acontecimentos autônomos e consequências observáveis conforme o tempo passa. Primeiro aprofundar Terra e os 8 planetas já existentes; acrescentar recursos gradualmente e somente mediante autorização.

| Grupo | Ideias propostas | Consequências simuladas esperadas |
| --- | --- | --- |
| Clima da Terra | Resfriamento, eras glaciais, congelamento dos oceanos, aquecimento e degelo; mudanças climáticas naturais | Mudança visível de gelo, temperatura, água líquida e habitabilidade; vida pode prosperar, diminuir, entrar em dormência ou desaparecer |
| Meteoros e asteroides | Impactos ocasionais, crateras, poeira e efeitos visuais graduados conforme a intensidade | Alterações ambientais, queda de temperatura/insolação ou aquecimento local; efeitos sobre ecossistemas; recuperação dependente das condições |
| Geologia | Vulcanismo, mudanças de relevo e atividade interna (depois da base ambiental) | Modificação de superfície, atmosfera, temperatura e recursos; nenhum modelo científico avançado prometido |
| Fenômenos estelares | Atividade do Sol, radiação, luminosidade e evolução estelar ao longo de eras | Mudanças nas condições de habitabilidade dos planetas, com eventos raros e consequências coerentes |
| Dinâmica do sistema | Perturbações orbitais, cometas, alterações planetárias, fenômenos no espaço | Posições e condições podem mudar; efeitos visíveis e persistentes quando as regras permitirem; evitar que toda mudança seja aleatória ou arbitrária |
| Biologia | Plânctons reagindo ao ambiente, adaptação, mutações, extinções e novos organismos (marcos futuros) | Evolução autônoma conduzida por ambiente/recursos, preservando a faísca como mecanismo do jogador |
| Outros planetas | Estado ambiental individual, atmosferas, gelo e recursos; possibilidade de terraformação em outra versão | Não tratar a Terra como único corpo que pode mudar; reutilizar tipos e regras sem hardcodes exclusivos |

### Regras de projeto dos fenômenos
- Cada ocorrência tem ID, tipo, seed/causa, corpo/região, início, duração, intensidade, efeitos e estado de resolução. Fenômenos são definidos como dados e regras, e terão identidade e ordem determinísticas onde viável.
- Eventos devem alterar o estado do mundo, não apenas gerar partículas ou texto. Ex.: Terra resfriada altera água líquida, cor, habitabilidade e evolução de plâncton.
- Intervalos de ocorrência e intensidade serão calibrados; não prometer realismo científico, nem confundir modelo estilizado com previsão real.
- Combinar probabilidades, condições ambientais e fases do sistema. Ex.: um impacto pode iniciar resfriamento, que pode afetar a vida. Não criar uma cadeia de eventos sem limitar seu custo.
- Scheduler baseado em anos simulados e seed, ordenação estável, processamento de eventos em intervalos atravessados. Ao acelerar, agregar ações repetitivas e reservar efeitos críticos; pausar não causa novos eventos.
- Registros com data e causas resumidas; começar com um registro simples de eventos recentes para inspeção, sem menu complexo. No futuro, histórico persistente e filtros.
- Separar simulação autoritativa e apresentação mesmo dentro do HTML único. Mudanças de estado existem fora da câmera; a câmera não ativa ou apaga ocorrências.
- Estados ambientais iniciais propostos: temperatura relativa, fração de gelo, fração de água líquida, atmosfera/insolação, habitabilidade e indicador de vida. Limitar domínios e documentar unidades/invariantes antes de implementar.
- Eliminar efeitos simultâneos incoerentes: definir ordem de aplicação, clamping, duração e recuperação. Guardar progresso de vida e condições de forma explícita; não pintar a água de verde se ela está congelada sem regra para isso.

## 5. Direção após a consolidação GEN-ARCH-000

### Decisões aprovadas e planejadas

- Priorizar o visual dos planetas, uma câmera contínua entre a órbita e a superfície e uma civilização com agentes individuais.
- A Terra será um mundo em miniatura. Cada célula da grade 1024 × 512 representa um tile, sem escala em quilômetros.
- O jogador criará os primeiros habitantes por poder divino. A evolução a partir do plâncton fica para uma etapa posterior.
- Com população, a velocidade máxima dependerá do que a simulação sustentar em benchmark. A regra substituirá as seis velocidades fixas e incluirá 0,1 ano/s e tempo real. A GEN-CIV-001 introduziu 0,1 ano/s, com teto de 1 ano/s enquanto houver pessoas. O benchmark do modelo consta no CONTEXT. Tempo real continua pendente.

### Propostas ainda sem aprovação

Avaliar simulação em Web Worker e arquivos-fonte modulares montados em `index.html`. A sequência original, antes da antecipação da GEN-CIV-001, era GEN-ARCH-001 → GEN-GFX-001 → GEN-CAM-001 → GEN-GFX-002 → GEN-SIM-001 → GEN-CIV. A GEN-GFX-001 substituiu o arrasto direto pela edição explícita da órbita. As texturas de Canvas são a reserva para WebGL2.

### Histórico e outros marcos por tema

A numeração abaixo reúne a base e as ideias de longo prazo. Não determina a ordem de execução.
1. **Concluído até Alpha 0.1.2:** Sistema Solar navegável, Sol + oito planetas, faísca, plânctons, relógio, reset e impactos naturais.
2. **Terra navegável na Alpha 0.1.3.** GEN-SURF-001 introduziu a superfície. GEN-SURF-002 implementou a [geografia híbrida global](PLANETA_VIVO.md#gen-surf-002--terra-global), com contornos reconhecíveis, detalhe procedural, elevação, ambientes iniciais e endereçamento espacial. A classificação ambiental é estática.
3. **GEN-CLIM-001 (Alpha 0.1.4):** temperatura dinâmica por latitude, relevo e variação regional. Aplicar ciclos naturais e o resfriamento temporário por impactos terrestres. Medir a área oceânica líquida e congelada e exibir as fases na órbita, superfície, minimapa e inspeção. Verificar degelo, pausa, reinício, tempo longo e independência da câmera. Reservar efeitos sobre o plâncton para GEN-CLIM-002. Geologia, Lua e fenômenos solares continuam separados.
4. **GEN-LIFE-001/002:** plâncton conectado à superfície; ecossistema com recursos, organismos, herança, metabolismo, reprodução, mutação, seleção, alimentação e morte. Não começar pela química detalhada nem por cidades.
5. **GEN-COG-001, GEN-SOC-001:** cognição, humanos/seres inteligentes, indivíduos, famílias, tribos e assentamentos autônomos, cultura, economia, línguas, crenças, instituições, história e conflito abstrato.
6. **GEN-TECH-001/002:** progresso tecnológico autônomo e aberto, da agricultura/metalurgia à indústria, modernidade e futuro tecnológico; mudanças na produção/energia/transportes, ecologia, comunicação, biologia e sociedade. Colapsos, regressões, reconstrução e divergências.
7. **GEN-SAVE-001** antes de exigir persistência entre sessões e expansão de grande escala; introduzir ferramentas de inspeção e intervenção/poderes divinos gradualmente, sem micromanagement obrigatório.
8. Outros mundos do Sistema Solar, Lua, terraformação, exploração/colonização e vida/civilizações em outros corpos, reutilizando o motor terrestre.
9. **GEN-COSMOS-001+ (adiado):** primeiro estrelas vizinhas e sistemas procedurais, depois regiões galácticas, Via Láctea, galáxias e universo; civilizações alienígenas, diplomacia, megaconstruções e arqueologia cósmica. Multiverso/linhas temporais alternativas continuam ideias posteriores, não compromisso.

As versões futuras são candidatas. Confirmar o próximo escopo antes de escrever código.

## 6. Escalabilidade e precisão a longo prazo
- Arquitetura atual obrigatória: Electron + Canvas + HTML/CSS/JS embutidos em index.html; package.json controla versões; launcher isolado via preload de IPC. Não retornar a Godot sem decisão explícita.
- Dentro do HTML: organizar estado, relógio, atualização de regras, funções de renderização e UI em seções/funções independentes, testáveis. Quando o usuário autorizar modularização maior, registrar ADR antes de alterar a estrutura.
- Evitar atualização de cada indivíduo/ano de universo global por frame; regiões ativas em alta resolução, regiões distantes com modelos agregados e eventos. Geração determinística por seed, IDs estáveis e dados sob demanda.
- Preparar o mapa terrestre como tiles/chunks/regiões com IDs e sementes estáveis; usar lotes, estruturas compactas (arrays tipados/SoA, ECS quando justificado), índices espaciais, budgets de simulação e benchmarks. Separar cadências visual, ambiental, biológica, cognitiva e macro; avaliar Utility AI, prioridades, navegação hierárquica e campos de fluxo apenas nos marcos que precisarem. Ver PLANETA_VIVO.md. Usar workers apenas após medir e validar determinismo/estado. Separar unidades de simulação e escala visual; no futuro, referenciais hierárquicos.
- Salvamentos versionados com seed, estado, relógio e versão de regras; migrações verificadas e recuperação sem apagar dados incompatíveis.
- Evolução procedural de conhecimento por capacidades com requisitos, custos e efeitos no estado; combinar e deduplicar descobertas, sem uma lista finita de últimas tecnologias. Medir limites de CPU/memória e evitar conteúdo procedural inútil.
- Testes: mudanças focadas, seed repetível, invariantes ambientais, pause/reset, eventos cruzados no tempo, evolução individual versus agregada, snapshots, regressão, carga e smoke test de interface.

## 7. Regras de retomada e atualização
- Fonte de verdade: branch main e arquivos registrados. Não confiar em lembranças incompletas; começar lendo memória integralmente, este plano e estado atual.
- Atualizar o planejamento quando o responsável traz ideias, mas não implementar recursos futuros automaticamente. Cada item de roadmap tem status e critérios.
- Antes de escrever, conferir branch/HEAD, versão e mudanças existentes. Selecionar escopo explícito, preservar mecânicas funcionando, evitar mudanças cosméticas/não solicitadas.
- Toda alteração real de gameplay passa por testes. Uma alteração apenas documental não aumenta package.json nem inventa uma release. Para nova versão, sincronizar package.json, package-lock.json, memória do HTML, GPT.md, novidades.txt e banner do jogo; checar o diff.
- Conservar documentação concisa; não duplicar tudo em todos os arquivos. Preservar decisões antigas em Git/ADRs. Registrar fatos, próximos passos, bloqueios e resultados reais, sem alucinar.
- Alpha 0.1.3 publicada com GEN-SURF-002. GEN-CLIM-001 consolidada em develop/gen-clim-001 (1b7885c). Manter tokens fora de arquivos.
- **GEN-ORBIT-001** implementada em `db5bb0f` na branch `develop/gen-orbit-001` do GitHub, integrada à Alpha 0.1.4. A GEN-ARCH-000 integra a base da Alpha 0.1.3 nessa branch localmente. GEN-CLIM-002 permanece pendente.
