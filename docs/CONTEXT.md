# Contexto ativo — GENESIS

Estado em 2026-12-30. Leia também o bloco inicial de index.html, GPT.md e PLAN.md antes de continuar.

## Realidade atual
- Alpha 0.1.1: Electron 45.8.3, JS/Canvas autocontido, launcher e build Windows x64. Godot foi substituído por solicitação do responsável.
- Jogo implementado: Sol + 8 planetas, câmera orbital/zoom, Terra habitável, faísca, tempo até 1.000.000 anos/s, água ficando verde por plânctons.
- Reiniciar exige confirmação e restaura todo o Sistema Solar no ano zero a 1 ano/s. Cancelar e Esc preservam a simulação. A idade da vida continua depois do plâncton a 100%.
- Sem fenômenos naturais, clima dinâmico, Lua, outras galáxias, civilizações ou salvamentos. Visão geral reseta a câmera, não o estado.
- Alpha 0.1.0 publicada e instalada em Windows x64 no GitHub Actions. O launcher empacotado lê app-update.yml e abre o jogo mesmo sem token. O instalador corrigido vem de 317f655. A tag original permanece em 9274dec. O PR #1 sobre Godot foi fechado sem merge.
- [Teste no Windows](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52703889688/job/163110830200) aprovado. O launcher da versão de teste não publicada `0.0.0` detectou e baixou a release privada `v0.1.0`, instalou, reiniciou, confirmou a versão atual e abriu o jogo. A primeira migração entre duas releases publicadas fica para a próxima versão estável.
- Repositório privado: Ensh1ttificati0n/genesis, main. Updater privado requer credencial de leitura no ambiente do cliente; não embutir segredos.

## Próximo desenvolvimento
GEN-TIME-001 e GEN-TIME-002 concluídos. Próxima proposta: GEN-NAT-001/002, eventos naturais e meteoros. Confirmar escopo antes de implementar.
- Teste local Node 24 com DOM/Canvas simulado: 1.100 intervalos de 8.400.000 segundos no máximo, depois 1 segundo a 1 ano/s. Resultado exato de 9.240.000.000.000.001 anos. Uma execução levou 1,70 s e variou o heap em +983.336 bytes. Essas medidas incluem o desenho simulado, dependem da coleta de lixo e não representam o FPS real.
- Resolução do relógio de um milionésimo de ano, com intervalos ativos derivados de performance.now(). Não há avanço offline. A órbita visual é estilizada e usa ponto flutuante.
- Preservar gameplay, não acrescentar galáxias, cidades, naves ou civilizações prematuramente.
- GEN-ALPHA-004 aguarda o teste entre duas versões publicadas. Na próxima release estável, acompanhar o job update e confirmar a migração a partir da v0.1.0.

## Ordem de leitura para retomar
1. AGENTS.md.
2. Comentário de memória completo no topo de index.html + GPT.md (devem ser idênticos).
3. docs/PLAN.md (ideias e prioridades) e este arquivo.
4. docs/ROADMAP.md, ADRs e código apenas para a tarefa atual.
Executar npm test depois de alterações; conferir HEAD, versão e diff; registrar bloqueios, não fingir testes.

## Histórico
- A antiga proposta Godot/C# e seu roadmap foram superados pela especificação Electron/HTML, sem perder a visão do universo e da evolução aberta. Veja ADR-0002 e histórico Git.
