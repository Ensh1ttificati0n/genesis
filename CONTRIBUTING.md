# Como desenvolver o GENESIS

## Fluxo incremental
1. Atualizar a branch local e verificar o estado. Não descartar alterações existentes.
2. Selecionar uma tarefa pelo ID do roadmap e confirmar critérios de aceitação.
3. Criar branch temática (`feat/gen-003-clock`, `fix/...`, `docs/...`).
4. Fazer alterações focadas, executar testes e registrar resultados.
5. Atualizar contexto ativo, changelog ou ADR quando necessário.
6. Commitar de forma atômica e revisar o diff.
7. Abrir pull request quando o remoto estiver configurado; mesclar apenas após revisão.

## Commits
Usar mensagens como `feat(core): implementa relógio simulado [GEN-003]`, `test(core): cobre pausa [GEN-003]` ou `docs: registra decisão de stack [GEN-001]`. Evitar commits gigantes, arquivos gerados e segredos.

## Revisões
O PR deve indicar objetivo, ID, alterações, testes reais, riscos e decisões pendentes. Se não houver teste disponível, explicar por quê. Nunca marcar como pronto algo sem critérios verificados.

## Contexto e economia de tokens
- Repositório é a memória durável. Conversas são auxiliares.
- Começar por `AGENTS.md` e `docs/CONTEXT.md` antes de carregar outros documentos.
- Consultar as partes necessárias de código, ADR ou design; preferir buscas pontuais e dados resumidos.
- Registrar o resultado no contexto e evitar repetir as mesmas especificações em diversos arquivos.
- Ao concluir uma tarefa, manter no contexto apenas a verdade atual e próximos passos; detalhes antigos ficam em commits e changelog.

## Uso de dependências
Fixar versões após selecionar stack. Documentar requisitos, motivo de cada dependência e licença. Usar assets originais ou devidamente licenciados. Não incluir binários pesados sem plano de armazenamento.
