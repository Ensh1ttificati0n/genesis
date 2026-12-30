# Como desenvolver o GENESIS

1. Leia AGENTS.md, memória no início de index.html / GPT.md, docs/PLAN.md e docs/CONTEXT.md. Localize a tarefa no ROADMAP; determine o escopo e critérios de aceitação.
2. Confira HEAD e alterações existentes. Não alterar mecânicas funcionais sem autorização; não introduzir recursos futuros por antecipação.
3. Desenvolva mudanças pequenas e verificáveis. Mantenha HTML autocontido, versão consistente, estado separado da renderização, seeds/tempo estáveis quando implementados.
4. Execute npm test e testes de interação/build pertinentes. Informe o comando, resultado e bloqueios reais. Não marque TODO como DONE sem verificação.
5. Atualize memória e contexto; preserve o planejamento completo no PLAN e decisões em ADRs. Um plano não exige nova versão. Bump apenas quando solicitado/entregue gameplay ou outra release.
6. Em nova versão, use npm version X.Y.Z --no-git-tag-version e sincronize banner, memória e novidades.txt. O workflow publica quando package.json aumenta na main.
7. Entregue arquivos alterados para upload manual; se o responsável solicitar GitHub, faça commit pequeno descritivo após revisar o diff e preserve o histórico existente. Não apague, force-push ou publique fora do fluxo combinado.
8. Nunca versionar tokens, arquivos .env, node_modules, dist, backups privados ou credenciais. Dependências fixadas em package-lock.json. Assets originais/licenciados.
