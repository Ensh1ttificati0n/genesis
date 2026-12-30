# GENESIS — Planejamento vivo

> Fonte detalhada das ideias aprovadas e propostas. 2026-12-30. Não é uma lista de recursos já implementados. Começar cada sessão lendo index.html (comentário inicial), GPT.md e este documento, depois CONTEXT.md e o item pertinente do ROADMAP.md.

## 1. Visão a longo prazo
GENESIS é um sandbox espacial desktop em pixel art, original, no qual o universo vive e muda sem depender de ações do jogador. Explorar, inspecionar, observar e intervir: da estrela e dos planetas até os ecossistemas, indivíduos, civilizações, sistemas vizinhos, galáxias e universo. A história é emergente, não uma sequência fixa de fases. Civilizações podem se desenvolver, adaptar, regredir, colapsar, ocupar outros planetas e eventualmente realizar descobertas e engenharia cósmicas.

A evolução deve ser aberta, sem uma última tecnologia pré-programada. Conhecimento e capacidades se combinam sob requisitos, materiais, necessidades, custos e efeitos reais no jogo; evitar apenas nomes e bônus procedurais. Não prometer infinitude de CPU/memória: gerar regiões e conhecimento sob demanda, manter orçamentos, verificação e histórico suficiente para continuar consistentemente por períodos arbitrariamente longos dentro dos limites práticos.

## 2. Baseline atual — Alpha 0.1.0
Implementado no protótipo, sem expandir o escopo:
- Electron desktop; launcher, atualização por GitHub Releases e configuração de build Windows x64.
- HTML único autocontido (JavaScript, CSS, Canvas), sprites planetários 64×64 originais, projeção orbital em 3D com apresentação pixelada.
- Sol e 8 planetas: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno; Terra é o único habitável nesta Alpha.
- Câmera orbital, seleção e zoom profundo; visão geral.
- Tempo: pausa, 1, 100, 10 mil, 100 mil e 1 milhão de anos/segundo; relógio continua sem final de jogo fixo. Órbitas visuais estilizadas, separadas do relógio de evolução.
- Faísca de vida na Terra; a água fica progressivamente verde por representação de plânctons em aproximadamente 5 milhões de anos simulados.
- Testes estruturais e de lógica. Verificação em Chromium real; interface do launcher com IPC simulado. Empacotamento Linux validado; instalador NSIS Windows e atualização entre releases reais ainda não validados localmente.
- Sem Lua, climática dinâmica, propriedades físicas completas, meteoros, eventos naturais, civilizações, cidades, naves, galáxias extras, salvamentos ou reset de simulação. O botão Visão geral reseta apenas a câmera.

## 3. Próximo passo — tempo contínuo e reset
Solicitação do responsável: conservar a aceleração temporal interessante da Alpha, permitir reset ali no controle temporal e continuar evoluindo indefinidamente. A evolução deve provocar mudanças no Sistema Solar e não se limitar à barra de plânctons.

### Proposta de comportamento (confirmar na próxima implementação)
- Manter pausa e todas as velocidades existentes, inclusive 1.000.000 anos/s; não alterar a mecânica da faísca sem autorização.
- Adicionar reset acessível no mesmo painel temporal. Determinar se o usuário quer reiniciar toda a simulação ou zerar apenas a contagem exibida; não confundir os dois.
- Opção proposta: **Reiniciar simulação** reinicia o estado inicial (ano 0, órbitas, água/vida e eventos), com confirmação se houver progresso a perder; mesma seed recomeça o mesmo universo. Um reset de contador meramente visual, se desejado, usa uma origem de exibição que não apaga idade real nem eventos e clima.
- A simulação continua sem limite artificial de eras. Prevenir overflow, incrementos perdidos e perda de precisão quando o relógio fica enorme (avaliar inteiro/épocas e offsets). O limite de velocidade permanece o da Alpha até autorização para mudá-lo.
- Separar avanço lógico de animação: não executar um loop por ano a 1M anos/s. Passos/intervalos ou scheduler de eventos, com regras explícitas e sem omitir fenômenos cruzados entre dois frames. Definir como a simulação trata pausas, quedas de FPS e reativação após inatividade.
- Aceite: reset verificável; pause/continue; faísca e cores existentes intactas; avanço em diferentes velocidades; cenários longos e comparações repetíveis sem travamento. Registrar métricas de tempo, memória e eventuais limites.

## 4. Fenômenos naturais e evolução planetária (planejados)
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
