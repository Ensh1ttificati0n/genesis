# GENESIS — Alpha 0.1.3 · desenvolvimento

A [Alpha 0.1.3 publicada](https://github.com/Ensh1ttificati0n/genesis/releases/tag/v0.1.3) inclui a superfície terrestre. A branch [develop/gen-orbit-001](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-orbit-001) no GitHub inclui também o [clima](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-clim-001) e a movimentação dos planetas. A GEN-ORBIT-001 está implementada e aguarda revisão do proprietário.

A consolidação local GEN-ARCH-000 usa a versão 0.1.3 da main. Identifique este pacote pelo banner **ALPHA 0.1.3 · DEV LOCAL**. Para revisar sem instalar, abra `index.html` desta branch.

Sandbox espacial instalável para desktop, com visual pixel art. O primeiro alvo é **Windows x64**; o HTML também abre diretamente no navegador para prototipagem.

[Instalador Windows x64 da versão mais recente](https://github.com/Ensh1ttificati0n/genesis/releases/latest) · [Histórico de mudanças](CHANGELOG.md)

## 1. Testar no computador (Windows)

Instale [Node.js 24 LTS](https://nodejs.org/) e execute os comandos abaixo na pasta que contém o package.json.

```powershell
npm ci
npm test
npm start
```

O launcher abrirá uma janela desktop e lerá novidades.txt. Clique em **Jogar**. O updater fica desativado no modo de desenvolvimento (funciona no app instalado).

Também pode abrir index.html diretamente no navegador para testar apenas o jogo, sem instalar Node.js.

## 2. Jogar

Na branch de desenvolvimento, selecione um planeta ou o Sol e aproxime com a roda do mouse. Arraste sobre o globo para ver outra face. Pause para observar uma região sem a rotação própria ou o movimento das nuvens. Em Saturno e Urano, passe de um polo ao outro para acompanhar os anéis e suas sombras. Os nove corpos usam WebGL2. Se ele estiver indisponível, o jogo usa o desenho anterior em Canvas.

Em `develop/gen-cam-001`, selecione **Terra** e continue aproximando com a roda ou **+**. Aponte para uma região visível para acompanhá-la até o terreno. A curvatura e as nuvens diminuem durante o voo. Para voltar, afaste com a roda ou **−**. É possível inverter a direção em qualquer ponto. Os atalhos **Ver superfície** e **Voltar à órbita** animam a mesma câmera.

Em [`develop/gen-gfx-002`](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-gfx-002), aproxime a câmera do litoral brasileiro perto de 13° S e 37° O para ver a passagem da praia à vegetação. Com o tempo rodando, observe os reflexos na água. Use a pausa para comparar as regiões. Árvores, arbustos de alimento e rochas seguem a distribuição dos recursos mesmo antes de criar pessoas. O contorno visual da praia é mais fino que a grade. O inspetor mostra qual célula recebe o clique.

Na superfície, arraste ou use as setas. O minimapa mostra o planeta inteiro e centraliza a região escolhida. A longitude dá a volta e o enquadramento para nos polos. Passe o cursor para consultar o terreno, o ambiente, a temperatura e a elevação ou profundidade relativa. O número no controle de zoom usa a escala do Sistema Solar durante todo o percurso.

- Arraste sobre o espaço ou um planeta para girar a câmera. Na órbita, um quarto da largura da janela corresponde a 90°. Clique para frear. **Esc** fecha primeiro uma janela ou seleção local, depois volta da superfície à órbita. Na órbita, **Esc** retorna à visão geral.
- Clique em um planeta no mapa ou no seletor superior para investigá-lo. Esc ou **Visão geral** volta ao sistema inteiro.
- Selecione **Terra**, espere a aproximação e lance a faísca de vida.
- Sem habitantes, aumente a velocidade a 1.000.000 anos/s. Em aproximadamente cinco segundos nessa velocidade, a água muda gradualmente de azul para verde.
- O relógio e a escala orbital visual são separados: as órbitas são estilizadas para permanecerem legíveis, não uma simulação física em escala real.
- O ano e a idade da vida continuam avançando após a colonização dos oceanos. A simulação pausa com a janela oculta.
- **Reiniciar** abre uma confirmação e suspende o tempo. **Cancelar** ou Esc mantém o estado anterior. **Reiniciar do zero** restaura o ano zero a 1 ano/s, as órbitas, a câmera e a Terra sem vida.
- A Alpha ainda não tem salvamentos ou outras galáxias.

### Primeira aldeia viva · desenvolvimento local

Em `develop/gen-civ-001`, clique em **Criar pessoas** na superfície. Escolha terra firme, por exemplo o interior do Brasil. A faísca é opcional. Dez adultos aparecem e o jogo seleciona 0,1 ano/s. Acelere para 1 ano/s para acompanhar alguns anos em segundos. Abra a ficha de um morador clicando nele. **Aldeia** centraliza a câmera e alterna entre povoados.

O telhado azul identifica o armazém. Os moradores levam recursos até ele, erguem casas de telhado laranja e formam famílias. O estoque mostrado é o da aldeia selecionada. Os totais de habitantes e nascimentos são globais. Ilhas pequenas podem não sustentar o grupo. O reinício confirmado apaga todas as aldeias. Consulte os [parâmetros](docs/PLANETA_VIVO.md#primeira-aldeia-viva--parâmetros-da-gen-civ-001).

`npm test` inclui o modelo da aldeia. Para medir os ticks, use `node tests/civ-bench.cjs`. Para gerar capturas com CHROMIUM_PATH configurado, execute `node tests/civ-visual.cjs`.

### Medir a simulação de aldeias

Na [GEN-SIM-001](https://github.com/Ensh1ttificati0n/genesis/tree/develop/gen-sim-001), o jogo mantém o limite de 500 moradores. Os testes criam mundos temporários com até 20.000 pessoas. Com Node 24, rode `npm test` para verificar as regras e comparar estados com a GEN-GFX-002. O benchmark isolado usa `node --expose-gc tests/sim-bench.cjs`. Para medir a superfície com o relógio ativo, defina `CHROMIUM_PATH` com o caminho do Chromium e rode `node tests/sim-frames.cjs`. Ambos aceitam `56003f7` como argumento para medir a base. Veja os resultados e limites em [CONTEXT.md](docs/CONTEXT.md).

### Mover os planetas

1. Clique no planeta ou selecione-o na barra superior. Clique em **Mover planeta** e aponte para o destino.
2. A linha azul indica uma trajetória permitida. A linha vermelha indica bloqueio. A prévia identifica os planetas em conflito e os destaca em âmbar. Se a órbita for bloqueada, mova o ponteiro para outra distância ou cancele com **Esc**. A distância ao Sol aparece em unidades do jogo. A simulação fica suspensa até você soltar, clicar no destino ou cancelar com **Esc**.
3. Solte para criar uma órbita circular. Segure **Shift** enquanto solta para criar uma elipse cujo extremo oposto conserva a distância anterior ao Sol.
4. **Desfazer órbita** recupera a trajetória anterior do último planeta movido, já avançada pelo tempo decorrido. **Visão geral** só altera a câmera. **Reiniciar** volta todos os corpos às posições e trajetórias iniciais após confirmação.

O Sol é fixo. Os planetas se movem no plano orbital. A distância ao Sol tem limites e o período é estilizado. A faixa entre periélio e afélio inclui o raio de cada corpo até a borda externa dos anéis de Saturno e Urano. A margem mínima entre as bordas de duas faixas é de 5 unidades. Um corpo que encobre o planeta selecionado na projeção fica translúcido. Mudar a órbita da Terra mantém o clima e a biologia existentes. As alterações duram apenas nesta sessão.

### Observar o clima local

Abra a superfície e deixe o cursor no Pacífico, perto de 45° N e 150° O. A 1 milhão de anos/s, acompanhe a água congelar perto do ano 1.500.000 e voltar à fase líquida até o ano 4.500.000. A pausa permite comparar uma célula com a média global. Volte à órbita para conferir a mesma cobertura de gelo.

As porcentagens dividem a área oceânica entre água líquida e gelo. A poeira dos impactos terrestres soma um resfriamento temporário ao ciclo natural. O ambiente indicado junto da profundidade ou altitude continua sendo a classificação geográfica original. O plâncton mantém as regras da Alpha.

### Observar um impacto

1. Selecione **Terra** perto do ano zero e lance a faísca. Arraste a velocidade para 1 milhão de anos/s.
2. Acompanhe o aviso à direita. Clique nele para observar o alvo. Abra **Histórico de impactos** para suspender o tempo e inspecionar até 12 registros. Escolha um registro para ir ao planeta no presente. Esc fecha o histórico.
3. No ano **7.342.000** o primeiro asteroide terrestre faz a cobertura de plâncton cair de 100% para 25% se os oceanos já estiverem colonizados. O plâncton fica dormente com menos de 60% de luz. Cresce à metade da taxa normal até a poeira se dissipar e depois recupera o ritmo anterior.
4. Em planetas rochosos, procure as crateras que permanecem depois do resfriamento. Nos gigantes, observe o vórtice e a elevação temporária da temperatura. O painel indica a variação em relação ao estado normal de cada planeta.

Os intervalos e efeitos são estilizados para o jogo. Todos os planetas evoluem fora da câmera. Reiniciar repete a mesma sequência e limpa os contadores, as marcas e o histórico.

### Validar a superfície em desenvolvimento

O teste de detalhe da superfície é `node tests/surface-detail-visual.cjs` com `CHROMIUM_PATH` configurado. Para validar a câmera, defina `CHROMIUM_PATH` e rode `node tests/camera-visual.cjs`. As capturas em WebGL2 e Canvas ficam em `dist/camera` por padrão. Depois de `npm test`, execute `node tests/geography-visual.cjs` para gerar capturas em `dist/surface`. Use `node tests/geography-bench.cjs` para medir a cópia atual e `node tests/geography-bench.cjs b43dc77` para comparar com a base. Esses testes usam Playwright e o executável do Brave no Windows. A variável `CHROMIUM_PATH` permite indicar outro Chromium local.

## 3. Gerar o instalador

**Limitação do empacotamento simplificado.** No Windows x64, `npm run pack` gerou o executável sem `resources/app-update.yml`. O launcher exibiu apenas GENESIS e a verificação do repositório falhou. Para validar o launcher junto com o jogo, use o pacote completo gerado pelos comandos abaixo. O pacote de desenvolvimento tem o mesmo número da versão oficial. Teste-o separadamente.

No Windows, após npm ci:

```powershell
npm run dist
npm run verify:dist
```

O resultado esperado é `dist/GENESIS-Setup-0.1.3-x64.exe` (instalador NSIS); o builder também gera metadata/arquivos auxiliares de update quando aplicável. A execução é local, sem publicação. Não envie node_modules ou dist para o GitHub.

O instalador inicial não tem assinatura de código; o Windows pode mostrar um aviso de editor desconhecido. Para distribuir amplamente, planeje assinatura de código e valide o instalador em uma máquina limpa. Não desative a proteção do Windows.

## 4. Publicação automática pelo GitHub

O workflow [release.yml](.github/workflows/release.yml) publica quando a versão de `package.json` aumenta na `main`. Em **Actions → GENESIS · Build e release → Run workflow**, use a branch `main` para uma execução manual.

1. O runner Windows executa os testes e gera o instalador com `--publish never`. A verificação confere SHA-512, tamanho, versão, mapa de blocos, notas e configuração do feed.
2. O runner instala o NSIS e abre o launcher e o jogo sem credenciais. Em seguida, o script de publicação cria um único rascunho para uma versão nova. Ele envia o instalador, o mapa de blocos e por último o `latest.yml`. Confere tamanho e SHA-256 no GitHub antes de publicar o rascunho.
3. Outro runner Windows, com acesso de leitura, instala a versão anterior, aciona os botões de atualização, confere o reinício e abre o jogo atualizado. Na primeira publicação, usa uma cópia de teste `0.0.0` gerada no runner. Uma falha nesse teste ocorre após a publicação e exige revisão.
4. Uma execução manual preserva os arquivos de uma release completa. Para recuperar uma publicação parcial, confira a versão, a tag, a origem e os anexos antes de marcar **repair**. Essa opção pode substituir anexos incompletos. Ela bloqueia o reparo de uma release publicada no canal estável que já tenha `latest.yml` e de pré-releases. Não mova tags existentes.

Apenas o job de publicação solicita `contents: write`. A etapa de envio usa o token temporário do GitHub Actions. As notas da release indicam o commit exato do instalador.

### Atualizações pelo launcher

O repositório está público e o instalador pode ser baixado sem login. Os launchers das versões 0.1.1 a 0.1.3 ainda usam `private: true` em `build.publish[0]`. O login do GitHub CLI é independente do launcher. O launcher precisa de acesso de leitura às releases (um token individual de escopo mínimo, fornecido no ambiente do processo como `GH_TOKEN` ou `GITHUB_TOKEN`). Sem token, ele permite **Jogar** normalmente e explica que a verificação privada está indisponível. Não há token embutido, gravado no projeto ou enviado por IPC.

Para uso pessoal, obtenha um token de leitura de Contents restrito ao seu repositório (por exemplo, fine-grained PAT apropriado) e disponibilize-o **somente no ambiente** da sessão que inicia o aplicativo instalado. Use o gerenciador de credenciais/política de segurança do seu PC. Não coloque tokens em package.json, no código, em commits ou no instalador.

Para oferecer atualizações sem credenciais, uma próxima versão precisa usar o feed público e testar o fluxo sem token. A mudança de visibilidade no GitHub não altera os launchers já instalados.

### Fluxo de atualização
- O launcher identifica a versão disponível, mostra as notas remotas quando fornecidas pelos metadados da release (senão, novidades instaladas), mas **não baixa automaticamente**.
- Aperte **Atualizar** para baixar o instalador completo. **Instalar e reiniciar** fecha o launcher, aplica a atualização em modo silencioso e inicia o GENESIS novamente.
- O updater usa o mecanismo do electron-updater e os metadados de release (incluindo checksum). A instalação deve ser testada de ponta a ponta com duas versões publicadas, e a assinatura é recomendada para distribuição real.

## 5. Próximas versões

Leia primeiro o bloco de memória no início do index.html e GPT.md. Atualize ambos mantendo-os idênticos, modifique somente o que foi solicitado, atualize novidades.txt e a versão visível no HTML. Somente para uma futura release autorizada, defina `$versaoAprovada` com a versão escolhida antes de atualizar o pacote e o lockfile.

```powershell
npm version $versaoAprovada --no-git-tag-version
npm test
```

Faça upload apenas dos arquivos alterados, incluindo package-lock.json quando a versão mudar. Os testes verificam a sincronização da memória, versão, sintaxe e requisitos estruturais da Alpha; não equivalem a um teste completo de atualização real.

## Arquivos principais

- index.html — jogo autocontido, com memória viva no topo.
- GPT.md — espelho exato da memória.
- main.js / preload.js / launcher.html — processo principal Electron, ponte IPC restrita e launcher.
- package.json / package-lock.json — versão, dependências fixadas e build.
- novidades.txt — informações exibidas no launcher e release.
- assets/ — ícone original.
- .github/workflows/release.yml — compilação/publicação automática.
- tests/verify.cjs e tests/runtime.cjs — verificações offline de estrutura e lógica.

## Notas técnicas

- Electron com renderer sandboxado, isolamento de contexto e sem integração Node no renderer. Comunicação do launcher por IPC com métodos específicos. Arquivos da interface são locais; links externos e pop-ups são bloqueados.
- Portabilidade do jogo HTML não é a mesma coisa que instalador multiplataforma; o workflow inicial publica somente Windows x64.
- Dependências: Electron 45.8.3, electron-builder 26.18.0 e electron-updater 6.8.11 (fixadas por package-lock.json).
- Referências: [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security/), [electron-builder Auto Update](https://www.electron.build/docs/features/auto-update/).

**Migração do planejamento anterior:** esta Alpha Electron e a memória em index.html/GPT.md substituem a proposta arquitetural anterior de Godot. Os documentos antigos em docs/ podem permanecer como histórico, mas não regem esta versão. Use o novo AGENTS.md como ponto de entrada.

## Verificação da Alpha 0.1.2

- [Instalação limpa e publicação da v0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163137371421) aprovadas no Windows x64. O jogo abriu sem credenciais e o workflow confirmou o SHA-256 dos três arquivos publicados.
- [Atualização 0.1.1 → 0.1.2](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52712272548/job/163138760348) aprovada. Após conferir o SHA-256 e instalar a 0.1.1 oficial, o teste usou o launcher para baixar a 0.1.2 pelo feed privado e instalar a atualização. Após o reinício automático, confirmou a versão e verificou o reinício da simulação, o impacto terrestre, o histórico e a recuperação do plâncton de 25% para 100%.
- SHA-256 do [instalador publicado da v0.1.2](https://github.com/Ensh1ttificati0n/genesis/releases/tag/v0.1.2) — `4991da2120aedefea7db607ee73c0464fa81314fd2410319c8e1eeac561295f8`.

## Verificação da Alpha 0.1.1

- [Instalação limpa e publicação da v0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163115599192) no Windows x64, com verificação de integridade dos três arquivos. O jogo abriu sem credenciais.
- [Teste de atualização 0.1.0 → 0.1.1](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52705701741/job/163117310516) aprovado. O runner Windows conferiu o SHA-256 da versão publicada 0.1.0 antes de instalá-la. O launcher detectou e baixou a 0.1.1 pelo feed privado, instalou e reiniciou. A versão atualizada abriu o jogo, cancelou por Esc e em pausa, voltou ao ano zero com confirmação e disponibilizou a faísca novamente.
- SHA-256 do instalador publicado da v0.1.1 — `f1feb2a5f8c84e0073c63b5e65d53e1fe3ea102669d606a389f1344a60b785ca`.

## Histórico de verificação da Alpha 0.1.0

- Dependências instaladas com Node 24 e Electron 45.8.3 confirmado.
- npm test passou: estrutura, memória, versões e lógica com DOM/Canvas simulado, incluindo alteração de pixels dos oceanos.
- Jogo exercitado em Chromium headless real: navegação, pausa, zoom, faísca e aceleração temporal sem erros JavaScript.
- [Instalação Windows x64 e publicação](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52701984576/job/163103628978) validadas no GitHub Actions. O NSIS instalou a v0.1.0 e o launcher abriu o jogo sem credenciais. A ação verificou os três arquivos publicados.
- A tag original `v0.1.0` foi preservada. Para reproduzir o instalador corrigido, use [317f655](https://github.com/Ensh1ttificati0n/genesis/tree/317f655beeee411752bd8660aa650db34269818b). O código-fonte automático da tag é anterior à correção. A versão anterior está no [instalador 0.1.0](https://github.com/Ensh1ttificati0n/genesis/releases/download/v0.1.0/GENESIS-Setup-0.1.0-x64.exe).
- [Teste no Windows](https://github.com/Ensh1ttificati0n/genesis/actions/runs/52703889688/job/163110830200) aprovado. O launcher da versão de teste não publicada `0.0.0` detectou e baixou a release privada `v0.1.0`, instalou, reiniciou, confirmou a versão atual e abriu o jogo.
- SHA-256 do instalador publicado da v0.1.0 — `9feab2177a164ee3f3dcbfca47347fcff26b21d7fb4e93c32c9b88a3e04a30c9`.

## Planejamento e retomada do desenvolvimento

Antes de continuar uma nova sessão, leia [AGENTS.md](AGENTS.md), o comentário de memória no topo de index.html e [GPT.md](GPT.md), depois [docs/PLAN.md](docs/PLAN.md) e [docs/CONTEXT.md](docs/CONTEXT.md). Consulte [docs/ROADMAP.md](docs/ROADMAP.md) para escolher a tarefa. O reinício completo chegou na Alpha 0.1.1. A Alpha 0.1.2 introduziu os impactos. A Alpha 0.1.3 integrou a GEN-SURF-002. O desenvolvimento de clima e órbitas está registrado em [CONTEXT.md](docs/CONTEXT.md). A expansão procedural além do Sistema Solar fica para o futuro. Leia [docs/PLANETA_VIVO.md](docs/PLANETA_VIVO.md) para a direção criativa/técnica detalhada. A implementação não deve começar sem confirmação do escopo.
