# Contexto ativo — GENESIS

> Ponto de partida de cada sessão. Resume o estado real; detalhes ficam nos documentos específicos.

## Objetivo permanente
Criar um jogo original de exploração e simulação cósmica com intervenção divina e evolução civilizacional aberta, sem uma última tecnologia fixa. Começar por Sol, Terra e Lua, com profundidade local antes da expansão para Sistema Solar, estrelas próximas, galáxias e universo.

## Estado atual
- Versão: v0.0.0 (planejamento).
- Implementado: documentação base, roadmap, registro de decisões e fluxo de contribuição.
- Não implementado: motor de jogo, código de simulação, renderização, assets, testes do jogo, salvamento ou qualquer sistema jogável.
- GEN-001 em andamento: recomendação Godot 4.8 .NET + C# / .NET 10 LTS, com Core independente da engine; Unity DOTS é principal alternativa. ADR-0001 compara opções e riscos.
- Não há benchmark ou requisito de hardware confirmado.

## Próxima tarefa
**GEN-001 — Validar stack e ambiente de desenvolvimento.**
Confirmar plataforma/hardware-alvo com o responsável e disponibilizar Godot .NET + SDK .NET. Preparar solução mínima Core + Tests + Game, compilar e verificar teste determinístico e cena mínima; documentar setup e plano de benchmark. O ambiente atual possui Godot padrão 4.8, mas não .NET SDK/editor .NET.

Concluída quando: a stack estiver registrada em ADR, a configuração reproduzível estiver documentada e o teste/projeto mínimo tiver resultado verificável.

## Restrições essenciais
- Foco inicial: Sol, Terra e Lua; nenhuma expansão cósmica antes da base.
- Simulação independente da renderização.
- Seeds explícitas, tempo simulado controlado, estado versionado.
- Evolução aberta por propriedades, dependências e efeitos; conteúdo procedural não é só texto.
- Desenvolvimento incremental; uma tarefa verificável por vez.
- Não imitar assets, interfaces ou código de outros jogos.

## Em aberto
- Escolha final do motor e linguagem.
- Máquina-alvo, escala e orçamento de desempenho.
- Direção artística; fidelidade física versus jogabilidade.
- Política de licenciamento e publicação.
- Repositório remoto: Ensh1ttificati0n/genesis (privado, branch main); acesso de leitura/escrita confirmado.

## Referências
- `docs/ROADMAP.md`: tarefas e marcos.
- `docs/DESIGN.md`: visão e regras.
- `docs/ARCHITECTURE.md`: contratos técnicos propostos.
- `docs/adr/0001-stack-inicial.md`: decisão pendente.
- `git log -5 --oneline`: histórico recente, se necessário.

## Verificação mais recente
- Links do README, limite de linhas do contexto e unicidade dos IDs do roadmap verificados.
- Pesquisa comparativa com documentação primária concluída; `godot --version` confirmado. Nenhum build/teste C# ou benchmark executado por falta da edição .NET e SDK.
