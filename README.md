# Calan: Jungle Quest

Jogo em Phaser 4 para o 2.º trabalho de Sistemas Multimédia. Projeto simples: HTML + JavaScript, sem ferramentas de build.

## Como correr
O jogo precisa de ser aberto através de um servidor local. Se abrires o `index.html` com duplo clique, o navegador bloqueia os ficheiros e o jogo não arranca.

**Opção A (VS Code):** instala a extensão *Live Server*, abre esta pasta, clica com o botão direito em `index.html` e escolhe *Open with Live Server*.

**Opção B (terminal):**
```bash
python3 -m http.server 8000      # ou: python -m http.server 8000
```
e abre http://localhost:8000 no navegador.

**Opção C (XAMPP):** com a pasta dentro de `htdocs`, abre `http://localhost/<caminho da pasta>/`. O ficheiro `.htaccess` diz ao Apache para o navegador não usar versões antigas dos ficheiros.

Com o servidor do Python, se mudares o código e o jogo continuar igual, recarrega com **Ctrl+F5** (o navegador guarda os ficheiros antigos em cache).

## Estrutura
- `index.html` — carrega o Phaser (`lib/phaser.min.js`) e o jogo (`src/main.js`)
- `src/scenes/` — cenas (Boot com a barra de pré-carregamento, Menu, Controlos ("Como jogar"), Opcoes, Game, Boss, HUD, GameOver e Toque, os comandos táteis)
- `src/entities/` — Calan (salas), CalanLateral (boss), Inimigo, Slime, Olho e Boss
- `src/config.js` — constantes (tile, escala, velocidades)
- `assets/` — folhas de sprites, cenário (`cenario/`), sons (`sons/`) e músicas (`musica/`)
- `relatorio/` — relatório final (`relatorio.html` e o PDF, com o diário em anexo) e as capturas usadas (`img/`)
- `ferramentas/` — scripts Python que geram os sons e as músicas e montam as folhas do cenário e do Calan.
  O cenário das salas foi feito com `montar_tileset.py` (chão, rochas e plantas do pack) e `gerar_cenario.py` (paredes, portões e escadas), e o `tiles.png` e o `escada.png` foram depois retocados à mão no Piskel (as rochas passaram a troncos e pilares desenhados por mim). Correr os scripts outra vez apaga esses retoques.

## Controlos
- Salas (vista de cima): setas ou WASD para andar, ESPAÇO ou J para atacar.
- Boss (vista lateral): setas/A-D para andar, CIMA ou W para saltar, ESPAÇO ou J para atacar.
- P põe o jogo em pausa. No ecrã de pausa: P ou o botão Continuar volta ao jogo; ESC ou o botão Menu sai para o menu.
- M liga e desliga o som durante o jogo (aparece "Som desligado" no HUD).
- ESC volta ao menu (nas salas, no boss e no ecrã de pausa). As teclas P, M e ESC são tratadas pelo HUD, que está aberto durante toda a partida.
- No menu: ENTER joga, C abre o "Como jogar" (objetivo e todas as teclas) e O abre as Opções. Também se pode clicar nos botões.

### Opções
- Volume da música e volume dos efeitos (0 a 10) e ligar/desligar todo o som.
- Dificuldade: Fácil, Normal ou Difícil. Multiplica a vida dos inimigos e do guardião por 0,5, 1 ou 1,5 (`DIFICULDADES` no `src/config.js`); a dificuldade adaptativa do boss continua a funcionar por cima. O ecrã de resultados mostra a dificuldade usada.
- Com o rato: botões - e +. Com o teclado: CIMA/BAIXO escolhem a linha e ESQUERDA/DIREITA mudam o valor.
- Enquanto se está nas Opções ouve-se a música, para ajustar o volume.
- As escolhas ficam guardadas no `localStorage` (`Opcoes.js`) e valem para as próximas vezes.

### Telemóvel / tablet
Num ecrã tátil aparecem comandos por cima do jogo (no PC não aparecem):
- Joystick: toca e arrasta na metade esquerda do ecrã para andar.
- ATACAR: botão vermelho à direita.
- SALTAR: botão azul, só na luta com o boss.
- MENU: canto superior direito; toca duas vezes para sair.
- PAUSA: por baixo do MENU; abre o ecrã de pausa, com os botões Continuar e Menu.
- No menu e no fim da partida, toca nos botões (Jogar, Como jogar, Opções). Joga-se com o telemóvel na horizontal.
- Para testar os comandos no PC: `index.html?toque=1`.

Para jogar no telemóvel com o XAMPP ou com o servidor do Python, o telemóvel tem de estar na mesma rede Wi-Fi:
abre `http://<IP do computador>:8000` (o IP vê-se com `ipconfig` no Windows).

## Vida
- O Calan tem 6 corações. Ao passar para o nível 2, a vida volta ao máximo.
- Quando perde um coração, ele fica branco por um instante. Com 1 só coração, o último pisca.
- Depois do primeiro golpe, cada inimigo mostra por cima da cabeça um quadradinho por cada ponto de vida.
- Cada inimigo derrotado pode deixar um coração (+1 vida), que fica no chão 8 segundos: 12% de probabilidade sem espada e 8% com a espada. Com a vida cheia, vale pontos. Valores em `CORACAO`, no `src/config.js`.

## Baús
- A sala do tesouro de cada nível tem um baú (+500 pontos e +1 coração; no nível 1 guarda também a espada).
- Os outros becos sem saída têm 50% de probabilidade de esconder um baú extra: moedas (+200) ou, mais raramente, uma poção (+1 coração). Os valores estão em `BAUS_EXTRA`, no `src/config.js`.
- No minimapa, um ponto amarelo marca um baú por abrir numa sala já limpa.

## Som e música
- Cada parte do jogo tem a sua música de fundo em loop: nível 1 (aventura), nível 2 (sombria, com pingos de água) e boss (rápida). No menu e nos resultados não há música.
- As músicas são originais, geradas com `python ferramentas/gerar_musica.py assets/musica`; os efeitos com `python ferramentas/gerar_sons.py assets/sons`.
- A música de cada nível está em `musica`, nos `NIVEIS` do `src/config.js`.

## Espada
O Calan começa a lutar só com as mãos (golpe curto, 1 de dano). A espada está no baú da sala do
tesouro do nível 1, que é opcional (fica num beco sem saída). Com a espada, o golpe tem mais
alcance e tira 2 de dano. O guardião adapta-se: com a espada tem o dobro da vida.
Os valores das duas armas estão em `ARMAS`, no `src/config.js`.

## Guardião (boss)
- Duas variantes com o mesmo sprite: **Tanque** (cor de ferrugem, prefere esmagar com as mãos) e **Ágil** (azul gelo, prefere lançar feitiços). A cor de cada uma está em `cor`, no `BOSS` do `src/config.js`.
- A variante é escolhida pelo desempenho nos níveis 1 e 2 (`Metricas.js`), e o fator (0,8 a 1,5) ajusta a vida, a velocidade e a frequência dos ataques.
- As mãos e os feitiços apontam para onde o Calan vai estar (`previsao`), e os feitiços atravessam as plataformas: não basta correr nem esconder-se por baixo delas.
- A melhor altura para bater no guardião é quando ele desce até ao chão (`janela`, em ms, no `BOSS`).

## Atalhos de teste
- `index.html?boss=tanque` ou `index.html?boss=agil` — começa logo na luta com o boss, com essa variante e fator 1.
- `index.html?boss=1` — começa no boss e deixa as métricas escolherem a variante.
- Juntam-se à semente: `index.html?seed=42&boss=agil`.

## Semente (seed)
Cada partida usa uma semente ao acaso, mostrada no HUD. Para repetir um mapa, abre `index.html?seed=42`.

## Estrutura dos sistemas
- `src/sistemas/Aleatorio.js` — números aleatórios com semente
- `src/sistemas/GeradorNivel.js` — geração procedimental do mapa e das salas (conceito 1)
- `src/sistemas/Orcamento.js` — inimigos por orçamento de dificuldade (conceito 2)
- `src/sistemas/Metricas.js` — desempenho do jogador, variante e fator do boss (dificuldade adaptativa)
- `src/sistemas/GeradorArena.js` — plataformas da arena do boss geradas com semente e verificadas
- `src/sistemas/Toque.js` — deteta ecrãs táteis e guarda o estado do joystick e dos botões
- `src/sistemas/Partida.js`, `Recordes.js`, `Sons.js`
- `src/sistemas/Opcoes.js` — volumes, som ligado/desligado e dificuldade, guardados no `localStorage`
- `src/sistemas/Botao.js` — botão dos menus (rato e toque)
- `src/sistemas/Ecra.js` — câmara das cenas de jogo e texto flutuante ("+100"), partilhados pelas salas e pelo boss
