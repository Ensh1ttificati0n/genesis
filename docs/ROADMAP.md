# Roadmap

Status: `TODO` · `DOING` · `BLOCKED` · `DONE`. Prioridade P0 bloqueia a etapa seguinte; P1 importante; P2 exploratória. Não criar prazo falso.

## v0.0.0 — Fundamento do projeto
- [x] **GEN-000** — Documentação, regras de trabalho, roadmap e ADR inicial. DONE (documentação; sem jogo).
- [ ] **GEN-001** · P0 — Validar stack, plataforma e ambiente. DOING (comparação e proposta registradas).
  - Aceite: ADR decidido; configuração reproduzível; projeto mínimo e teste verificados, ou bloqueio explícito sem marcar DONE.
- [ ] **GEN-002** · P0 — Configurar integração contínua para a stack escolhida. TODO.
  - Aceite: pipeline executa build e testes em ambiente suportado; instruções locais equivalentes.

## v0.0.1 — Núcleo de simulação
- [ ] **GEN-003** · P0 — Implementar relógio, passo fixo, pausa e velocidade.
  - Aceite: testes de avanço, pausa e velocidades; resultado independe de frames.
- [ ] **GEN-004** · P0 — Implementar IDs estáveis, seed/RNG e estado mínimo.
  - Aceite: cenários com seed e comandos iguais reproduzem estado; IDs não colidem no cenário de teste.
- [ ] **GEN-005** · P0 — Contrato de comandos, eventos e snapshots.
  - Aceite: teste de integração executa comando, avança tick e recebe estado/evento previsto.

## v0.0.2 — Sol, Terra e Lua
- [ ] **GEN-006** · P0 — Modelo de corpos, hierarquia, órbitas e rotação.
  - Aceite: parâmetros/unidades documentados; testes de período, órbita e rotação dentro de tolerâncias definidas.
- [ ] **GEN-007** · P0 — Renderização original dos três corpos, iluminação e câmera.
  - Aceite: inicializa, seleciona e navega entre os corpos sem acoplar lógica a frame.
- [ ] **GEN-008** · P0 — Inspeção e controle temporal da simulação.
  - Aceite: usuário pode inspecionar propriedades, pausar, avançar e alterar velocidade.
- [ ] **GEN-009** · P1 — Baseline de desempenho e persistência mínima.
  - Aceite: benchmark reproduzível e round-trip de estado documentado.

## v0.0.3 — Planeta
- [ ] **GEN-010** — Superfície procedural por seed, terreno, oceanos, atmosfera.
- [ ] **GEN-011** — Regiões exploráveis, clima/biomas e recursos.
- Aceite do marco: superfície reproduzível, visual e dados coerentes, parâmetros não exclusivos da Terra.

## v0.0.4 — Vida
- [ ] **GEN-012** — Populações/espécies, herança, mutações, reprodução e recursos.
- [ ] **GEN-013** — Ecossistemas e adaptação a condições ambientais.
- Aceite do marco: comportamento autônomo observável e invariantes testadas.

## v0.0.5 — Civilizações
- [ ] **GEN-014** — Inteligência e assentamentos; demografia e necessidades.
- [ ] **GEN-015** — Economia, instituições, relações e registros históricos.
- Aceite do marco: sociedades autônomas com trajetórias distintas, sem depender de intervenção constante.

## v0.0.6 — Evolução aberta e contínua
- [ ] **GEN-016** — Modelo de conhecimento/capacidade e descoberta procedural.
- [ ] **GEN-017** — Pesquisa autônoma, efeitos funcionais e controle de redundância.
- Aceite do marco: descobertas verificáveis que alterem sistemas, trajetórias divergentes, evolução sem último desbloqueio fixo, testes multi-seed e limites medidos.

## v0.0.7 — Modo divino
- [ ] **GEN-018** — Intervenções sobre ambiente, vida e sociedades.
- [ ] **GEN-019** — Histórico e consequências persistentes.
- Aceite do marco: ações do jogador modificam estado validado e registram efeitos.

## Após validar a Terra
- **GEN-020+** — Sistema Solar, colonização, sistemas vizinhos, galáxias e universo.
- Cada expansão requer critérios próprios, benchmarks e validação de consistência entre níveis de detalhe. Não numerar ou detalhar centenas de tarefas prematuramente.
