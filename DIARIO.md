# Diário de desenvolvimento

## Sessão 1 — 13 de novembro de 2026
**Objetivo:** relatório inicial e repositório.

**Atividades realizadas:**
- Escrevi o relatório inicial (objetivo do jogo, funcionalidades, protótipo de baixa fidelidade com dois ecrãs).
- Criei o repositório no GitHub: https://github.com/rodrigo09malheiro/Calan-JungleQuest

**Decisões:**
- Tema sorteado: geração procedimental de mundos e desafios.
- Dois conceitos técnicos: geração procedimental das salas e desafios por orçamento de dificuldade; o desempenho nos níveis decide a variante do boss.
- Duas vistas: top-down nas salas e lateral na luta com o boss.

## Sessão 2 — 17 de novembro de 2026
**Objetivo:** primeiro sprite do Calan.

**Atividades realizadas:**
- Primeira versão do Calan no Piskel.

## Sessão 3 — 18 de novembro de 2026
**Objetivo:** estilo do Calan (cabelo e barrete).

**Atividades realizadas:**
- Refiz o cabelo do Calan num estilo mais desgrenhado, nas vistas de frente, lado e costas.
- Acrescentei um barrete numa camada à parte, para o poder tirar ou mudar sem refazer o resto.

**Problemas:**
- As vistas de frente e de lado não batiam certo (volume e comprimento do cabelo diferentes).

**Solução:**
- Mantive o volume da vista de frente e reduzi o da vista de lado.

### Uso de IA
- Ferramenta: Claude (Anthropic).
- Finalidade: imagens de referência para o cabelo e o barrete; comparação das vistas.
- O que alterei/validei: nada.

## Sessão 4 — 19 de novembro de 2026
**Objetivo:** folha de sprites final do Calan.

**Atividades realizadas:**
- Juntei as animações do Calan numa só folha (parado e andar em frente, lado e costas).
- Várias versões do barrete até à versão final.

**Decisões:**
- Uma só folha com todas as animações, com células do mesmo tamanho e os pés alinhados no fundo.
- O lado esquerdo é o lado direito espelhado (`setFlipX`), para não desenhar mais frames.

### Uso de IA
- Ferramenta: Claude (Anthropic).
- Finalidade: revisão da folha de sprites (alinhamento dos pés, frames em falta) e explicação de como carregar uma spritesheet no Phaser.
- O que alterei/validei: Refiz o cabelo e juntei as animações.

## Sessão 5 — 20 de novembro de 2026
**Objetivo:** ataque do Calan e boss.

**Atividades realizadas:**
- Frames de ataque do Calan (frente, lado e costas), que completam a folha 4x4 de células 34x34.
- Espada e arcos do golpe (`efeitos_calan.png`).
- Sprite do boss.
- Descarreguei o pack *Pixel Crawler - Free Pack* (Anokolisa) para o cenário.

## Sessão 6 — 24 de novembro de 2026
**Objetivo:** primeiro inimigo.

**Atividades realizadas:**
- Sprite do slime, com 4 frames (redondo, achatado, muito achatado e esticado para o salto).

## Sessão 7 — 26 de novembro de 2026
**Objetivo:** jogo jogável com os dois conceitos técnicos, cenário e documentação.

**Atividades realizadas:**
- Sprite do olho de chamas (4 frames: dois a flutuar, um a carregar o tiro e um atordoado).
- Projeto Phaser 4 só com HTML e JavaScript, com o Phaser numa cópia local em `lib/`. Cenas Boot, Menu, Game, HUD e GameOver.
- Gerador de números com semente (`Aleatorio.js`, algoritmo mulberry32). Com `index.html?seed=42` a partida repete-se igual.
- Gerador de níveis (`GeradorNivel.js`): salas colocadas numa grelha por crescimento aleatório, com ligações extra para haver ciclos. Uma pesquisa em largura (BFS) confirma que todas as salas são alcançáveis e dá a distância de cada uma à entrada. A saída fica na sala mais longe; o tesouro num beco sem saída.
- Pedras ao acaso em cada sala, com um *flood fill* a confirmar que todo o chão e todas as portas continuam ligados.
- Orçamento de dificuldade (`Orcamento.js`): cada sala recebe pontos (mais longe da entrada = mais pontos) e gasta-os em inimigos com custos diferentes (slime 2, olho 3).
- Ataque do Calan com ESPAÇO (frames 9 a 11 e arco da espada); zona de dano com `physics.overlapRect`.
- Inimigos: classe base `Inimigo` e subclasses `Slime` (persegue aos saltos) e `Olho` (mantém distância e dispara bolas de fogo).
- Portas fecham enquanto há inimigos; baú na sala do tesouro; escada na sala de saída leva ao nível 2.
- HUD numa cena paralela (vida, pontos, nível, seed, minimapa). Pontuação: inimigos, tesouros, bónus de rapidez e de sala sem dano, bónus de nível.
- Métricas do desempenho (`Metricas.js`) com o cálculo do fator e da variante do boss (mostrado no fim; a luta ainda não existe).
- Efeitos sonoros gerados por um script Python (`ferramentas/gerar_sons.py`) e carregados com `this.load.audio`.
- Melhores pontuações em `localStorage` (`Recordes.js`).
- Cenário: script `ferramentas/montar_tileset.py` que copia tiles do Pixel Crawler para `assets/cenario/tiles.png`; as salas passaram a ter relva, tijolo, muros, rochas, porta e plantas, com um cenário diferente por nível.
- Mudei o projeto da subpasta para a raiz do repositório.
- Comentei o código e escrevi a declaração de utilização de IA.

**Problemas:**
- A primeira versão do projeto usava o Vite, que eu não conhecia das aulas.
- Depois de algumas mudanças de sala o jogo congelava com o erro `Cannot read properties of undefined (reading 'size')`.
- Alguns tiles de relva eram mais escuros e o chão parecia um xadrez.

**Solução:**
- Passei para uma versão simples, só com HTML e módulos JavaScript, servida com `python -m http.server`.
- O `scene.restart()` reutiliza o mesmo objeto da cena, por isso `this.projeteis` ainda apontava para o grupo da sala anterior, já destruído. Passei a criar todos os grupos de novo em cada `create()`.
- Fiquei só com os tiles de relva da mesma tonalidade.

**Decisões:**
- Cada sala é uma reinicialização da `GameScene`; o estado da partida vive num objeto `Partida` guardado no `registry`.
- Cada nível usa uma semente derivada da semente da partida, para o nível 2 não depender do que aconteceu no nível 1.
- A grelha de colisões ficou igual com o cenário novo (1 tile = 1 bloco); só mudou o desenho.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: geração do código (gerador, orçamento, inimigos, HUD, sons, cenário), depuração do erro acima, comentários e organização deste diário.
- O que alterei/validei:
  - Rejeitei a primeira versão com Vite e escolhi a versão só com HTML e JavaScript, que uso nas aulas.
  - Escolhi o pack Pixel Crawler para o cenário e pedi para o integrar nas salas.
  - Pedi para mudar o projeto da subpasta para a raiz do repositório.
  - Revi e aprovei cada commit antes de ser enviado para o GitHub.

## Sessão 8 — 27 de novembro de 2026
**Objetivo:** luta com o boss em vista lateral e dificuldade adaptativa.

**Atividades realizadas:**
- Imagem de proposta da arena (cripta com tiles do Pixel Crawler), aprovada antes de programar.
- `GeradorArena.js`: as plataformas da arena são geradas com a semente, dentro das regras da variante (Tanque: mais altas e afastadas; Ágil: mais baixas e próximas), e uma pesquisa em largura (BFS) confirma que todas se alcançam a saltar a partir do chão. Testado com 1000 sementes: nenhuma precisou da arena de reserva.
- `CalanLateral.js`: andar, saltar (com salto variável e uma pequena margem depois de sair de uma plataforma) e atacar, com gravidade só nesta cena.
- `Boss.js`: caveira a flutuar com duas mãos e três ataques: esmagar (a mão roda, treme como aviso e cai a pique até ao chão ou à plataforma de baixo), feitiço (as duas mãos lançam feitiços em leque, que ganham potência a meio do trajeto) e descer (a caveira desce e fica vulnerável). Abaixo de metade da vida entra em fúria (cara ferida, ataques mais rápidos, 3 feitiços em vez de 2, as duas mãos esmagam).
- Cada frame do `boss.png` tem um uso definido (`FRAMES_BOSS` em `Boss.js`): cara normal, cara ferida, cara de ataque; mão normal, mão a cair (rodada -90º), mão a lançar feitiço; feitiço, feitiço forte; e a sequência de impacto (3 frames) quando um feitiço acerta no Calan.
- Dificuldade adaptativa ligada ao jogo: as métricas dos níveis 1 e 2 escolhem a variante (Tanque ou Ágil) e o fator (0,8 a 1,5), que multiplica a vida e a velocidade dos feitiços e encurta as pausas entre ataques. A variante muda também a escolha dos ataques e a arena.
- HUD com barra de vida do guardião e caixa de mensagem (desempenho e variante, à entrada).
- Sons novos: impacto, salto e vitória. Atalhos de teste `?boss=tanque` e `?boss=agil`.

- Depois de testar, revi os ataques: mudei o uso dos frames do boss, a rotação da mão, o número de feitiços e o tamanho dos feitiços (reduzidos para 60%, porque o desenho era quase do tamanho do Calan).

**Problemas:**
- As plataformas mais altas ficavam à altura da caveira, por isso subir para a atacar magoava sempre o Calan.
- As mãos e os feitiços atravessavam as plataformas.

**Solução:**
- A caveira só magoa quando cai a pique (ataque "descer"); a flutuar, tocar-lhe não tira vida. Subir às plataformas passou a ser a forma de a atacar.
- A mão calcula a primeira superfície por baixo dela (plataforma ou chão) e pára aí; ficar debaixo de uma plataforma protege do ataque. Os feitiços usam `overlap` com as plataformas e desfazem-se ao tocar-lhes, mesmo vindos de baixo (o `overlap` ignora a colisão "só por cima").

**Decisões:**
- As plataformas são geradas (e não fixas) para a arena também seguir o tema da geração procedimental.
- Plataformas atravessáveis por baixo para o Calan (colisão só por cima), para o salto ser mais fluido.
- 2 feitiços por ataque com o guardião calmo e 3 na fúria, nas duas variantes; a diferença entre variantes está na frequência, na velocidade e na escolha dos ataques.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: imagem de proposta da arena, código da BossScene, do boss, do Calan lateral e do gerador da arena, testes no browser e comentários.
- O que alterei/validei:
  - Aprovei a imagem da arena antes de se programar.
  - Testei a luta e defini o uso de cada frame do boss (caras, mãos, feitiço e impacto).
  - Pedi a mão a cair rodada -90º, 2 feitiços com o guardião calmo e 3 na fúria, e o ajuste dos tamanhos.
  - Pedi que as mãos e os feitiços não atravessassem as plataformas.

### Sessão 8 (continuação) — espada
**Objetivo:** espada como recompensa opcional do nível 1.

**Atividades realizadas:**
- Ideia minha: o Calan começa sem espada e encontra-a no baú do nível 1, depois de limpar a sala do tesouro.
- `ARMAS` em `config.js`: mãos (golpe curto, 1 de dano, arco pequeno) e espada (mais alcance, 2 de dano, arco grande). O golpe nas salas e no boss lê a arma da `Partida` (`partida.arma`).
- Ao abrir o baú do nível 1, a espada sai do baú e sobe por cima do Calan, com a mensagem "Encontraste a espada!". O baú continua a dar +500 pontos e +1 coração.
- Ícone da espada no HUD (escuro até ser encontrada), dica no menu e linha "Arma" no ecrã de resultados.
- O guardião adapta-se à arma: a vida é multiplicada pelo dano do Calan (com a espada tem o dobro), para a luta durar o mesmo número de golpes com ou sem espada.
- Desenhei no Piskel os ataques do Calan com a espada e juntei tudo num só ficheiro (`calan_vfinal2.piskel`, 19 frames): parado, andar, o murro em dois tempos (puxar e esticar o braço) e o ataque com espada, de frente, de lado e de costas. A folha do Calan é montada a partir desse ficheiro pelo script `ferramentas/montar_calan.py` (lê o `.piskel` diretamente) numa grelha 4x5.
- Sem espada, o golpe é a animação do murro (frames 9→12, 10→13, 11→14) com o arco pequeno; com espada, os frames 16, 17 e 18 com o arco grande.

**Problemas:**
- A caixa da mensagem "Encontraste a espada!" tapava a espada a subir, porque o baú fica no centro da sala.
- No ataque com espada para baixo, a espada fica abaixo dos pés. Para caber na célula de 34x34, o Calan estava desenhado 12 píxeis mais acima e, como a origem do sprite está nos pés, ia "saltar" em cada golpe.
- Ao testar no XAMPP apareceu uma "segunda cabeça" do Calan por baixo dos pés (gravei um vídeo do bug). O navegador estava a usar a folha antiga (células 34x34) e o `Calan.js` antigo guardados em cache, misturados com o código novo (células 34x46): cada frame lia 12 píxeis a mais e apanhava o topo do frame de baixo.
- Ao investigar, apareceu outro problema: o temporizador que termina um golpe podia disparar já durante o golpe seguinte e cortá-lo.
- Num segundo vídeo, o golpe para baixo era cortado e o Calan mexia-se sozinho. Pus uma "armadilha" na variável `aAtacar` para ver quem a mudava: era o próprio golpe. A zona de dano tocava na hitbox do Calan e, como ele também tem um método `levarDano`, era tratado como inimigo.

**Solução:**
- As mensagens do HUD passaram a aceitar uma altura (`y`); a da espada aparece na parte de baixo do ecrã.
- A folha do Calan passou a ter células de 34x46: os pés ficam sempre na linha 34 (`PES_CALAN` em `config.js`) e os 12 píxeis de baixo servem para a espada. A origem e a hitbox usam essa linha.
- `.htaccess` na pasta do jogo: o Apache envia `Cache-Control: no-cache`, por isso o navegador confirma sempre se os ficheiros mudaram. Na `BootScene`, as imagens e os sons são pedidos com `?v=<arranque>`, para nunca virem da cache (útil também com outros servidores).
- Cada golpe novo cancela o temporizador do golpe anterior.
- O golpe só atinge corpos do grupo dos inimigos (`this.inimigos.contains(alvo)`).
- A folha do Calan passou a vir só do meu ficheiro do Piskel (`calan_vfinal2.piskel`, que junta os frames antigos e os da espada), em vez de ser montada a partir de várias fontes. O arco do golpe passou a ficar centrado no meio do desenho do Calan (`CENTRO_CALAN` em `config.js`). Para isso foi preciso medir o centro de cada desenho de arco: no `efeitos_calan.png` os arcos não estão centrados nas células de 32x32, por isso a origem de cada arco passou a ser o centro do próprio desenho (`ARCO.centros`). Notei o problema ao testar e marquei numa imagem onde queria o arco.

**Decisões:**
- A espada é opcional: fica na sala do tesouro, que o gerador põe num beco sem saída. Quem explora (estilo cauteloso) fica mais forte; quem corre para a saída luta só com as mãos.
- O boss adapta-se a tudo: à variante e ao fator do desempenho, e também à arma do Calan.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: implementação da espada, do ícone no HUD, da adaptação do boss à arma e testes no browser.
- O que alterei/validei:
  - A ideia da espada no baú do nível 1 foi minha.
  - Decidi que a espada é opcional, que o boss se adapta a tudo e que o baú dá a espada e também os pontos e o coração.
  - Desenhei os frames de ataque com espada, juntei-os num só ficheiro do Piskel com os frames antigos e pedi que a folha do Calan viesse desse ficheiro.
  - Gravei vídeos dos bugs que encontrei ao testar.

### Sessão 8 (continuação) — Calan redesenhado com os golpes
**Objetivo:** acabar com os ajustes ao arco do golpe no código.

**Atividades realizadas:**
- Redesenhei o Calan no Piskel (`calan_vfinal3.piskel`) em células de 48x48, com os pés sempre na linha 35 e o corpo centrado. Os golpes já trazem o arco desenhado: murro (preparar 9-11, golpe 12-14) e espada (16-18), de frente, de lado e de costas.
- O `montar_calan.py` ficou mais simples: lê o tamanho das células do próprio `.piskel` e copia os frames para uma grelha, sem ajustes.
- Saiu do código o arco desenhado à parte (`ARCO` e os centros dos arcos de `efeitos_calan.png`). O código só trata da zona de dano (`ARMAS` em `config.js`).

**Decisões:**
- Desenhar o arco nos frames em vez de o posicionar no código: a posição é a do desenho e não há números para acertar.
- Mínimo de frames por direção: 1 parado, 2 a andar, e os golpes (2 no murro, 1 na espada).

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: verificar o novo Piskel (pés, centro, espaço na célula), adaptar o script e o código e testar no XAMPP.
- O que alterei/validei:
  - Redesenhei todos os frames do Calan com os golpes incluídos, depois de perguntar se isso resolvia os problemas do arco.

### Sessão 8 (continuação) — baús extra e nível 2 mais difícil
**Objetivo:** mais recompensas por explorar e um nível 2 mais exigente (ideias minhas).

**Atividades realizadas:**
- Baús extra: no `GeradorNivel`, cada beco sem saída que não é a sala do tesouro tem 50% de probabilidade (com a semente) de esconder um baú, com moedas (+200) ou, mais raramente, uma poção (+1 coração; com a vida cheia vale +100). Valores em `BAUS_EXTRA` no `config.js`. Em 300 sementes saem em média 0,33 baús extra no nível 1 e 0,67 no nível 2.
- Ao abrir um baú, o que se ganha sai do baú como ícone e sobe por cima do Calan (moeda, poção ou espada). Os ícones vêm do pack Pixel Crawler (`itens.png`, montada pelo `montar_tileset.py`).
- No minimapa, um ponto amarelo marca um baú por abrir.
- Inimigos do nível 2 com 1,5x a vida (`vidaInimigos` em `NIVEIS`): slime 2 -> 3, olho 3 -> 5. Os inimigos recebem a configuração do nível em vez de só a velocidade.

**Decisões:**
- O conteúdo dos baús extra é escolhido com pesos (3 moedas para 1 poção) para o jogo não ficar fácil demais.
- Mais vida no nível 2 dá mais valor à espada (com ela, o slime morre em 2 golpes em vez de 3).

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: procura dos ícones no pack, código dos baús extra e da vida por nível, testes no XAMPP.
- O que alterei/validei:
  - As ideias (mais baús nos becos sem saída, ícone a sair do baú, mais vida no nível 2) foram minhas; pedi para procurar os ícones no pack.

### Sessão 8 (continuação) — jogo menos difícil
**Objetivo:** depois de várias tentativas, nunca cheguei ao boss; o jogo estava difícil demais.

**Atividades realizadas:**
- A vida volta ao máximo ao passar para o nível 2 (`Partida.iniciarNivel`), com a mensagem "Vida recuperada".
- Cada inimigo derrotado pode deixar um coração (+1 vida), com a semente da partida (`rngJogo`): 12% sem espada e 8% com a espada (comecei com 15% para todos). O coração fica no chão 8 segundos e pisca antes de desaparecer; com a vida cheia vale 50 pontos. Valores em `CORACAO` no `config.js`; o desenho do coração é feito por código na `BootScene`.
- Aumentei o alcance do murro de 5 para 8 px.

**Problemas:**
- Os corações têm uma animação que repete para sempre; ao destruí-los, a animação continuava a apontar para um objeto que já não existia.

**Solução:**
- Antes de destruir um coração, paro as animações dele (`tweens.killTweensOf`).

**Decisões:**
- Das opções para facilitar (vida cheia no nível 2, corações dos inimigos, salas que se adaptam à vida, nível 2 mais leve), escolhi as duas primeiras.
- Propus menos corações com a espada (10% sem / 5% com); pelas contas (8,3 inimigos no nível 1 e 16,9 no nível 2, em média), isso dava menos de 1 coração no nível 2 com espada. Escolhi o meio-termo 12% / 8% (~1,4 corações no nível 2 com espada). Assim as recompensas também se adaptam ao poder do jogador.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: análise da dificuldade, propostas para a reduzir, código e testes no XAMPP.
- O que alterei/validei:
  - Joguei várias vezes, percebi que nunca chegava ao boss e escolhi quais das propostas aplicar.

### Sessão 8 (continuação) — versão para telemóvel
**Objetivo:** adaptar o jogo ao telemóvel, como pede o enunciado, com comandos táteis que só aparecem em ecrãs táteis (no PC fica tudo igual).

**Atividades realizadas:**
- `sistemas/Toque.js`: deteta se o ecrã é tátil (ponteiro principal "grosso", ou seja, o dedo) e guarda o estado dos comandos (joystick e botões). Atalhos de teste: `?toque=1` força os comandos no PC; `?toque=0` desliga-os.
- `scenes/ToqueScene.js`: cena por cima do HUD com um joystick na metade esquerda (a base aparece onde o dedo toca), o botão ATACAR à direita, o botão SALTAR só na luta com o boss e um botão MENU (toque duplo, no lugar do ESC). Aceita até 3 dedos ao mesmo tempo (`activePointers: 3`).
- O `Calan` e o `CalanLateral` leem o teclado e o `Toque`. Nas salas o joystick é analógico (inclinar pouco anda devagar); no boss basta incliná-lo para o lado. Os botões funcionam como o `JustDown` do teclado, e segurar SALTAR dá o salto mais alto, como a tecla.
- Menu e Game Over: no telemóvel as instruções falam dos comandos táteis e joga-se a tocar no ecrã (no Game Over há dois botões). O jogo tenta abrir em ecrã inteiro e na horizontal.
- `index.html`: sem zoom nem scroll ao tocar no jogo e, com o telemóvel na vertical, um aviso para o rodar.
- Testado no browser em modo PC (sem comandos) e a imitar um telemóvel na horizontal (joystick, ataque e salto) e na vertical (aviso).
- Publiquei uma versão de teste numa página privada para jogar no meu telemóvel; foi assim que encontrei o bug do inimigo a atravessar a parede (ver abaixo).
- Passei a trabalhar com pull requests no GitHub: as alterações ficam num ramo à parte e só entram no `main` depois do merge (PR #1: versão para telemóvel; PR #2: correção das paredes).

**Decisões:**
- Os comandos táteis ficam numa cena à parte, aberta pelo HUD: o resto do jogo não muda e no PC esta cena nunca abre.
- A deteção usa o tipo de ponteiro e não o tamanho do ecrã, para um portátil com ecrã tátil e rato continuar a ser tratado como PC.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: código dos comandos táteis, adaptação do menu e do ecrã de resultados e testes a imitar um telemóvel.
- O que alterei/validei:
  - Pedi a versão para telemóvel com joystick e botões só quando são precisos, sem mudar nada no PC.
  - Joguei no meu telemóvel (nível 2 com a espada) para validar os comandos táteis.
  - Dei acesso ao repositório (app Claude no GitHub) e pedi os pull requests e os merges.

### Sessão 8 (continuação) — bug: inimigo a atravessar a parede
**Problema:** a jogar no telemóvel, um olho de chamas saiu da sala pela parede de baixo (tirei uma captura de ecrã).

**Causa:** no Arcade Physics, o `collider` só separa dois corpos se estiverem pouco sobrepostos (até ~4 px, o `OVERLAP_BIAS`). Se um empurrão (um golpe do Calan, outro inimigo) enterra o inimigo mais do que isso na parede, o `collider` deixa de o separar e o inimigo continua a andar através dela. O olho foge do Calan, por isso continua a andar para fora.

**Solução:** na `GameScene`, os limites do mundo físico passaram a ser o interior da sala (`physics.world.setBounds`, sem a parede de 1 tile à volta) e os inimigos têm `setCollideWorldBounds(true)`. Os limites do mundo corrigem a posição seja qual for a sobreposição, por isso servem de rede de segurança. O Calan não fica preso a estes limites, porque tem de passar pelas portas.

**Teste:** pus inimigos já enterrados na parede de baixo a andar para fora. Sem a correção saíam da sala; com ela, ficam no interior.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: diagnóstico do bug, correção e teste.
- O que alterei/validei: encontrei o bug a jogar no telemóvel e enviei a captura de ecrã.

## Sessão 9 — 2 de dezembro de 2026

### Espada sem arco
**Objetivo:** tirar o arco dos golpes de espada (ideia minha): um arco só faz sentido com mais frames de animação, e com um único frame ficava estranho.

**Atividades realizadas:**
- Redesenhei os 3 frames da espada no Piskel (`calan_vfinal4.piskel`): fica só a lâmina. O murro continua com o arco.
- Voltei a montar `assets/calan.png` com o `ferramentas/montar_calan.py`. Comparei com a folha anterior: só mudaram os frames 16 a 18 e os pés continuam na linha 35, por isso o código não mudou (só os comentários).
- A zona de dano da espada fica igual (alcance 15, lado 24), porque a lâmina chega ao mesmo sítio.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: montar a folha a partir do novo Piskel e confirmar que só os frames da espada mudaram.
- O que alterei/validei: o desenho no Piskel foi feito por mim.

### Sessão 9 (continuação) — cenário novo e escadas
**Objetivo:** renovar o aspeto das salas (ideias minhas): no nível 1, o chão de relva de antes, paredes de árvores e de terra e portões de madeira; no nível 2, paredes de tijolo em tons de azul e cinzento e portões de madeira mais pesados; escadas novas entre níveis.

**Atividades realizadas:**
- Desenhei no Piskel alguns tiles de teste (relva, terra e tijolo azul-acinzentado) para mostrar o estilo que queria.
- Novo script `ferramentas/gerar_cenario.py`: desenha por código, com semente fixa, as paredes dos dois níveis (8 variações de cada), os dois portões e as escadas (`assets/cenario/escada.png`). Corre depois do `montar_tileset.py` e substitui os muros e a porta que vinham do pack.
- Cada nível tem o seu portão (`porta` no `cenario` de `NIVEIS`). Nas paredes da esquerda e da direita o portão aparece rodado. Ao limpar a sala, os portões deixam de bloquear logo e desaparecem com um fade.
- As escadas passaram a ser uma imagem (antes eram desenhadas na `BootScene`).

**Problema:** ao pisar as escadas, durante o fade para o nível seguinte, o Calan continuava a andar e podia sair de cima das escadas.

**Solução:** na `GameScene`, enquanto `aMudar` é verdadeiro, o Calan deixa de ler os comandos. Ao descer, o corpo físico é desligado e o Calan vai para o meio dos degraus, a encolher e a desaparecer, como se descesse. Testado: com a seta carregada durante a descida, o Calan não sai do sítio.

**Decisões:**
- Nas paredes do nível 1 há 6 variações de árvores e 2 de terra: com metade de cada, a parede parecia um tabuleiro de xadrez.
- Os tiles gerados por código têm menos detalhe do que desenhados à mão, mas podem ser ajustados e gerados de novo a qualquer momento.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: script que gera as paredes, os portões e as escadas, ligação ao jogo, correção da descida e testes.
- O que alterei/validei: as ideias do cenário novo e da correção das escadas foram minhas; os tiles de teste que desenhei serviram de base às cores do tijolo.

### Sessão 9 (continuação) — origem das referências dos inimigos
**Atividades realizadas:**
- Encontrei a origem da imagem que usei como referência para o slime, o olho com chamas e o boss: uma fan art em pixel art de bosses do Terraria (King Slime, Eye of Cthulhu e Skeletron), do utilizador Cepolla no Reddit (r/Terraria e r/PixelArt). Fiz a pesquisa inversa da imagem no Google.
- Acrescentei a referência ao `CREDITS.md`. Os sprites do jogo foram desenhados por mim; a imagem original não está no projeto.

## Sessão 10 — 4 de dezembro de 2026

### Retoques no cenário
**Atividades realizadas:**
- Abri o `tiles.png` no Piskel e retoquei-o à mão: tirei a terra das paredes do nível 1 (ficam só árvores, que gostei mais) e retoquei as copas, as rochas e algumas plantas.
- Como deixou de haver tiles de terra, as paredes do nível 1 passaram a ter 6 variações vistas de cima e 5 vistas de frente (`n` em `TILES`, no `config.js`); com 8, o jogo escolhia frames vazios e apareciam buracos nas paredes.
- Deixei um aviso nos scripts `montar_tileset.py` e `gerar_cenario.py`: correr os scripts outra vez apaga os retoques feitos à mão.
- Segunda versão da folha: desenhei um tile de copa para cada parede, com relva só no lado virado para o chão (esquerda, direita, de baixo e um para os cantos). No `config.js` o nível 1 ganhou `lados` com o frame de cada parede, e a `GameScene` (`paredeDeCima`) escolhe o tile pela posição em vez de ao acaso. O nível 2 continua com variações ao acaso.
- Terceira versão da folha: tirei as paredes vistas de frente (troncos no nível 1 e tijolo com musgo no nível 2) e desenhei uma copa com relva em baixo para a parede de cima. Agora todas as paredes são vistas de cima: no nível 1 cada parede e os cantos têm o seu tile (`frameParede` na `GameScene`); no nível 2 a parede de cima usa o mesmo tijolo das outras.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: comparar a folha retocada com a anterior, ajustar o número de variações e testar.
- O que alterei/validei: os retoques no Piskel foram feitos por mim.

### Sessão 10 (continuação) — hitboxes à medida dos desenhos
**Atividades realizadas:**
- Achei que algumas hitboxes não encaixavam bem. Liguei o modo de depuração do Arcade (`drawDebug`) para ver todas as caixas por cima dos sprites e comparei-as com o tamanho real de cada desenho.
- Dano no Calan: a hitbox do Calan só tem os pés (12x8), para bater nas paredes e nas pedras. Como o dano também usava essa caixa, uma bola de fogo podia passar pela cabeça sem acertar. Agora o dano usa uma zona do corpo inteiro (12x22, `zonaCorpo()` no `Calan.js`), verificada em cada frame em `verificarDanoCalan()` na `GameScene`, com `overlapRect` como no golpe.
- Inimigos: o slime passou de 16x10 para 18x12 e o olho de 14x12 para 16x16 (o globo inteiro, sem as chamas). Assim os golpes do Calan acertam onde se vê o inimigo.
- Pedras: o corpo deixou de ser o tile inteiro (16x16) e passou a 14x11, só onde está a rocha.
- Parede de cima: como as paredes agora são vistas de cima, o Calan parava com os pés na borda e o corpo por cima das árvores. O corpo das paredes de cima (e dos portões de cima) desce mais 8 px (`esticarParedeDeCima`), e o Calan pára com o corpo já no chão.
- Testei: a bola de fogo à altura da cabeça tira vida, o Calan pára mais abaixo na parede de cima e continua a passar pelas portas de cima nos dois níveis. A arena do boss já estava bem e não mexi.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: medir os desenhos, propor os tamanhos novos das hitboxes, alterar o código e testar.
- O que alterei/validei: fui eu que notei que as hitboxes não encaixavam e pedi a correção.

### Sessão 10 (continuação) — mais feedback ao jogador
**Atividades realizadas:**
- Vida dos inimigos (ideia de um colega): depois do primeiro golpe, cada inimigo mostra por cima da cabeça um quadradinho por cada ponto de vida (vermelho = vida que tem, escuro = vida perdida). Está em `desenharBarra()` no `Inimigo.js`; cada inimigo define a altura da barra (`alturaBarra`) conforme o desenho.
- Golpe com mais peso: quando um golpe acerta, a física pára 60 ms (`pausaImpacto()` na `GameScene`, a técnica chamada "hit-stop").
- O inimigo atingido pisca a branco em vez de vermelho: o vermelho fica só para o dano no Calan.
- Dano no Calan: experimentei pôr o ecrã a piscar a vermelho, além do tremer da câmara, mas acabei por tirá-lo. No HUD, o coração que se perde fica branco por um instante e, com 1 só coração, o último pisca (`desenharCoracoes` no `HUDScene.js`).
- Mantive o código simples, para o conseguir explicar na defesa: são só formas e cores desenhadas com `Graphics`, sem imagens novas.
- Testei: as barras aparecem e descem com os golpes, a física pára e volta, e os corações mudam de cor.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: sugerir formas de dar mais feedback ao jogador, implementar as escolhidas e testar.
- O que alterei/validei: a barra de vida dos inimigos foi ideia de um colega; escolhi as ideias a usar e pedi que o código ficasse simples.

### Sessão 10 (continuação) — música de fundo
**Objetivo:** pôr a música de fundo prometida no relatório inicial (faltava; só havia efeitos sonoros).
**Atividades realizadas:**
- Uma música para cada parte do jogo: nível 1 (ré dórico, 120 bpm, de aventura), nível 2 (lá menor, 84 bpm, sombria, com arpejos e pingos de água) e boss (mi menor, 152 bpm, rápida).
- As músicas são geradas pelo script `ferramentas/gerar_musica.py`, do mesmo género do `gerar_sons.py`: cada música é uma pauta de notas ("E5:0.5" = mi durante meio tempo), mais os acordes de cada compasso, que dão o baixo e os arpejos, e uma bateria feita com ruído.
- No jogo, `Sons.js` ganhou `tocarMusica()` e `pararMusica()`. O som do Phaser é do jogo inteiro, por isso a música continua quando a `GameScene` reinicia ao mudar de sala: se a música certa já está a tocar, não recomeça.
- O menu e o ecrã de resultados param a música. Quando o guardião é derrotado a música pára, para se ouvir a fanfarra de vitória.

**Problemas:**
- Pensei usar músicas de Ocarina of Time (Nintendo), mas são protegidas por direitos de autor e o repositório e o site são públicos: dar os créditos não dá o direito de as usar, e o repositório podia ser removido.

**Solução:**
- Músicas originais geradas por código: não há risco e contam como material original.

**Testes:**
- Confirmei a música certa em cada parte: menu sem música, nível 1, mudança de sala sem recomeçar, nível 2, boss, silêncio na vitória, resultados sem música e de novo o nível 1 ao jogar outra vez.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: compor as três músicas, escrever o script que as gera e ligá-las ao jogo.
- O que alterei/validei: decidi não usar as músicas de Ocarina of Time e optar por música original.

### Sessão 10 (continuação) — paleta de cada variante do boss
**Objetivo:** cumprir o que o relatório inicial promete: as variantes do boss têm o mesmo sprite, mas paleta e padrões de ataque diferentes (os padrões e a arena já mudavam; a cor era igual).
**Atividades realizadas:**
- Cada variante tem uma `cor` no `BOSS` do `config.js`: o Tanque fica cor de ferrugem e o Ágil azul gelo. O `Boss.js` aplica-a com `setTint` à caveira e às duas mãos.
- Quando leva um golpe, o boss pisca a branco, como os inimigos, e volta à cor da variante. Antes ficava vermelho e o `clearTint()` apagava a cor.

**Problemas:**
- O primeiro azul ficou esverdeado no jogo: o `setTint` multiplica as cores, e o osso do desenho é creme (tem amarelo).

**Solução:**
- Usei um azul mais forte (`0x7fa6ff`), que sobre o creme dá azul gelo.

**Testes:**
- Abri as duas variantes (`?boss=tanque` e `?boss=agil`) e confirmei a cor da caveira e das mãos, e que a cor volta depois do flash branco.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: escolher as cores, alterar o código e testar as duas variantes.
- O que alterei/validei: pedi que se cumprisse o que estava no relatório inicial.

### Sessão 10 (continuação) — boss mais difícil
**Objetivo:** o boss estava muito fácil (testei-o com o atalho `?boss=`).
**Atividades realizadas:**
- Medi a dificuldade antes e depois com um teste automático: o Calan corre de um lado para o outro durante 25 s, sem atacar, e conto os corações perdidos (4 sementes por variante).
- Mais vida e menos pausa entre ataques (`BOSS` no `config.js`): Tanque com 20 de vida e 1,15 s de pausa (antes 14 e 1,7 s); Ágil com 15 e 0,75 s (antes 10 e 1,1 s). Na fúria, a pausa encolhe para 60% (antes 70%).
- Mais feitiços e mais rápidos: 3 por ataque, e 4 (Tanque) ou 5 (Ágil) na fúria.
- O ataque "descer" (a altura de lhe bater) dura menos: 1,1 s no Tanque e 0,8 s no Ágil (antes 1,5 s, valor `janela`). A mão avisa durante 0,35 s antes de esmagar (antes 0,5 s).
- Pontaria com previsão (`previsao`): as mãos e os feitiços apontam para onde o Calan vai estar se continuar a andar, em vez de para onde está.

**Problemas:**
- Mesmo com mais feitiços, no Ágil o Calan quase não perdia vida. Contei os feitiços: todos acabavam numa plataforma ou no chão. As plataformas baixas do Ágil cobrem quase a largura da arena e protegiam o Calan por baixo delas.

**Solução:**
- Os feitiços passaram a atravessar as plataformas (só se desfazem nas paredes e no chão).

**Resultados do teste (corações perdidos em 25 s):**
- Tanque: média de 1,3 antes e 1,75 depois. Continua a ser o mais lento e resistente, como diz o relatório.
- Ágil: média de 1,7 antes e 3,25 depois.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: medir a dificuldade, encontrar o problema das plataformas, ajustar os valores e testar.
- O que alterei/validei: achei o boss demasiado fácil e pedi que ficasse mais difícil.

### Sessão 10 (continuação) — pré-carregamento, opções de som e "Como jogar"
**Objetivo:** juntar os extras previstos no relatório inicial (barra de pré-carregamento e opções de volume) e um ecrã com o que faz cada tecla.
**Atividades realizadas:**
- Barra de pré-carregamento na `BootScene`: o evento `progress` do loader (0 a 1) estica a barra e mostra a percentagem. Com as músicas (~3,5 MB) o carregamento já se nota, sobretudo no Render.
- Menu novo com três botões: Jogar, Como jogar e Opções (no PC também ENTER, C e O). O botão está em `sistemas/Botao.js` e é usado também no Game Over. Só fica ativo passados 300 ms, para o clique do ecrã anterior não o carregar sem querer.
- Ecrã "Como jogar" (`ControlosScene`): o objetivo e uma tabela com cada tecla e o que faz; no telemóvel mostra os comandos táteis.
- Ecrã de Opções (`OpcoesScene`): volume da música, volume dos efeitos (0 a 10) e som ligado/desligado. Funciona com o rato (botões - e +) e com o teclado (setas). Enquanto se ajusta, ouve-se a música do nível 1 e, ao mudar os efeitos, um som de exemplo.
- As opções ficam guardadas no `localStorage` (`sistemas/Opcoes.js`, como os recordes) e o `Sons.js` lê os volumes daí.
- Durante o jogo, a tecla M liga/desliga o som, e o HUD mostra "Som desligado (M)".

**Problemas:**
- No teste automático, carregar em várias teclas no mesmo instante fazia o Phaser repetir algumas. Com 60 ms entre teclas (mais depressa do que uma pessoa carrega) funciona sempre certo; era um efeito do teste e não do jogo.

**Testes:**
- Barra de pré-carregamento (com as músicas atrasadas de propósito), menu, "Como jogar" no PC e no telemóvel (`?toque=1`), opções pelo teclado e pelo rato, opções guardadas depois de recarregar a página, música com o volume escolhido e tecla M no jogo.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: implementar a barra de pré-carregamento, os ecrãs de opções e de controlos e testar.
- O que alterei/validei: pedi as opções de som (silenciar e mudar os volumes) e o ecrã com o que faz cada tecla.

### Sessão 10 (continuação) — pausa e dificuldade
**Objetivo:** pausa durante o jogo e escolha da dificuldade (a configuração da dificuldade é um dos exemplos de "Outros requisitos" do enunciado).
**Atividades realizadas:**
- Pausa com a tecla P (`alternarPausa()` no `HUDScene.js`). O HUD é a única cena que continua a correr, por isso é ele que faz `scene.pause()` à cena de jogo (salas ou boss) e mostra "Pausa" por cima. `scene.pause()` pára o update, a física, os temporizadores e as animações dessa cena; o som também fica em pausa.
- Dificuldade nas Opções: Fácil, Normal ou Difícil (`DIFICULDADES` no `config.js`), guardada com as outras opções. Multiplica a vida dos inimigos (`Inimigo.js`) e do guardião (`Boss.js`) por 0,5, 1 ou 1,5. A dificuldade adaptativa do boss continua a funcionar por cima desta.
- O ecrã de resultados mostra a dificuldade usada, e o "Como jogar" a tecla P.
- No telemóvel, botão PAUSA por baixo do MENU (`ToqueScene`): chama o mesmo `alternarPausa()` do HUD. A cena dos comandos táteis continua a correr durante a pausa, por isso o mesmo botão serve para continuar.

**Testes:**
- Em pausa o Calan não se mexe mesmo com as setas premidas, e volta a andar depois de P; a pausa também funciona no boss.
- Botão PAUSA testado no modo telemóvel (`?toque=1`), nas salas e no boss.

**Alterações depois de testar:**
- O ecrã de pausa ganhou dois botões, Continuar e Menu (no PC também P e ESC). Em pausa, o ESC da cena de jogo não funciona (essa cena está parada), por isso é o HUD que trata o ESC e sai para o menu (`sairParaMenu()`).
- Os botões só fazem alguma coisa com o jogo em pausa, para um toque no joystick, no mesmo sítio, não os carregar sem querer.
- Em pausa, as mensagens do HUD (ex.: o nome do nível) ficam escondidas, porque apareciam por baixo do texto "Pausa".
- Testado: Continuar, Menu e ESC no PC, nas salas e no boss; Menu no telemóvel; e que tocar no sítio dos botões durante o jogo não faz nada.
- Slimes do nível 1 com 2 de vida em Normal e 3 em Difícil; Tanque com 30 de vida em Difícil (20 x 1,5).

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: implementar a pausa e a dificuldade e testar.
- O que alterei/validei: escolhi acrescentar a pausa e a dificuldade.

### Sessão 10 (continuação) — polimento do código
**Objetivo:** antes da entrega, rever o código todo: tirar o que já não é usado, simplificar o que estava repetido e confirmar que todas as funções estão comentadas.
**Atividades realizadas:**
- Removido o que já não era usado: o tipo de parede `muro_terra` (o nível 1 usa `lados`, um tile para cada parede), o `nome` das armas, o `tipo` guardado em cada inimigo, o parâmetro `aoAcabar` de `Boss.entrar()` e o parâmetro `vitoria` de `fimDeJogo()` na `GameScene` (nas salas só se perde; a vitória é na `BossScene`).
- O ESC passou a ser tratado só pelo HUD (`sairParaMenu()`), como o P e o M. Antes havia o mesmo código na `GameScene`, na `BossScene` e na `ToqueScene`. O botão MENU tátil chama agora o mesmo `sairParaMenu()` do HUD. Antes, com o boss em pausa, esse botão fechava a cena errada e deixava a música em pausa.
- `criarObjetos()` (uma linha) passou para dentro do `create()` da `GameScene`.
- Comentários corrigidos: a `previsao` do Ágil (é mais baixa porque os feitiços dele são mais rápidos), os frames não usados da folha `efeitos_calan.png`, o branco dos inimigos (já não há vermelho no Calan) e o feitiço que se desfaz nas paredes (já não bate nas plataformas). Acrescentado um comentário às funções que ainda não tinham.

**Testes:**
- ESC nas salas, no boss e em pausa; P e o botão Continuar; o botão MENU tátil (toque duplo) nas salas, no boss e com o boss em pausa; jogar outra vez depois de sair.
- Uma partida completa jogada pelo bot do vídeo (seed 2025), do nível 1 ao fim, sem erros na consola.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: rever o código, remover o que não era usado, juntar o código repetido do ESC e testar.
- O que alterei/validei: pedi o polimento do código antes da entrega.

### Sessão 10 (continuação) — escadas retocadas
**Atividades realizadas:**
- Retoquei as escadas no Piskel (`escadav2.piskel`) e passei a imagem para `assets/cenario/escada.png`. O tamanho continua 32x32, por isso o código não mudou (só os comentários).
- Testado nos dois níveis: as escadas aparecem no centro da sala de saída e, ao pisá-las, o Calan passa ao nível 2 e depois ao boss.

### Sessão 10 (continuação) — obstáculos novos
**Atividades realizadas:**
- Nova versão do `tiles.png` feita no Piskel (`tilesv2.piskel` e depois `tilesv3.piskel`, com um pilar retocado): desenhei troncos cortados para o nível 1 e pilares em ruínas para o nível 2, no lugar das rochas do pack (frames 48 a 51). O resto da folha ficou igual, por isso os frames no `config.js` não mudaram.
- Os desenhos novos ocupam o tile até ao fundo, por isso o corpo de colisão dos obstáculos passou a ser a base do desenho (14x10, encostada ao fundo do tile, na `GameScene`). Assim o Calan continua a poder passar "por trás" da parte de cima.

**Testes:**
- O Calan a andar contra um obstáculo, por cima e por baixo, nos dois níveis: por cima fica atrás do desenho e pára na base; por baixo pára à frente da base.

### Sessão 10 (continuação) — menos código repetido
**Atividades realizadas:**
- Novo `src/sistemas/Ecra.js` com duas funções que estavam repetidas na `GameScene` e na `BossScene`: `prepararCamara()` (zoom, viewport por baixo do HUD, centrar e fade) e `textoFlutuante()` (o "+100" que sobe e desaparece). O texto "Guardião derrotado!" fica mais tempo no ecrã (parâmetro `duracao`).
- A `ToqueScene` deixou de ter a sua própria forma de saber se a luta com o boss está aberta: pergunta ao HUD (`cenaDeJogo()`), como já fazia para a pausa e o menu.

**Testes:**
- Botão SALTAR só aparece no boss (também em pausa); texto flutuante no boss e nas salas; ESC, pausa e MENU tátil; partida completa com o bot.

### Sessão 10 (continuação) — teste no telemóvel
**Testes:**
- Testei a versão final no meu telemóvel: está tudo a funcionar.

### Sessão 10 (continuação) — vídeo e relatório final
**Atividades realizadas:**
- Escrevi o guião do vídeo de demonstração (~20 s): menu e opções, nível 1 até à espada, um pouco do nível 2, mais tempo na luta com o boss e o ecrã final, com música mais leve nos níveis e mais pesada no boss. Depois de ver a primeira versão, pedi mais tempo para os inimigos comuns.
- O vídeo foi gravado a partir de uma partida jogada por um bot (seed 2025), com as músicas do próprio jogo.
- Relatório final em `relatorio/` (HTML e PDF), com capturas tiradas do vídeo e este diário em anexo.

### Uso de IA
- Ferramenta: Claude (Anthropic), através do Claude Code.
- Finalidade: gravar e montar o vídeo a partir do meu guião e escrever o relatório final a partir deste diário e do código.
- O que alterei/validei: escrevi o guião do vídeo, pedi as alterações e aprovei a versão final.

---

# Declaração de utilização de IA

**Ferramenta:** Claude (Anthropic), através do Claude Code e do chat.

| Parte do trabalho | O que a IA fez | O que foi usado no jogo |
|---|---|---|
| Sprites | Imagens de referência para o cabelo e o barrete do Calan; análise da folha de sprites (alinhamento, frames em falta) | Sprites desenhados por mim no Piskel, com base nessas referências |
| Estrutura do projeto | Esqueleto das cenas (Boot, Menu, Game, GameOver) e da classe `Calan` | Usado e depois alterado nas sessões seguintes |
| Geração procedimental (conceito 1) | Código de `Aleatorio.js` e `GeradorNivel.js` (mapa, BFS, flood fill) | Usado |
| Orçamento de dificuldade (conceito 2) | Código de `Orcamento.js` e das métricas em `Metricas.js` | Usado |
| Combate e inimigos | Ataque do Calan, `Inimigo`, `Slime`, `Olho`, bolas de fogo | Usado |
| Interface | `HUDScene`, ecrã de resultados, recordes em `localStorage` | Usado |
| Som | Script `ferramentas/gerar_sons.py`, que gera os efeitos em WAV | Usado |
| Cenário | Escolha dos tiles do pack Pixel Crawler e script `ferramentas/montar_tileset.py` | Usado (o pack está creditado em `CREDITS.md`) |
| Depuração | Diagnóstico do jogo a congelar ao mudar de sala (grupos reutilizados no `scene.restart()`); inimigos a atravessar paredes (`OVERLAP_BIAS` do Arcade) | Correções aplicadas |
| Boss e dificuldade adaptativa | Proposta da arena, `BossScene`, `Boss`, `CalanLateral`, `GeradorArena` e ligação das métricas ao boss | Usado |
| Espada | Armas na configuração, espada no baú do nível 1, ícone no HUD e adaptação do boss à arma (a ideia foi minha) | Usado |
| Telemóvel | `Toque.js`, `ToqueScene` (joystick e botões táteis), adaptação do menu, do Game Over e do `index.html` | Usado; testado por mim no telemóvel |
| Documentação | Comentários no código, README e organização deste diário | Usado |

**Decisões e alterações feitas por mim:**
- Defini o jogo no relatório inicial: o objetivo, as duas vistas (top-down nas salas e lateral no boss), os dois níveis, os conceitos técnicos e o boss com variantes.
- Desenhei os sprites no Piskel: Calan, slime, olho de chamas e boss.
- Escolhi o estilo do Calan: cabelo desgrenhado, manter o volume da vista de frente e acrescentar o barrete.
- Escolhi os inimigos (slime e olho de chamas) e o pack de cenário (Pixel Crawler).
- Escolhi a versão sem Vite, para trabalhar com as ferramentas das aulas.
- Decidi a ordem do trabalho: geração procedimental e combate primeiro, boss depois.
- Pedi a versão para telemóvel (comandos táteis só em ecrãs táteis) e testei-a no meu telemóvel, onde encontrei o bug das paredes.

**Compreensão do código:** todo o código entregue é considerado meu para efeitos de avaliação. Percebo as partes principais, como o gerador de níveis e o orçamento de dificuldade, e consigo explicá-las e modificá-las na defesa.
