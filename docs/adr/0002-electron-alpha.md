# ADR-0002 — Electron + HTML5 Canvas como stack do GENESIS

- Data: 2026-12-30
- Status: ACEITA por solicitação explícita do responsável
- Substitui: ADR-0001 (candidato Godot/C#; decisão não consolidada)

## Decisão
Executável desktop Electron com núcleo em index.html (HTML/CSS/Canvas/JavaScript embutidos), package.json como fonte da versão, launcher e IPC restrito, novidades.txt e releases Windows x64 via GitHub Actions. Memória no comentário inicial do HTML espelhada em GPT.md. Preservar a facilidade de iteração manual; GitHub pode ser atualizado diretamente quando solicitado.

## Consequências
- Plataforma inicial Windows x64. Prototipagem do HTML também possível no navegador.
- Não migrar para outra engine ou dividir o núcleo em múltiplos arquivos sem decisão explícita.
- Separação lógica dentro do HTML: estado, relógio, regras e renderização testáveis independentemente. Paralelismo, ECS, módulos nativos e otimizações ficam condicionados a evidências e autorização.
- Escalas cósmicas, vida e evolução aberta continuam objetivos de longo prazo, não funcionalidades presentes na Alpha.
- Atualizações privadas precisam de autenticação de leitura individual em runtime, nunca token embutido.
- Limitações verificadas: Chromium e empacotamento Linux testados; instalador Windows/auto-update real pendentes. Ver README, CONTEXT e PLAN.
