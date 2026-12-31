# Roadmap ativo — Electron / GENESIS

Status: DONE = implementado/verificado no escopo indicado; TODO = planejado; BLOCKED = impedimento registrado. Versões futuras são candidatas; não prometer prazos nem incrementar versão só por planejar.

## v0.1.5 — Atualizações públicas

- [x] Remover a necessidade de login e token na consulta e no download pelo launcher.
- [x] Manter a confirmação de instalação, a opção de jogar offline e os testes do pacote.
- [x] Separar no GitHub Actions a migração da 0.1.4 e o teste de atualização iniciado pelo launcher público.

## v0.1.4 — Do Sistema Solar à primeira aldeia

- [x] Integrar a linha de `00d3690` com clima, órbitas, aldeias, planetas em 3D, câmera contínua, terreno detalhado e otimizações da simulação.
- [x] Manter o limite de 500 habitantes e o relógio de 100 ticks por ano. Os cenários maiores seguem restritos a testes.

## GEN-SIM-001 — desempenho da simulação em `develop/gen-sim-001`

- [x] Indexar os moradores por aldeia e compactar a navegação, preservando a ordem das decisões.
- [x] Comparar estados com a GEN-GFX-002 e medir o custo de simular 500, 5.000 e 20.000 pessoas em testes.
- [x] Testada e aprovada pelo proprietário. O limite jogável continua em 500. Uma capacidade maior depende de decisão posterior.

## GEN-GFX-002 — detalhes da superfície concluídos em `develop/gen-gfx-002`

- [x] Terreno, vegetação e água com detalhe progressivo em `develop/gen-gfx-002`. Ver `tests/surface-detail-visual.cjs`.
- [x] Testada e aprovada pelo proprietário.

## GEN-CAM-001 — câmera contínua concluída em `develop/gen-cam-001`

- [x] Zoom do Sistema Solar à superfície da Terra e volta, no mesmo canvas. Implementado em `develop/gen-cam-001` a partir de 6b8766d. Ver `tests/camera-visual.cjs`.
- [x] Testada e aprovada pelo proprietário.

## GEN-GFX-001 — concluída e aprovada em `develop/gen-gfx-001`

- [x] 1. Giro sobre qualquer corpo e reposicionamento exclusivo pelo botão **Mover planeta**. Aprovada pelo proprietário, commit 0e30df3.
- [x] 2. Faixas orbitais, bloqueios com nomes, oclusão, rótulos e resolução física. Aprovada pelo proprietário, commit 011314a.
- [x] Incluir os anéis de Saturno e Urano e testar os limites das faixas.
- [x] 3A. Terra em WebGL2 com alternativa Canvas. Aprovada pelo proprietário, commit c881184 com a correção dos anéis.
- [x] 3B. Renderização estendida aos demais planetas e ao Sol. Aprovada pelo proprietário. [Testes, limitações e medições](CONTEXT.md#desempenho-da-etapa-3b).

## GEN-CIV-001 — primeira aldeia viva

O proprietário autorizou antecipar a civilização na ordem proposta. Base de `develop/gen-civ-001` por merge de 67c187e em db5bb0f, sem rebase. Entregas locais em etapas verificadas.

- [x] 0. Consolidar a Alpha 0.1.3, sem mudar o jogo.
- [x] 1. Criar dez adultos em terra, simular necessidades e deslocamento por ticks inteiros, animar e inspecionar indivíduos. Com população, 0,1 a 1 ano/s. Tempo real fica para depois.
- [x] 2. Gerar recursos por semente, reservar alvos e transportar a produção até o armazém.
- [x] 3. Construir a aldeia, distribuir trabalho, herdar características e criar filhos.

As pessoas ainda não sofrem efeitos do clima ou de impactos. A evolução do plâncton até os habitantes permanece adiada.

## v0.1.0 — Alpha inicial
- [x] **GEN-ALPHA-001** — Sol e oito planetas, pixel art, câmera/zoom e seleção.
- [x] **GEN-ALPHA-002** — Terra habitável, faísca, plânctons e tempo até 1M anos/s.
- [x] **GEN-ALPHA-003** — Projeto Electron, launcher, fonte versionada e workflow de release.
- [x] **GEN-ALPHA-004** — Instalador Windows x64 e atualização entre duas releases oficiais pelo canal privado.
  - [x] Publicar instalador, mapa de blocos e latest.yml. Instalar em Windows x64, abrir o jogo sem token e testar atualização pelo feed privado com origem de teste 0.0.0 e destino publicado v0.1.0. [Teste no Windows](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52703889688/job/163110830200).
  - [x] [Teste de atualização 0.1.0 → 0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163117310516) aprovado com ambos os instaladores publicados.

## v0.1.1 — Tempo contínuo e reset
- [x] **GEN-TIME-001** — Reinício completo com confirmação no painel de tempo e preservação de estado ao cancelar.
  - Aceite: reset conforme decisão, pause/continue e faísca intactos; testes de antes/depois e confirmação se houver perda de estado.
- [x] **GEN-TIME-002** — Robustez do relógio em simulações longas e tempo acelerado: precisão, intervalos, limites de processamento e regressão.
  - Aceite: sem final artificial, sem loop por ano, testes de grandes períodos e resultados documentados.

## v0.1.2 — Fenômenos naturais e impactos
- [x] **GEN-NAT-001** — Modelo de eventos e scheduler por seed/tempo, registro simples.
  - Aceite: ocorrência reproduzível, nenhuma ocorrência enquanto pausado, eventos cruzados não perdidos.
- [x] **GEN-NAT-002** — Meteoros, chuvas de meteoros e asteroides com crateras, poeira, tempestades e perda de plâncton.
  - Aceite: impacto altera estado, duração/recuperação definidas, órbitas preservadas e recuperação do plâncton verificada.

## v0.1.3 — Terra navegável
- [x] **GEN-SURF-001** — Entrada/saída da superfície 2D da Terra a partir da órbita, mapa pixelado original e navegável com pan/zoom. Uma única simulação: estado da Terra, seleção, tempo, faísca, impactos e reinício preservados.
  - Protótipo em `develop/gen-surf-001` de 320 × 192 com minimapa e semente 17. Ver decisões em [PLANETA_VIVO.md](PLANETA_VIVO.md#protótipo-gen-surf-001) e testes em [CONTEXT.md](CONTEXT.md).
- [x] **GEN-SURF-002** — Geografia híbrida global, 1024 × 512 células, longitude circular, relevo, oito terrenos, seis ambientes estáticos e consultas por região e chunk. A esfera, os impactos, a superfície e o minimapa consultam a mesma grade.
  - Integrada de `develop/gen-surf-002` (cd03bec). Ver [decisões](PLANETA_VIVO.md#gen-surf-002--terra-global) e [validação](CONTEXT.md).

## Clima planetário
- [x] **GEN-CLIM-001** — Temperatura dinâmica, congelamento, água líquida e degelo. Commit `1b7885c` em `origin/develop/gen-clim-001`. A disponibilidade de água líquida é um indicador ambiental. Habitabilidade biológica e consequências sobre a vida aguardam outro marco.
- [ ] **GEN-CLIM-002** — Relação entre clima e plâncton (crescimento, estagnação, perda/dormência), impactos e recuperação.
  - Aceite: alterações visuais e de estado coerentes entre órbita e superfície, intervalos acelerados testados, eventos com consequências.

## Apresentação e movimento orbital
- [x] **GEN-ORBIT-001** — Implementada em [db5bb0f](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-orbit-001). A Alpha 0.1.4 inclui prévia de órbitas, pausa temporária, cancelamento, desfazer e reinício. O botão **Mover planeta** inicia a edição.

## Consolidação e próximos passos

- [x] **GEN-ARCH-000** — Merge local da base 0.1.3 de `origin/main` na branch de órbitas. Mantidos clima, movimentação e texturas. Nenhuma release foi gerada nessa etapa.

### Direções aprovadas e situação local
- [x] Priorizar o visual dos planetas, a câmera contínua e a civilização com agentes individuais.
- [x] Usar a Terra em miniatura, com um tile por célula da grade 1024 × 512, sem escala em km.
- [x] Criar os primeiros habitantes por poder divino. Adiar a evolução a partir do plâncton.
- [x] Com habitantes, aplicar pausa, 0,1 e 1 ano/s. Medir o custo dos ticks.
- [ ] Avaliar o tempo real e o limite sustentável incluindo renderização.

### Propostas ainda não aprovadas
- Simulação em Web Worker e fontes modulares montadas em `index.html`.
- Ordem sugerida antes da antecipação da GEN-CIV-001, de GEN-ARCH-001 → GEN-GFX-001 → GEN-CAM-001 → GEN-GFX-002 → GEN-SIM-001 → GEN-CIV.
- Reutilização das texturas em outras etapas de câmera, preservando a edição de órbita por botão.

## Expansão ambiental do Sistema Solar (TODO)
- [ ] **GEN-NAT-003** — Atividade solar, radiação/luminosidade, cometas, dinâmica orbital e evolução de outros planetas.
- [ ] **GEN-PLANET-001** — Geologia, vulcanismo e Lua; regiões e ambientes adicionais compatíveis com a base terrestre.
- [ ] **GEN-SAVE-001** — Salvamentos/histórico versionados, identidades, seed/regras, estado persistente e testes de migração; priorizar antes de expansão de grande escala.
- Cada proposta deverá ser detalhada e autorizada antes da implementação; não adicionar todas em uma única atualização.

## Terra viva — marcos futuros (TODO; versões não definidas)
- [ ] **GEN-LIFE-001** — Origem da vida e plâncton integrados ao ambiente de superfície.
- [ ] **GEN-LIFE-002** — Ecossistema, organismos com necessidades, genoma herdável, reprodução, mutação, seleção, alimentação e morte; recursos e interação sem intervenção.
- [ ] **GEN-COG-001** — Decisão autônoma, aprendizagem, memória, emoção/afinidade, comunicação e ferramentas.
- [ ] **GEN-SOC-001** — Sociedades emergentes: primeiros humanos/seres inteligentes, famílias, genealogias, aldeias, profissões, cultura, instituições, economia, relações e história; não city-builder obrigatório.
- [ ] **GEN-TECH-001** — Regimes agrário, metalúrgico, industrial e moderno; conhecimento combinável com pré-requisitos, custos, recursos, energia, transportes, comércio e efeitos reais sobre ecologia/sociedade.
- [ ] **GEN-TECH-002** — Futuro tecnológico aberto, cibernética, bioengenharia, vida sintética, prosperidade, crises e regressões. Não há era final obrigatória; LOD e benchmarks de simulação conforme necessidade.
- [ ] **GEN-GOD-001** — Ferramentas de intervenção/inspeção, modificação ambiental/biológica, regras do mundo e favoritos/histórico, liberados gradualmente.
- [ ] **GEN-SOLAR-001** — Expansão de superfícies e exploração/terraformação/colonização do Sistema Solar; reutilizar contratos validados na Terra.

## Universo procedural — horizonte futuro, NÃO implementar agora
- [ ] **GEN-COSMOS-001** — Provar primeiro um sistema vizinho determinístico, seeds hierárquicas, geração sob demanda, coordenadas locais, LOD, persistência e consistência ao revisitar.
- [ ] **GEN-COSMOS-002** — Estrelas próximas, regiões galácticas, civilizações extraterrestres, colonização/diplomacia interestelar.
- [ ] **GEN-COSMOS-003** — Via Láctea, múltiplas galáxias, universo; megaconstruções e arqueologia cósmica. Variedade procedural com orçamento, sem promessa de infinito materializado.
  - Aceite de cada escala: IDs estáveis, geração independente da ordem de visita, estado persistente e simulação agregada coerente; benchmarks e invariantes medidos.

A direção detalhada e os critérios de aceitação estão em [PLAN.md](PLAN.md) e [PLANETA_VIVO.md](PLANETA_VIVO.md). O roadmap antigo baseado em Godot está preservado no histórico de Git; esta versão é a autoridade atual.
