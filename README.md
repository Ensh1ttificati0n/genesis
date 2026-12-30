# GENESIS — Alpha 0.1.0

Sandbox espacial instalável para desktop, com visual pixel art. O primeiro alvo é **Windows x64**; o HTML também abre diretamente no navegador para prototipagem. Esta entrega foi preparada para **upload manual** e não altera seu GitHub.

## 1. Testar no computador (Windows)

Instale [Node.js 24 LTS](https://nodejs.org/) e extraia o ZIP. No PowerShell ou terminal aberto na pasta que contém o package.json:

```powershell
npm ci
npm test
npm start
```

O launcher abrirá uma janela desktop e lerá novidades.txt. Clique em **Jogar**. O updater fica desativado no modo de desenvolvimento (funciona no app instalado).

Também pode abrir index.html diretamente no navegador para testar apenas o jogo, sem instalar Node.js.

## 2. Jogar

- Arraste no espaço para orbitar a câmera; a roda do mouse altera o zoom.
- Clique em um planeta no mapa ou no seletor superior para investigá-lo. Esc ou **Visão geral** volta ao sistema inteiro.
- Selecione **Terra**, espere a aproximação e lance a faísca de vida.
- Aumente a velocidade a 1.000.000 anos/s. Em aproximadamente cinco segundos nessa velocidade, a água muda gradualmente de azul para verde.
- O relógio e a escala orbital visual são separados: as órbitas são estilizadas para permanecerem legíveis, não uma simulação física em escala real.
- A Alpha ainda não tem salvamentos, civilizações ou outras galáxias.

## 3. Gerar o instalador

No Windows, após npm ci:

```powershell
npm run dist
```

O resultado esperado é `dist/GENESIS-Setup-0.1.0-x64.exe` (instalador NSIS); o builder também gera metadata/arquivos auxiliares de update quando aplicável. A execução é local, sem publicação. Não envie node_modules ou dist para o GitHub.

O instalador inicial não tem assinatura de código; o Windows pode mostrar um aviso de editor desconhecido. Para distribuir amplamente, planeje assinatura de código e valide o instalador em uma máquina limpa. Não desative a proteção do Windows.

## 4. Publicação automática pelo GitHub

1. Copie **todo o conteúdo** desta pasta, incluindo a pasta oculta .github, para a raiz do repositório. Preserve outros arquivos de documentação que queira manter.
2. Em package.json, confira `repository.url` e `build.publish[0].owner` / `repo`. Já configurei **Ensh1ttificati0n/genesis**; altere esses três campos se usar outro repositório.
3. Faça upload/commit na branch main. O workflow .github/workflows/release.yml detecta a introdução de package.json ou um aumento da versão X.Y.Z; sem aumento, não publica. Na primeira entrega, a versão 0.1.0 já é o bump inicial.
4. Na aba **Actions**, confira que a execução terminou. Na aba **Releases**, verifique o instalador .exe, `latest.yml` e arquivos .blockmap. São gerados/publicados pelo electron-builder. Não use releases em rascunho/pré-release para o canal padrão.
5. Caso as permissões do repositório impeçam a escrita, confira Settings → Actions → General; o workflow solicita `contents: write` apenas no job de release. Usa o GITHUB_TOKEN do próprio Actions, não um segredo gravado no arquivo.

O workflow manual (Run workflow) serve para reexecutar uma publicação que falhou. Uma release já completa é ignorada; uma incompleta exige revisão humana, sem apagar nada automaticamente.

### Repositório privado e atualizações

A configuração desta entrega usa `private: true` em build.publish[0], porque o repositório GENESIS foi criado como privado. O launcher precisa de acesso de leitura às releases (um token individual de escopo mínimo, fornecido no ambiente do processo como `GH_TOKEN` ou `GITHUB_TOKEN`). Sem token, ele permite **Jogar** normalmente e explica que a verificação privada está indisponível. Não há token embutido, gravado no projeto ou enviado por IPC.

Para uso pessoal, obtenha um token de leitura de Contents restrito ao seu repositório (por exemplo, fine-grained PAT apropriado) e disponibilize-o **somente no ambiente** da sessão que inicia o aplicativo instalado. Use o gerenciador de credenciais/política de segurança do seu PC. Não coloque tokens em package.json, no código, em commits ou no instalador.

Se decidir tornar o próprio repositório público, altere `build.publish[0].private` para `false`, atualize a versão e publique outra release. O updater aí poderá consultar releases sem token. Não torne arquivos privados públicos inadvertidamente. Para manter código privado e distribuir a terceiros, prefira um feed público separado e configure a publicação para ele em uma futura atualização: não distribua um token pessoal.

### Fluxo de atualização
- O launcher identifica a versão disponível, mostra as notas remotas quando fornecidas pelos metadados da release (senão, novidades instaladas), mas **não baixa automaticamente**.
- Aperte Atualizar para baixar o novo instalador; depois, Instalar e reiniciar para aplicar.
- O updater usa o mecanismo do electron-updater e os metadados de release (incluindo checksum). A instalação deve ser testada de ponta a ponta com duas versões publicadas, e a assinatura é recomendada para distribuição real.

## 5. Próximas versões

Leia primeiro o bloco de memória no início do index.html e GPT.md. Atualize ambos mantendo-os idênticos, modifique somente o que foi solicitado, atualize novidades.txt e a versão visível no HTML. Para incrementar pacote e lockfile de forma consistente:

```powershell
npm version 0.1.1 --no-git-tag-version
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

## Verificações desta entrega

- Dependências instaladas com Node 24 e Electron 45.8.3 confirmado.
- npm test passou: estrutura, memória, versões e lógica com DOM/Canvas simulado, incluindo alteração de pixels dos oceanos.
- Jogo exercitado em Chromium headless real: navegação, pausa, zoom, faísca e aceleração temporal sem erros JavaScript. Interface do launcher exercitada com IPC simulado; download e substituição reais ainda não testados.
- Empacotamento Linux em diretório (npm run pack) concluído; arquivos do aplicativo confirmados no ASAR. Build Windows chegou ao empacotamento, mas falhou na etapa NSIS por ausência de Wine neste ambiente Linux. Nenhum instalador Windows validado é entregue. O workflow Windows precisa ser executado no GitHub ou o build no PC.
- Não houve publicação, alteração direta do repositório ou teste de instalação automática entre duas releases reais.

## Planejamento e retomada do desenvolvimento

Antes de continuar uma nova sessão, leia [AGENTS.md](AGENTS.md), o comentário de memória no topo de index.html e [GPT.md](GPT.md), depois [docs/PLAN.md](docs/PLAN.md) e [docs/CONTEXT.md](docs/CONTEXT.md). Consulte [docs/ROADMAP.md](docs/ROADMAP.md) para escolher a tarefa. O novo planejamento registra reset temporal, fenômenos naturais, impactos de meteoros e clima planetário. Estes são planos, não recursos jogáveis da Alpha atual. A implementação não deve começar sem confirmação do escopo.
