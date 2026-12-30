# GENESIS — Planejamento vivo

> Fonte detalhada das ideias aprovadas e propostas. 2026-12-30. Não é uma lista de recursos já implementados. Começar cada sessão lendo index.html (comentário inicial), GPT.md e este documento, depois CONTEXT.md e o item pertinente do ROADMAP.md.

## 1. Visão a longo prazo
GENESIS é um sandbox espacial desktop em pixel art, original, no qual o universo vive e muda sem depender de ações do jogador. Explorar, inspecionar, observar e intervir: da estrela e dos planetas até os ecossistemas, indivíduos, civilizações, sistemas vizinhos, galáxias e universo. A história é emergente, não uma sequência fixa de fases. Civilizações podem se desenvolver, adaptar, regredir, colapsar, ocupar outros planetas e eventualmente realizar descobertas e engenharia cósmicas.

A evolução deve ser aberta, sem uma última tecnologia pré-programada. Conhecimento e capacidades se combinam sob requisitos, materiais, necessidades, custos e efeitos reais no jogo; evitar apenas nomes e bônus procedurais. Não prometer infinitude de CPU/memória: gerar regiões e conhecimento sob demanda, manter orçamentos, verificação e histórico suficiente para continuar consistentemente por períodos arbitrariamente longos dentro dos limites práticos.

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
- Conservar as seis posições do controle de velocidade. O relógio e a idade desde a faísca continuam após a colonização dos oceanos. O marco de 100% encerra só a progressão visual do plâncton.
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

## 5. Ordem de expansão
1. Alpha atual: Sistema Solar navegável, Terra e faísca.
2. Controle temporal contínuo, reset e validações; primeira estrutura de eventos e impactos simples.
3. Planetas dinâmicos: clima, eras glaciais, recuperação, efeitos de processos naturais; posteriormente geologia e Lua.
4. Origem e complexificação da vida, genética, seleção, reprodução, ecossistemas e cadeias alimentares.
5. Civilizações autônomas: indivíduos, famílias, tribos, cidades, cultura, economia, instituições, relações e conflito abstrato; evolução tecnológica irregular e sem final fixo.
6. Terraformação, poderes divinos, observação e história persistente; exploração/colonização de outros planetas e luas.
7. Estrelas próximas, sistemas procedurais, civilizações de outros mundos, diplomacia e expansão interestelar.
8. Via Láctea, megaconstruções, arqueologia de espécies extintas, galáxias e universo. Multiverso/linhas temporais alternativas é ideia posterior, não compromisso.

## 6. Escalabilidade e precisão a longo prazo
- Arquitetura atual obrigatória: Electron + Canvas + HTML/CSS/JS embutidos em index.html; package.json controla versões; launcher isolado via preload de IPC. Não retornar a Godot sem decisão explícita.
- Dentro do HTML: organizar estado, relógio, atualização de regras, funções de renderização e UI em seções/funções independentes, testáveis. Quando o usuário autorizar modularização maior, registrar ADR antes de alterar a estrutura.
- Evitar atualização de cada indivíduo/ano de universo global por frame; regiões ativas em alta resolução, regiões distantes com modelos agregados e eventos. Geração determinística por seed, IDs estáveis e dados sob demanda.
- Usar lotes, estruturas compactas, índices espaciais, budgets de simulação e benchmarks, quando necessários. Usar workers apenas após medir e validar determinismo/estado. Separar unidades de simulação e escala visual; no futuro, referenciais hierárquicos.
- Salvamentos versionados com seed, estado, relógio e versão de regras; migrações verificadas e recuperação sem apagar dados incompatíveis.
- Evolução procedural de conhecimento por capacidades com requisitos, custos e efeitos no estado; combinar e deduplicar descobertas, sem uma lista finita de últimas tecnologias. Medir limites de CPU/memória e evitar conteúdo procedural inútil.
- Testes: mudanças focadas, seed repetível, invariantes ambientais, pause/reset, eventos cruzados no tempo, evolução individual versus agregada, snapshots, regressão, carga e smoke test de interface.

## 7. Regras de retomada e atualização
- Fonte de verdade: branch main e arquivos registrados. Não confiar em lembranças incompletas; começar lendo memória integralmente, este plano e estado atual.
- Atualizar o planejamento quando o responsável traz ideias, mas não implementar recursos futuros automaticamente. Cada item de roadmap tem status e critérios.
- Antes de escrever, conferir branch/HEAD, versão e mudanças existentes. Selecionar escopo explícito, preservar mecânicas funcionando, evitar mudanças cosméticas/não solicitadas.
- Toda alteração real de gameplay passa por testes. Uma alteração apenas documental não aumenta package.json nem inventa uma release. Para nova versão, sincronizar package.json, package-lock.json, memória do HTML, GPT.md, novidades.txt e banner do jogo; checar o diff.
- Conservar documentação concisa; não duplicar tudo em todos os arquivos. Preservar decisões antigas em Git/ADRs. Registrar fatos, próximos passos, bloqueios e resultados reais, sem alucinar.
- Fluxo manual continua válido; o responsável autorizou a sincronização desta entrega no GitHub. Não fazer novas escritas externas sem solicitação. Manter tokens fora de arquivos.
