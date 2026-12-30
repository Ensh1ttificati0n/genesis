# Contexto ativo — GENESIS

Estado em 2026-12-30. Leia também o bloco inicial de index.html, GPT.md e PLAN.md antes de continuar.

## Realidade atual
- Alpha 0.1.2: Electron 45.8.3, JS/Canvas autocontido, launcher e build Windows x64. Godot foi substituído por solicitação do responsável.
- Jogo implementado: Sol + 8 planetas, câmera orbital/zoom, Terra habitável, faísca, tempo até 1.000.000 anos/s, água ficando verde por plânctons.
- Reiniciar exige confirmação e restaura todo o Sistema Solar no ano zero a 1 ano/s. Cancelar e Esc preservam a simulação. A idade da vida continua depois do plâncton a 100%.
- Meteoros, chuvas de meteoros e asteroides atingem os oito planetas. Rochosos acumulam crateras, poeira e resfriamento. Gigantes desenvolvem tempestades com aquecimento. O aviso acompanha o alvo e o histórico exibe 12 eventos.
- A versão publicada não inclui o protótipo de superfície. Continuam ausentes clima global dinâmico, Lua, outras galáxias, civilizações e salvamentos. Visão geral só redefine a câmera.
- Alpha 0.1.0 publicada e instalada em Windows x64 no GitHub Actions. O launcher empacotado lê app-update.yml e abre o jogo mesmo sem token. O instalador corrigido vem de 317f655. A tag original permanece em 9274dec. O PR #1 sobre Godot foi fechado sem merge.
- [Teste de atualização 0.1.0 → 0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163117310516) aprovado. O runner Windows conferiu o SHA-256 da versão publicada 0.1.0 antes de instalá-la. O launcher detectou e baixou a 0.1.1 pelo feed privado, instalou e reiniciou. A versão atualizada abriu o jogo, cancelou por Esc e em pausa, voltou ao ano zero com confirmação e disponibilizou a faísca novamente.
- O repositório Ensh1ttificati0n/genesis está público. A configuração privada das versões 0.1.1 e 0.1.2 exige credencial de leitura para consultar atualizações. O download manual e o jogo funcionam sem credenciais.

## Verificação da Alpha 0.1.2
- A semente 358 reproduz o asteroide terrestre no ano 7.342.000. Com vida iniciada no ano zero, o plâncton cai de 100% para 25%. O crescimento volta à meia velocidade no ano 7.972.000. A poeira se dissipa no ano 8.692.000 e a cobertura chega a 100% novamente no ano 12.082.000.
- Testes locais compararam o estado da vida, todos os impactos retidos e o histórico após 207 milhões de anos em um salto e em 207 etapas. Resultados idênticos. Pausa, histórico, cancelamento, observação de outros corpos e reinício verificados.
- [Instalação limpa e publicação da v0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163137371421) aprovadas no Windows x64. O jogo abriu sem credenciais e o workflow confirmou o SHA-256 dos três arquivos publicados.
- [Atualização 0.1.1 → 0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163138760348) aprovada. Após conferir o SHA-256 e instalar a 0.1.1 oficial, o teste usou o launcher para baixar a 0.1.2 pelo feed privado e instalar a atualização. Após o reinício automático, confirmou a versão e verificou o reinício da simulação, o impacto terrestre, o histórico e a recuperação do plâncton de 25% para 100%.

## GEN-SURF-001 — revisão em `develop/gen-surf-001`

- O commit-base 99784e09362e9ef516a74a01958d22bf8ec82bcc realinhou o planejamento. A 0.1.2 continua a última versão publicada. A consolidação foi autorizada apenas na branch de desenvolvimento para revisão, sem merge na main, mudança de versão ou release. O launcher e o fluxo de atualização não mudaram.
- Selecione Terra, aguarde a aproximação e clique em **Ver superfície**. Arraste, use setas, roda, botões de zoom (1× a 6×) ou minimapa. Esc ou **Voltar à órbita** preserva a Terra selecionada. Observar um evento foca o alvo em órbita. Reiniciar com confirmação restaura o sistema e a câmera. [Decisões do mapa](PLANETA_VIVO.md#protótipo-gen-surf-001).
- Node 24.14.1, Windows x64. npm test passou na base e com o protótipo. O teste novo compara sementes, paletas, posição da câmera, cinco idas e voltas em pausa, faísca, histórico, reset, evolução até o impacto no ano 7.342.000 e recuperação no ano 12.082.000. Um salto de 207 milhões de anos na superfície reproduziu o estado de tempo, vida e impactos de 207 etapas na órbita.
- Chromium (Brave, Playwright) em 1280 × 800 e 744 × 501. A imagem do Canvas após reiniciar e reentrar ficou idêntica à inicial. Zoom, poeira, cratera e recuperação observados sem erros JavaScript no fluxo testado.
- Teste indicativo em Chromium sem interface, 1280 × 800, velocidade de 1 ano/s, Terra selecionada, sem vida. Cinco lotes de 500 chamadas do loop com passo sintético de 16 ms após um aquecimento. Mediana na órbita de 137 ms antes e 140 ms depois, com variação ampla (70 a 359 ms na base, 77 a 271 ms depois). Primeira entrada com geração de mapa em 48 ms. Mediana de 4 ms por lote com o mapa parado em cache. Medidas de execução JS e envio de comandos de desenho, sem medir FPS, composição ou custo de arrasto.

### Limitações do protótipo

- A grade plana de 320 × 192 cobre somente o hemisfério visível estilizado, com bordas fechadas. Há dois tipos de célula, água e terra. As cores de praia e profundidade são visuais. Não há relevo físico, biomas ou representação dos continentes reais.
- A cobertura de plâncton é global. As marcas dos três últimos impactos terrestres aparecem no mapa sem deformar as células. A posição da câmera e o progresso só persistem durante a sessão.
- No Windows x64, `npm run pack` gerou `win-unpacked` sem `resources/app-update.yml`. O launcher mostrou GENESIS em vez do nome do repositório e o teste offline falhou nessa verificação. A limitação permanece aberta.
- O pacote completo de `npm run dist` com publicação desativada inclui o arquivo de atualização. Na consolidação da branch, passaram novamente `npm test`, `tests/dist.cjs` (SHA-512, tamanho, blockmap, notas e feed) e `tests/windows.cjs offline` no executável de `win-unpacked` (launcher, reset, navegação, impacto e recuperação). Não houve instalação sobre a versão oficial nem teste de atualização entre versões nesta tarefa.

## Próximo desenvolvimento

Revisar GEN-SURF-001 na branch de desenvolvimento. A 0.1.3 é candidata. Para GEN-SURF-002, o responsável prefere geografia híbrida com continentes reconhecíveis e detalhes regionais procedurais. A tarefa está em planejamento e depende de autorização antes de começar. Depois GEN-CLIM-001/002. Continuar no Sistema Solar.

## Evidências e limites anteriores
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
