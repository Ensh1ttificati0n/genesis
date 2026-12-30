# Contexto ativo — GENESIS

Estado em 2026-12-30. Leia também o bloco inicial de index.html, GPT.md e PLAN.md antes de continuar.

## Realidade atual
- Alpha 0.1.2: Electron 45.8.3, JS/Canvas autocontido, launcher e build Windows x64. Godot foi substituído por solicitação do responsável.
- Jogo implementado: Sol + 8 planetas, câmera orbital/zoom, Terra habitável, faísca, tempo até 1.000.000 anos/s, água ficando verde por plânctons.
- Reiniciar exige confirmação e restaura todo o Sistema Solar no ano zero a 1 ano/s. Cancelar e Esc preservam a simulação. A idade da vida continua depois do plâncton a 100%.
- Meteoros, chuvas de meteoros e asteroides atingem os oito planetas. Rochosos acumulam crateras, poeira e resfriamento. Gigantes desenvolvem tempestades com aquecimento. O aviso acompanha o alvo e o histórico exibe 12 eventos.
- Sem mapa de superfície terrestre navegável, clima global dinâmico, Lua, outras galáxias, civilizações ou salvamentos. Visão geral reseta a câmera, não o estado.
- Alpha 0.1.0 publicada e instalada em Windows x64 no GitHub Actions. O launcher empacotado lê app-update.yml e abre o jogo mesmo sem token. O instalador corrigido vem de 317f655. A tag original permanece em 9274dec. O PR #1 sobre Godot foi fechado sem merge.
- [Teste de atualização 0.1.0 → 0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163117310516) aprovado. O runner Windows conferiu o SHA-256 da versão publicada 0.1.0 antes de instalá-la. O launcher detectou e baixou a 0.1.1 pelo feed privado, instalou e reiniciou. A versão atualizada abriu o jogo, cancelou por Esc e em pausa, voltou ao ano zero com confirmação e disponibilizou a faísca novamente.
- O repositório Ensh1ttificati0n/genesis está público. A configuração privada das versões 0.1.1 e 0.1.2 exige credencial de leitura para consultar atualizações. O download manual e o jogo funcionam sem credenciais.

## Verificação da Alpha 0.1.2
- A semente 358 reproduz o asteroide terrestre no ano 7.342.000. Com vida iniciada no ano zero, o plâncton cai de 100% para 25%. O crescimento volta à meia velocidade no ano 7.972.000. A poeira se dissipa no ano 8.692.000 e a cobertura chega a 100% novamente no ano 12.082.000.
- Testes locais compararam o estado da vida, todos os impactos retidos e o histórico após 207 milhões de anos em um salto e em 207 etapas. Resultados idênticos. Pausa, histórico, cancelamento, observação de outros corpos e reinício verificados.
- [Instalação limpa e publicação da v0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163137371421) aprovadas no Windows x64. O jogo abriu sem credenciais e o workflow confirmou o SHA-256 dos três arquivos publicados.
- [Atualização 0.1.1 → 0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163138760348) aprovada. Após conferir o SHA-256 e instalar a 0.1.1 oficial, o teste usou o launcher para baixar a 0.1.2 pelo feed privado e instalar a atualização. Após o reinício automático, confirmou a versão e verificou o reinício da simulação, o impacto terrestre, o histórico e a recuperação do plâncton de 25% para 100%.

## Próximo desenvolvimento
GEN-NAT-001 e GEN-NAT-002 concluídos. Planejamento corrigido por pedido do responsável: Terra é um sandbox de superfície navegável, não apenas um sprite orbital. Próxima proposta: GEN-SURF-001/002, mapa 2D original em pixel art, entrada/saída via órbita, seed, água/terra/biomas e mesmo estado/relógio. GEN-CLIM-001/002 continua planejado imediatamente após a base de superfície, seguido de ecossistema emergente, sociedades e evolução tecnológica aberta. Universo procedural é futuro; **não expandir além do Sistema Solar agora**. Ler [PLANETA_VIVO.md](PLANETA_VIVO.md) para a direção detalhada. Confirmar escopo, tamanho do mapa e critérios antes de implementar. Nenhuma alteração de gameplay ou versão foi feita no realinhamento. Verificação desta revisão: npm test aprovado em Node 24.24.0 (estrutura e runtime com DOM/Canvas simulado), incluindo relógio, reset, impactos e recuperação; corpo executável de index.html idêntico ao HEAD anterior. Não houve novo build ou teste Windows, pois não há release nova.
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
