# Arquitetura técnica (TDD — proposta)

> Princípios técnicos históricos anteriores à Alpha Electron. A stack/estrutura ativa é definida por [ADR-0002](adr/0002-electron-alpha.md) e [PLAN.md](PLAN.md). Aplicar os princípios somente quando compatíveis com o HTML único.


## 1. Princípios
Simulação autoritativa e independente do frame rate; visualização e UI consomem snapshots e enviam comandos. Dados de planetas e entidades definem seu comportamento. As bibliotecas e a estrutura de projeto serão formalizadas após GEN-001.

## 2. Limites de módulos
- **Core:** identidade estável, relógio, seed/RNG, scheduler, comandos, eventos, contratos de estado.
- **Astronomy:** definições de corpos, parâmetros físicos, órbitas e rotação.
- **Planet:** terreno, regiões, clima, composição e recursos.
- **Life:** organismos, espécies, genética, demografia, ecologia.
- **Society:** assentamentos, população, economia, cultura e relações.
- **Knowledge:** descobertas, capacidades, dependências, pesquisa e efeitos.
- **Persistence:** metadados, snapshots, migrations e recuperação.
- **Presentation:** renderização, câmera, UI, controles, inspeção e efeitos.

Não implementar módulos antecipadamente só por terem sido nomeados. A direção de dependência é presentation -> simulação/contratos; Core não conhece gráficos.

## 3. Tempo e determinismo
- Passos de tempo de duração definida para a lógica; renderização interpola, quando necessário.
- Tempo astronômico e calendário são derivados de estado simulado, não do relógio do dispositivo.
- RNG explícito por seed e domínio (sistema, corpo, entidade ou evento). Evitar RNG global dependente da ordem de renderização.
- Ordem estável de comandos, entidades e eventos; registrar versões de geração.
- Testar que entradas e seeds iguais reproduzem resultados na mesma versão/ambiente. Determinismo bit a bit entre plataformas não é promessa nesta fase.
- Separar escalas e unidades físicas dos números usados na renderização; documentar conversões e aproximações.

## 4. Estado, entidades e persistência
Usar identificadores estáveis e tipos versionados. Estrutura conceitual inicial:
- UniverseState: seed, versão do esquema, versão das regras, tick.
- CelestialBody: id, tipo, parentId, massa, raio, parâmetros orbitais/rotação.
- PlanetRegion: bodyId, id, terreno e propriedades ambientais.
- Population/Species/Settlement: entidades futuras, com IDs estáveis e estado agregado.
- Discovery: id, pré-requisitos, capacidades, custos, efeitos e origem procedural.
- DomainEvent: tick, tipo, entidade(s) envolvida(s), dados estruturados.

Definir unidades, campos obrigatórios, versões e validações antes de estabilizar cada contrato. Salvamentos futuros devem incluir seed, regras e esquema; migrar explicitamente, sem sobrescrever arquivos incompatíveis. Snapshots e eventos não são arquitetura de event sourcing obrigatória; medir custos primeiro.

## 5. Escalabilidade
- Simulação de alta resolução apenas quando necessária.
- Regiões não observadas podem evoluir com modelos agregados, mantendo histórico e conservação de grandezas relevantes.
- Na mudança de resolução, reconciliar contagens, recursos, tempo e IDs que já existiam; não gerar um mundo divergente apenas porque a câmera mudou.
- Usar chunks/setores, geração preguiçosa e níveis de detalhe visual quando o protótipo exigir.
- Precisão e coordenadas em grande escala deverão ser testadas; considerar referencial local e deslocamento de origem na expansão futura.
- Concorrência e ECS são opções a medir, não requisitos de início. Começar por um loop simples determinístico.

## 6. Estratégia de testes
- Unitários: relógio, seed, cálculos com tolerâncias, regras e invariantes.
- Integração: criação de um sistema, comandos, avanço temporal e snapshots.
- Regressão: mesma seed e entradas; comparar estado segundo tolerância documentada.
- Persistência: round-trip, schema inválido e migrations.
- Desempenho: carga de trabalho e hardware registrados; custos por tick e render frame, memória e escala de entidades.
- Smoke test: projeto inicializa, interage e encerra corretamente.

Critérios e ferramentas de teste específicos serão definidos com GEN-001. Não declarar cobertura ou desempenho sem medições.

## 7. Registro de decisões
Decisões de difícil reversão têm ADR com contexto, opções, status, decisão e consequências. Arquitetura proposta não equivale a código implementado. Atualizar contratos e roadmap somente conforme marcos forem aceitos.
