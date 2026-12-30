# Design do jogo (GDD — vivo)

> Documento de visão anterior à Alpha Electron; preserve como referência histórica. O escopo, ordem de expansão e estilo ativos são definidos em [PLAN.md](PLAN.md).


## 1. Visão
GENESIS é um sandbox original no qual o jogador acompanha um universo autônomo e pode agir como observador, criador ou modificador. A experiência alterna escalas, da astronomia ao planeta e, posteriormente, à população e ao indivíduo.

O diferencial é a história emergente: civilizações não seguem uma sequência de eras obrigatória nem uma árvore tecnológica com final predefinido. O ambiente, as necessidades, os recursos e as decisões mudam sua trajetória. Algumas evoluem, outras estagnam, dividem-se ou desaparecem.

## 2. Pilares e ciclo de jogo
- Explorar e inspecionar objetos, condições planetárias, vida e sociedades.
- Observar a simulação avançar, pausar ou mudar a velocidade.
- Criar e modificar fenômenos/vida conforme os sistemas existirem.
- Acompanhar consequências e registros históricos.
- Retomar ou modificar a experiência preservada por salvamentos.

A primeira versão astronômica não terá civilizações. Cada etapa precisa ser divertida ou útil por si mesma e validar a base da próxima.

## 3. Ordem de expansão
1. Sol, Terra, Lua.
2. Superfície terrestre, ambiente e vida.
3. Populações, sociedades e evolução tecnológica.
4. Outros planetas e luas do Sistema Solar, incluindo colonização.
5. Estrelas vizinhas e sistemas procedurais.
6. Galáxias, exploração de grande escala e universo.

## 4. Terra, Sol e Lua
A primeira região oferece navegação entre corpos, seleção e inspeção, órbitas, rotação e controle temporal. Os modelos iniciais devem ser claramente separados da apresentação visual e rotulados quando aproximados. O projeto começa com parâmetros definidos e dados extensíveis; não é um simulador astronômico de precisão científica.

A superfície da Terra será usada para experimentar relevo, oceanos, atmosfera, clima e biomas; os parâmetros deverão poder variar em outros corpos sem código exclusivo.

## 5. Vida e civilizações (marcos posteriores)
- Biologia: atributos hereditários, mutações, reprodução, recursos e adaptação.
- Ecologia: disponibilidade de recursos, competição, relações tróficas e mudanças ambientais.
- Sociedades: organização, cooperação, demografia, produção, troca, migração, cultura e conflito abstrato.
- História: eventos estruturados, relações causais observáveis, inspeção de entidades e povos.
- Intervenção divina: criação, modificação ambiental e biológica, estímulo ao conhecimento e controle do tempo; cada poder terá efeitos e limites simulados.

## 6. Evolução sem ponto final fixo
Em vez de uma lista fechada de desbloqueios, modelar conhecimento e tecnologias como componentes tipados: domínio, requisitos, recursos, custo, capacidade produzida e consequências. Combinar capacidades anteriores, necessidades e descobertas para gerar candidatos.

Uma descoberta só é válida se:
- os requisitos estiverem satisfeitos;
- houver recursos/processos que a tornem possível;
- o resultado alterar pelo menos um sistema real (ex.: energia, produção, transporte, sobrevivência, pesquisa);
- seus efeitos forem verificáveis e balanceáveis;
- sua identidade puder ser reproduzida por seed e regras.

A quantidade pode crescer proceduralmente sem promessa literal de infinitude computacional. O motor deverá controlar profundidade ativa, redundância, complexidade e novidade. Não definir eras como travas globais; civilizações poderão progredir de maneira irregular e até regredir.

## 7. Direção visual (proposta)
Espaço 3D com iluminação e leitura astronômica claras; superfície estilizada para garantir legibilidade e escala de simulação. Estilo e fidelidade final dependem de protótipo e desempenho. Assets originais ou licenciados.

## 8. Fora do escopo atual
Multijogador, universo totalmente explorável, civilizações completas, viagem interestelar e megaconstruções não pertencem às primeiras versões. Não comprometer datas, volume de conteúdo, escala de entidades ou performance antes de testes.
