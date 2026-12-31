# Changelog

## [0.1.5] — Atualizações públicas no launcher

- A consulta automática ao abrir o launcher e o download de novas versões usam o GitHub público, sem login nem token.
- A instalação continua exigindo confirmação. Se a consulta falhar, é possível jogar offline e tentar de novo.
- A migração sem credenciais de um launcher com canal privado requer o instalador público uma vez.

## [0.1.4] — Do Sistema Solar à primeira aldeia

A câmera percorre o Sistema Solar até a superfície terrestre. O jogador pode ajustar órbitas, observar o gelo e criar habitantes que constroem aldeias. Esta versão reúne as etapas abaixo.

### GEN-SIM-001

- Cada aldeia consulta os próprios moradores para distribuir casas e formar famílias. As rotas usam tabelas locais compactas. As regras, o relógio e o limite de 500 pessoas permanecem iguais.

### GEN-GFX-002

- A aproximação revela relevo, vegetação, rochas, areia, espuma, profundidade e reflexos sobre a água. O gelo marinho exibe placas e fissuras.
- Árvores, frutos e pedras aparecem antes da fundação da aldeia. O desenho acompanha o esgotamento dos recursos e a rebrota. Caminhos se conectam nas células mais percorridas.

### GEN-CAM-001

- Zoom contínuo do Sistema Solar à superfície da Terra e de volta com a roda, os controles de zoom ou os atalhos de órbita e superfície.
- A câmera acompanha a região sob o cursor e reduz a curvatura do globo até revelar as células do terreno. O minimapa mostra o enquadramento atual, inclusive ao cruzar o meridiano de 180°.
- A Terra em foco também acompanha a orientação da câmera quando o WebGL2 está indisponível.

### GEN-GFX-001 · etapa 3B

- O Sol e os demais planetas ganharam esferas WebGL2 com rotação independente, texturas procedurais e iluminação conforme a posição solar. A reserva Canvas cobre os nove corpos.
- Saturno e Urano mostram os anéis dos dois lados do plano equatorial, com sombras recíprocas. A aproximação automática inclui a extensão dos anéis.
- As marcas de impacto acompanham a rotação e ficam ocultas no hemisfério oposto.

### GEN-GFX-001 · etapa 3A

- Os anéis de Saturno e Urano agora contam no espaçamento de órbitas circulares e elípticas.
- A Terra em WebGL2 mostra a mesma geografia da superfície, com rotação própria, nuvens, atmosfera, iluminação solar, gelo, plâncton e marcas de impactos. O desenho anterior continua disponível como reserva.

### GEN-GFX-001 · etapa 2
- Prévia de órbitas com bloqueio e indicação dos corpos em conflito. Validação da margem de segurança no reinício e ao desfazer.
- Corpos à frente do planeta em foco ficam translúcidos. Os nomes usam as dimensões do texto e evitam sobreposições. A resolução acompanha a densidade da tela.

### GEN-GFX-001 · etapa 1
- Arrastar sobre os planetas gira a câmera. O botão **Mover planeta** inicia o posicionamento orbital. Giro com inércia interrompida por clique, elevação limitada a ±88° e indicador de ângulos.

### GEN-CIV-001
- Criação de dez adultos na Terra com ou sem faísca. Fichas individuais, movimento em terra, necessidades, morte, trabalho, herança e crescimento.
- Alimento, madeira e pedra com reservas e transporte. Construção autônoma de fogueira, armazém e casas.
- Zoom até 64×, 100 ticks por ano e opção de 0,1 ano/s. Limite de 1 ano/s com habitantes. Reiniciar remove as aldeias e restaura os recursos.

### GEN-ARCH-000
- Consolidação da base Alpha 0.1.3 com a linha de clima e órbitas.

### GEN-ORBIT-001
- Implementada em [db5bb0f](https://github.com/Ensh1ttificati0n/genesis/commit/db5bb0ff3c669b8d6223ed37f51270ebb8dfb526).
- Sol e oito planetas com esferas em pixel art de 160 × 160, texturas procedurais, iluminação e anéis em camadas.
- Edição pelo botão **Mover planeta**, prévia circular ou elíptica, cancelamento, restauração da órbita anterior e reinício.

### GEN-CLIM-001
- Temperatura regional e média da Terra, ciclo de resfriamento e aquecimento e efeito térmico da poeira.
- Água líquida e gelo marinho visíveis na órbita, no mapa e no minimapa. Inspeção de temperatura e fase local.
- O clima mantém as regras anteriores de crescimento do plâncton.

## [0.1.3] — Terra navegável e geografia híbrida
- Terra global com continentes reconhecíveis, costas e ilhas procedurais, altitude, profundidade, oito terrenos e seis ambientes estáticos.
- Órbita, superfície, minimapa e marcas de impacto vinculados à grade de 1024 × 512. Zoom de 1× a 24×, passagem pelo antimeridiano e inspeção de células.
- Consultas por região e chunk. Novos testes de geografia e navegação, capturas automatizadas e comparação de desempenho com GEN-SURF-001.

### Navegação e simulação compartilhada
- Terra com superfície pixelada original, zoom no cursor, arrasto, setas, minimapa e retorno à órbita. A câmera da superfície conserva a posição entre visitas.
- Continentes e oceanos reproduzíveis. A água reflete a cobertura global de plâncton. O mapa mostra as marcas dos impactos e a poeira da mesma simulação.
- Testes de semente, navegação, reinício, relógio, história dos impactos e recuperação nas duas visualizações.

## [Planejamento — 2026-12-30, sem release]
- Direção corrigida: Terra com superfície 2D pixel art, estado compartilhado com a órbita e simulação de ecologia, agentes, sociedades e tecnologia aberta; universo procedural adiado até validar Terra e Sistema Solar.
- Síntese do estudo recebido e roteiro de implementação/validação em docs/PLANETA_VIVO.md, PLAN.md e ROADMAP.md. Alpha 0.1.2, versão e gameplay permanecem inalterados.

## [0.1.2] — Fenômenos naturais
- Meteoros, chuvas de meteoros e asteroides atingem todos os planetas em uma sequência reproduzível. O aviso acompanha o alvo e o histórico permite inspecionar os últimos 12 impactos.
- Crateras, poeira e resfriamento nos rochosos. Vórtices e aquecimento temporário nos gigantes. A câmera acompanha o movimento orbital do planeta selecionado.
- A perda de plâncton depende da intensidade do impacto. A luz disponível determina dormência e recuperação. O relógio continua durante a recuperação.
- Testes de intervalos longos, efeitos dos impactos, pausa e reinício. A validação do aplicativo instalado inclui o primeiro impacto terrestre e a recuperação completa.

## [0.1.1] — Reinício e tempo contínuo
- Reiniciar exige confirmação e restaura o ano zero, a velocidade de 1 ano/s, a câmera, as órbitas e a Terra sem vida. Cancelar ou Esc preserva o progresso.
- O tempo avança por intervalos com precisão de milionésimos de ano. O relógio pausa com a confirmação aberta ou a janela oculta.
- A Terra mostra a idade da vida após a colonização dos oceanos. As dicas de navegação ficam sob o seletor de planetas para liberar a visão da Terra.
- O teste de atualização confere o SHA-256 do instalador anterior e testa o reinício da simulação após atualizar.

## [0.1.0] — Alpha
- Protótipo Electron/Canvas original com Sol e 8 planetas, câmera orbital, Terra habitável, faísca, aceleração temporal e oceanos ficando verdes por plâncton.
- Launcher, configuração de instalador Windows, atualização por GitHub Releases, workflow e memória viva espelhada.
- Corrigida a inicialização do launcher instalado após remoção de build pelo empacotador. O workflow separa compilação e publicação, valida o NSIS no Windows e verifica os arquivos enviados ao GitHub. A v0.1.0 foi reparada sem mover a tag original.
- Documentação do pivot de Godot para Electron, roadmap e contexto ativo.

## [Planejamento histórico da 0.1.0]
- Reset temporal (confirmar escopo), simulação de tempo contínua, fenômenos naturais, meteoros, mudanças do Sistema Solar, clima e congelamento/aquecimento da Terra; consequências para vida.
- Ideias detalhadas em docs/PLAN.md e roadmap. Nenhuma nova mecânica foi implementada nesta atualização de planejamento.

## Histórico
- Fundação documental v0.0.0 com GDD/TDD, decisões técnicas propostas e fluxo de trabalho. Godot/C# foi uma proposta anterior, substituída pelo ADR-0002.
