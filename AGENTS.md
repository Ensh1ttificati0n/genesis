# Instruções de trabalho — GENESIS

## Comece pequeno
- Leia este arquivo e `docs/CONTEXT.md`. Consulte `docs/ROADMAP.md` apenas para localizar a tarefa atual.
- Abra somente os arquivos necessários à tarefa. Use busca por símbolos, caminhos e IDs de tarefas; evite despejar diretórios, logs completos ou histórico inteiro no contexto.
- Antes de editar, confira `git status --short --branch` e a estrutura relevante. Preserve alterações existentes.
- Trabalhe em uma tarefa por vez. Registre o ID e os critérios de aceitação. Não antecipe fases sem necessidade.
- Se a solicitação conflitar com uma decisão registrada ou alterar o escopo, sinalize a divergência; não invente requisitos.

## Regras técnicas
- Separe motor de simulação, estado persistente e renderização. A simulação não depende de câmera, UI ou FPS.
- Use tempo simulado em passos controlados, seeds explícitas e geração reproduzível dentro da mesma versão de regras.
- Não acople sistemas a Terra, Sol ou Lua. Trate-os como dados de uma arquitetura expansível.
- Prefira testes pequenos e reproduzíveis, interfaces claras e dependências justificadas. Meça desempenho antes de otimizar.
- Não crie tecnologias apenas para preencher a árvore: cada descoberta implementada deve ter efeitos demonstráveis.
- Não execute writes externos, publique o jogo, altere licenças ou registre segredos sem autorização. Nunca versionar credenciais, tokens, saves privados nem arquivos de build.

## Feche cada tarefa
1. Execute os testes e verificações disponíveis e registre o resultado real. Não declare testes que não rodaram.
2. Atualize roadmap, changelog e ADRs somente se o estado, a entrega ou uma decisão realmente mudou.
3. Atualize `docs/CONTEXT.md` com estado efetivo, próximo objetivo, IDs relevantes, bloqueios e verificações. Mantenha no máximo 120 linhas e evite copiar documentos.
4. Faça commits pequenos e descritivos quando autorizado. Nunca reescreva histórico compartilhado sem solicitação.
5. Na próxima sessão, use o contexto versionado, não a lembrança de conversas antigas. A fonte de verdade é o repositório atual.

## Leitura sob demanda
- Game design e comportamento: `docs/DESIGN.md`.
- Contratos, determinismo, persistência e desempenho: `docs/ARCHITECTURE.md`.
- Decisões e alternativas: `docs/adr/`.
- Processo, commits, revisão e branches: `CONTRIBUTING.md`.
