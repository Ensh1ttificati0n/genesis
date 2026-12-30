# ADR-0001 — Stack inicial de desenvolvimento

> **SUPERADO:** antes de consolidar Godot, o responsável escolheu Electron + Canvas. Ver [ADR-0002](0002-electron-alpha.md).


- Data: 2026-12-30
- Status: **Proposta — confirmação pendente**
- Relacionado: GEN-001

## Contexto
O jogo começa com simulação 3D de Sol, Terra e Lua e deverá crescer para ecossistemas, sociedades e escalas cósmicas. É necessário um motor separado dos gráficos, testes automatizados e boa iteração local.

## Opções
1. Godot 4 + C#: candidato principal para desktop, integração com renderização 3D e possibilidade de manter simulação em bibliotecas testáveis. Exige validar SDK, edição .NET, plataformas alvo, ferramentas e custo de integração.
2. Godot 4 + GDScript: prototipagem rápida e boa integração com engine; avaliar testabilidade e desempenho do núcleo.
3. Web (TypeScript + Three.js/WebGL): prototipagem acessível pelo navegador; avaliar persistência, limites de memória, execução paralela e escala.
4. Outras engines/frameworks: considerar somente se houver requisitos que inviabilizem os candidatos acima.

## Decisão proposta
Validar Godot 4 + C# primeiro, sem fixar versão de engine/SDK até verificar a máquina e a compatibilidade. Testar um núcleo mínimo independente de cena e uma cena 3D simples. Começar por componentes e loops claros; ECS, jobs paralelos ou otimizações especializadas dependem de medição.

## Consequências
- Nenhum código dependente de engine é obrigatório antes da decisão.
- A stack poderá ser substituída mediante evidência.
- Registrar versão exata, setup local, execução, teste e decisão final neste ADR ou em um ADR sucessor.
