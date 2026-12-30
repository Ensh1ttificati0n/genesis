# Contexto ativo — GENESIS

Estado em 2026-12-30. Leia também o bloco inicial de index.html, GPT.md e PLAN.md antes de continuar.

## Realidade atual
- Alpha 0.1.0: Electron 45.8.3, JS/Canvas autocontido, launcher e build Windows x64. Godot foi substituído por solicitação do responsável.
- Jogo implementado: Sol + 8 planetas, câmera orbital/zoom, Terra habitável, faísca, tempo até 1.000.000 anos/s, água ficando verde por plânctons.
- Sem reset de simulação, fenômenos naturais, clima dinâmico, Lua, outras galáxias, civilizações ou salvamentos. Visão geral reseta a câmera, não o estado.
- Estrutura e lógica testadas; Chromium real sem erros JS; interface launcher com IPC simulado; empacotamento Linux validado; build NSIS local bloqueado por falta de Wine. Deploy e update entre duas releases reais precisam ser verificados em Windows.
- Repositório privado: Ensh1ttificati0n/genesis, main. Updater privado requer credencial de leitura no ambiente do cliente; não embutir segredos.

## Próximo desenvolvimento
**GEN-TIME-001** — reset no controle temporal e continuidade. Confirmar semântica de reset (reiniciar estado completo ou somente contagem) antes de alterar. Depois GEN-TIME-002 relógio robusto; GEN-NAT-001/002 scheduler e meteoros; GEN-CLIM-001/002 gelo, aquecimento, água e vida.
- Novas ideias foram registradas, não implementadas. Versão permanece 0.1.0.
- Preservar gameplay, não acrescentar galáxias, cidades, naves ou civilizações prematuramente.
- Se o usuário quiser primeiro validar instalador/release, executar GEN-ALPHA-004; não declarar resultado sem evidências.

## Ordem de leitura para retomar
1. AGENTS.md.
2. Comentário de memória completo no topo de index.html + GPT.md (devem ser idênticos).
3. docs/PLAN.md (ideias e prioridades) e este arquivo.
4. docs/ROADMAP.md, ADRs e código apenas para a tarefa atual.
Executar npm test depois de alterações; conferir HEAD, versão e diff; registrar bloqueios, não fingir testes.

## Histórico
- A antiga proposta Godot/C# e seu roadmap foram superados pela especificação Electron/HTML, sem perder a visão do universo e da evolução aberta. Veja ADR-0002 e histórico Git.
