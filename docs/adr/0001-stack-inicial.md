# ADR-0001 — Stack inicial de desenvolvimento

- Data: 2026-12-30
- Status: **Proposta recomendada — confirmação e protótipo pendentes**
- Relacionado: GEN-001

## Contexto e critérios
GENESIS começa com Sol, Terra e Lua; no futuro simulará ecossistemas, populações, ciência aberta, sistemas estelares e galáxias. O principal risco de longo prazo é o custo de atualizar estados, não apenas desenhar objetos. A arquitetura deve permitir testes sem interface, múltiplos níveis de simulação, paralelismo previsível, coordenadas hierárquicas, persistência versionada e iteração incremental.

Prioridades: escalabilidade da simulação/uso de memória; separação do núcleo e manutenibilidade; capacidade gráfica e precisão espacial; ferramentas/testes; custo, dependência de fornecedor e sustentabilidade. Avaliação qualitativa de adequação, não benchmark.

## Opções comparadas

| Stack | Pontos fortes | Riscos/limitações | Adequação |
| --- | --- | --- | --- |
| **Godot 4 .NET + C# puro** | Motor aberto MIT; 3D, ferramentas e acesso ao código; núcleo .NET testável sem Godot; MultiMesh e shaders para visualização em lotes. | Não traz equivalente integrado a todo o DOTS; construir/medir armazenamento de dados e scheduler; atenção a GC, marshaling e APIs não thread-safe; sem exportação web C# em Godot 4. | **Recomendada para validar primeiro** pelo equilíbrio entre autonomia, iteração e desempenho alcançável. |
| **Unity + C# / DOTS** | ECS, Job System e Burst (compilação otimizada de código suportado); forte opção para muitas entidades detalhadas e ferramentas maduras. | Mais acoplamento ao ecossistema caso o núcleo dependa de Entities/Burst; custo e termos de licenciamento devem ser revistos oportunamente; curva arquitetural maior. | **Principal alternativa**, especialmente se testes apontarem necessidade de ECS integrado e maior throughput local. |
| **Unreal Engine + C++** | C++ nativo, MassEntity, Large World Coordinates e renderização avançada. | Integração/builds e desenvolvimento de ferramentas mais complexos para equipe pequena; alto custo potencial de produção; renderizar com precisão global também tem custo. | Boa se fidelidade audiovisual AAA se tornar a prioridade, não solução automática para a simulação. |
| **Bevy + Rust** | ECS e paralelismo centrais; linguagem nativa sem coletor de lixo, foco em dados; código aberto. | O próprio projeto alerta para lacunas de ferramentas e mudanças de API; maior investimento em editor, UI e integração. | Candidato experimental; não preferido na primeira entrega. |
| **Godot GDScript / web TypeScript** | Iteração rápida e, no caso web, distribuição de protótipos mais fácil. | Não são a primeira escolha para o núcleo numérico/persistente que pretendemos validar; limites específicos de runtime/plataforma exigiriam outra avaliação. | Opções para ferramentas/protótipos específicos ou se navegador for requisito. |
| **C++/Rust + motor próprio** | Controle máximo sobre memória, representação e scheduler. | Teríamos de desenvolver e manter também editor, renderização, pipeline de assets e plataformas, desviando recursos do jogo. | Fora da primeira fase; módulos nativos são uma opção se houver gargalos medidos. |

Não se conclui que Godot, Unity ou C++ sejam universalmente mais rápidos. Um motor gráfico não resolve automaticamente uma simulação global complexa; a comparação dependerá de cargas próprias e hardware-alvo.

## Decisão proposta
Validar **Godot 4.8 .NET + C# sobre .NET 10 LTS** para desktop x64; Windows como primeiro alvo sugerido, a confirmar com o responsável. Linux também é desejável para testes headless. Fixar a versão exata do SDK, editor e dependências somente após instalação e smoke test (documentação Godot 4.8 indica SDK .NET 10 ou posterior).

- `Genesis.Core`: biblioteca .NET sem dependência de Godot, tipos do motor, relógio real ou GPU; pode rodar e ser testada via CLI.
- `Genesis.Game`: projeto Godot .NET que consome snapshots, envia comandos e gerencia câmera, UI, visual, áudio e nós de cena.
- `Genesis.Tests`: testes do Core; usar um framework .NET consolidado (ex.: xUnit), fixar versão após validar restauração.
- `Genesis.Benchmarks`: harness independente quando houver cargas representativas; registrar ambiente e comandos.
- C# é a linguagem principal. Não adicionar GDScript/Rust/C++ por antecipação. Se testes revelarem gargalo que estrutura de dados, batching, algoritmos e SIMD não resolvem, avaliar biblioteca nativa com fronteira pequena e operações em lote. GDExtension é opção para integrações específicas do Godot.

## Estratégia de escalabilidade desde o início
1. **Escalas espacial e temporal separadas:** física/orbitais do núcleo em double e unidades consistentes; referenciais hierárquicos estrela/sistema/planeta/região, transformados para coordenadas próximas à câmera. Não representar o universo inteiro em uma única cena ou vetor global. Large World Coordinates de Godot requer build específico do editor/templates e tem custos; não ativar por padrão.
2. **Dados, não objetos de cena:** IDs estáveis, structs/arrays e armazenamento contíguo para componentes quentes; preferir operações em lote. Evitar um Node, GameObject ou classe alocada a cada tick por ser/estrela.
3. **Granularidade adaptativa:** representar civilizações distantes por populações e eventos agregados, regiões ativas por grupos/agentes; manter invariantes e história, sem vincular o estado à visibilidade do jogador.
4. **Concorrência controlada:** iniciar com loop fixo e ordenado. Paralelizar somente operações independentes por região; RNG por domínio, comandos ordenados e redução estável. UI e árvore de cena são atualizadas pela camada gráfica, sem workers manipulando nós de forma insegura.
5. **Gerência de memória:** buffers reutilizados, slices/chunks, evitar alocações por entidade por tick; medir GC, memória residente e custo por tick. Não confundir objetos desenhados com indivíduos efetivamente simulados.
6. **Evolução aberta:** grafo de conhecimento/capacidades com geração de candidatos sob demanda; deduplicação e orçamentos de pesquisa; não enumerar todo o espaço combinatório. Persistir resultados e versões, não manter todo passado em RAM.
7. **Renderização por lotes:** setores, culling, instâncias/MultiMesh e shaders. Não usar a engine de física geral como solver orbital de todo o universo.

## Riscos e mitigação
- **GC e interop:** Core usa coleções .NET e tipos próprios; transferências para Godot em snapshots/lotes, sem chamadas por indivíduo; validar alocação em cargas quentes.
- **Precisão:** coordenadas locais e teste de transformação entre referenciais; documentar unidade e tolerância. Double não oferece precisão arbitrária em toda escala cósmica.
- **Crescimento de CPU:** índices espaciais, ações/eventos agendados, evitar relações todos-com-todos; benchmark com distribuição heterogênea. ECS integral é decisão posterior guiada por evidência.
- **Dependência de engine:** núcleo compilável/testável sem projeto gráfico. Migração de apresentação ainda custará esforço, mas não exigirá reescrever todas as regras.
- **Plataforma/licença:** Godot MIT exige avisos de licença aplicáveis ao distribuir o motor; jogo não precisa herdar MIT. Caso browser ou consoles se tornem requisitos, reavaliar exportação antes de consolidar.

## Validação GEN-001 (pendente)
- Confirmar hardware-alvo (CPU, GPU, RAM, SO), plataforma de lançamento e prioridade desktop versus web.
- Instalar/confirmar Godot 4.8 .NET x64 e SDK .NET 10 LTS; registrar versões exatas (`godot --version`, `dotnet --info`). Não exigir versões inexistentes ou não testadas.
- Criar solução mínima Core + Tests + Game com um teste determinístico simples fora do motor.
- Compilar em Release, executar testes e abrir cena mínima no editor/rodar headless de forma verificável.
- Propor benchmark sintético de 10 mil, 100 mil e 1 milhão de registros ativos (sem prometer que esses números são viáveis para civis completos). Comparar tempo de tick p50/p95, throughput, memória/alocação, GC e hashes de estado com mesma seed; aquecimento e repetições. Delimitar operações por registro e distinguir carga sintética do jogo real.
- Medir renderização separadamente (frame time CPU/GPU, p95, número de instâncias visíveis); testar um cenário de stress e um de precisão local. Fixar metas após identificar máquina-alvo.
- Caso o núcleo .NET ou o renderer não atinjam metas acordadas, reproduzir a carga relevante com Unity DOTS ou alternativa nativa, atribuindo gargalos a algoritmo, memória, interop ou renderização. Não trocar stack só por microbenchmark isolado.

## Verificações de ambiente em 2026-12-30
Ambiente de trabalho Linux x86_64: `godot --version` retornou `4.8.stable.official.6b1d9928d` (binário padrão em `/opt/godot/4.8/`); `dotnet` e edição .NET não detectados; Unity/Unreal e Rust não detectados. Portanto não foi possível compilar/executar projeto C# nesta sessão. Não foi executado benchmark do jogo nem comparativo.

## Fontes primárias consultadas
- [Godot C# basics — SDK e plataforma](https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/c_sharp_basics.html)
- [Godot C# collections — custo de marshaling](https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/c_sharp_collections.html)
- [Godot large world coordinates](https://docs.godotengine.org/en/stable/tutorials/physics/large_world_coordinates.html)
- [Godot thread-safe APIs](https://docs.godotengine.org/en/stable/tutorials/performance/thread_safe_apis.html)
- [Godot MultiMesh](https://docs.godotengine.org/en/stable/tutorials/performance/using_multimesh.html)
- [Godot GDExtension](https://docs.godotengine.org/en/stable/engine_details/engine_api/gdextension/what_is_gdextension.html)
- [Godot License](https://godotengine.org/license/)
- [Política de suporte .NET](https://dotnet.microsoft.com/en-us/platform/support/policy)
- [Microsoft: GC](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals) e [SIMD](https://learn.microsoft.com/en-us/dotnet/standard/simd)
- [Unity DOTS](https://unity.com/dots) e [ECS](https://unity.com/ecs)
- [Unreal MassEntity](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-mass-entity-in-unreal-engine) e [LWC rendering](https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-rendering-in-unreal-engine-5)
- [Bevy Quick Start — Stability Warning](https://bevy.org/learn/quick-start/introduction/)

## Consequências e status
A recomendação é uma hipótese técnica justificada, não decisão final sem confirmação e teste reproduzível. GEN-001 permanece em andamento; GEN-002 e implementação não são iniciadas. A escolha da licença do jogo permanece aberta.
