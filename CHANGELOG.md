# Changelog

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

## [Planejamento — não implementado]
- Reset temporal (confirmar escopo), simulação de tempo contínua, fenômenos naturais, meteoros, mudanças do Sistema Solar, clima e congelamento/aquecimento da Terra; consequências para vida.
- Ideias detalhadas em docs/PLAN.md e roadmap. Nenhuma nova mecânica foi implementada nesta atualização de planejamento.

## Histórico
- Fundação documental v0.0.0 com GDD/TDD, decisões técnicas propostas e fluxo de trabalho. Godot/C# foi uma proposta anterior, substituída pelo ADR-0002.
