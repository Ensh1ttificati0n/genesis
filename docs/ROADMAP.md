# Roadmap ativo — Electron / GENESIS

Status: DONE = implementado/verificado no escopo indicado; TODO = planejado; BLOCKED = impedimento registrado. Versões futuras são candidatas; não prometer prazos nem incrementar versão só por planejar.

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

## v0.1.3 — Clima planetário (proposta)
- [ ] **GEN-CLIM-001** — Temperatura, água líquida, gelo e habitabilidade; Terra pode congelar, aquecer e degelar.
- [ ] **GEN-CLIM-002** — Relação entre clima e plâncton (crescimento, estagnação, perda/dormência), impactos e recuperação.
  - Aceite: alterações visuais e de estado coerentes, intervalos acelerados testados, eventos com consequências.

## v0.1.x — Expansão natural gradual
- [ ] **GEN-NAT-003** — Atividade solar, radiação/luminosidade, cometas, dinâmica orbital e evolução de outros planetas.
- [ ] **GEN-PLANET-001** — Geologia, superfície/regiões/biomas, vulcanismo, Lua.
- [ ] **GEN-SAVE-001** — Salvamentos/histórico versionados e estado persistente.
- Cada proposta deverá ser detalhada e autorizada antes da implementação; não adicionar todas em uma única atualização.

## v0.2+ — Longo prazo (não implementar agora)
- Vida complexa, genética, ecossistemas e seleção natural.
- Inteligência, civilizações autônomas, cultura, economia e evolução tecnológica aberta.
- Poderes divinos, terraformação, colonização do Sistema Solar.
- Estrelas próximas, sistemas procedurais, Via Láctea, galáxias/universo; níveis de simulação agregados e benchmarks.

O planejamento integral, incluindo fenômenos, requisitos e visão original, está em [PLAN.md](PLAN.md). O roadmap antigo baseado em Godot está preservado no histórico de Git; esta versão é a autoridade atual.
