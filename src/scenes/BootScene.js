import { FRAME_CALAN, ALTURA_CALAN, ECRA_LARGURA, ECRA_ALTURA } from '../config.js';
import Sons, { LISTA_SONS, LISTA_MUSICAS } from '../sistemas/Sons.js';

// Caminho de um asset com um número diferente em cada arranque (?v=...).
// Assim o navegador pede sempre a versão atual do ficheiro e nunca usa uma imagem
// antiga guardada em cache (o que, ao mudar o tamanho das células do Calan,
// fazia aparecer pedaços de outros frames por baixo dele).
const ARRANQUE = Date.now();
const asset = (ficheiro) => `assets/${ficheiro}?v=${ARRANQUE}`;

// Carrega todos os assets e cria as animações. Depois passa para o Menu.
export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  // preload(): o Phaser carrega estes ficheiros todos antes de chamar create().
  preload() {
    this.mostrarProgresso();
    // Folha do Calan: grelha 4x5 de células 48x48 (frames 0 a 18, linha a linha).
    this.load.spritesheet('calan', asset('calan.png'), { frameWidth: FRAME_CALAN, frameHeight: ALTURA_CALAN });
    // Efeitos: o frame 0 é a espada (sai do baú e é o ícone do HUD). Os outros frames da folha
    // são arcos de golpe de uma versão antiga: o golpe agora vem desenhado nos frames do Calan.
    this.load.spritesheet('efeitos_calan', asset('efeitos_calan.png'), { frameWidth: 32, frameHeight: 32 });
    // Slime: 0 redondo, 1 achatado, 2 muito achatado, 3 esticado (salto).
    this.load.spritesheet('slime', asset('slime.png'), { frameWidth: 30, frameHeight: 24 });
    // Olho: 0 e 1 a flutuar, 2 a carregar o tiro, 3 atordoado.
    this.load.spritesheet('olho', asset('olho_chamas.png'), { frameWidth: 34, frameHeight: 34 });
    // Cenário: tileset montado a partir do pack Pixel Crawler (ver CREDITS.md).
    this.load.spritesheet('tiles', asset('cenario/tiles.png'), { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('cripta', asset('cenario/cripta.png'), { frameWidth: 16, frameHeight: 16 });
    // Escadas para o nível seguinte (32x32): geradas por ferramentas/gerar_cenario.py e retocadas no Piskel.
    this.load.image('escada', asset('cenario/escada.png'));
    // Ícones dos baús: 0 moeda, 1 poção (do pack Pixel Crawler).
    this.load.spritesheet('itens', asset('cenario/itens.png'), { frameWidth: 16, frameHeight: 16 });
    // Boss: 0 cara normal, 1 cara ferida, 2 cara de ataque; 3 mão, 4 mão a cair, 5 mão a lançar;
    // 6 feitiço, 7 feitiço forte; 8-10 impacto do feitiço (ver FRAMES_BOSS em Boss.js).
    this.load.spritesheet('boss', asset('boss.png'), { frameWidth: 64, frameHeight: 64 });

    for (const nome of LISTA_SONS) this.load.audio(nome, asset(`sons/${nome}.wav`));
    // Músicas de fundo (chave 'musica_nivel1', 'musica_nivel2' e 'musica_boss').
    for (const nome of LISTA_MUSICAS) this.load.audio('musica_' + nome, asset(`musica/${nome}.wav`));
  }

  // Barra de pré-carregamento: enche à medida que os ficheiros chegam (as músicas são os maiores).
  // O evento 'progress' do loader dá um valor de 0 a 1.
  mostrarProgresso() {
    const cx = ECRA_LARGURA / 2, cy = ECRA_ALTURA / 2, largura = 400, altura = 24;
    this.add.text(cx, cy - 44, 'A carregar...', { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
    this.add.rectangle(cx, cy, largura, altura).setStrokeStyle(2, 0xffffff);
    const barra = this.add.rectangle(cx - largura / 2 + 4, cy, largura - 8, altura - 8, 0x9fd8a8).setOrigin(0, 0.5);
    const percentagem = this.add.text(cx, cy + 40, '0%', { fontSize: '20px', color: '#cfd8dc' }).setOrigin(0.5);
    barra.scaleX = 0;
    this.load.on('progress', (p) => {
      barra.scaleX = p;
      percentagem.setText(`${Math.round(p * 100)}%`);
    });
  }

  // Tudo carregado: aplica as opções de som, cria as animações e texturas e abre o menu.
  create() {
    new Sons(this).aplicarOpcoes();   // som ligado/desligado como ficou da última vez
    this.criarAnimacoes();
    this.criarTexturas();
    this.scene.start('Menu');
  }

  // Animações a partir dos frames das folhas (ficam disponíveis em todas as cenas).
  criarAnimacoes() {
    // Calan. Mapa dos frames (começam em 0):
    //   parado: 0 frente, 1 lado, 2 costas
    //   andar 1: 3, 4, 5      andar 2: 6, 7, 8
    //   murro (sem espada): preparar 9, 10, 11 -> golpe 12, 13, 14      espada: 16, 17, 18
    //   (o murro 12-14 traz o arco desenhado; a espada 16-18 mostra só a lâmina)
    // O ciclo de andar usa o "parado" como frame de passagem: andar1, parado, andar2, parado.
    const anda = (chave, a, p, b) =>
      this.anims.create({
        key: chave,
        frames: [a, p, b, p].map((frame) => ({ key: 'calan', frame })),
        frameRate: 8,
        repeat: -1,
      });
    anda('calan-andar-baixo', 3, 0, 6);
    anda('calan-andar-lado', 4, 1, 7);
    anda('calan-andar-cima', 5, 2, 8);

    // Murro sem espada: 2 tempos (puxar o braço e esticá-lo), dura o mesmo que o golpe (260 ms).
    const murro = (chave, puxar, esticar) =>
      this.anims.create({ key: chave, frames: [puxar, esticar].map((frame) => ({ key: 'calan', frame })), frameRate: 8 });
    murro('calan-murro-baixo', 9, 12);
    murro('calan-murro-lado', 10, 13);
    murro('calan-murro-cima', 11, 14);

    // Slime: respira parado; ao saltar achata, estica e volta ao normal.
    this.anims.create({ key: 'slime-parado', frames: this.anims.generateFrameNumbers('slime', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'slime-salto', frames: this.anims.generateFrameNumbers('slime', { frames: [2, 3, 3, 0] }), frameRate: 10, repeat: 0 });

    // Olho: as chamas tremem.
    this.anims.create({ key: 'olho-parado', frames: this.anims.generateFrameNumbers('olho', { frames: [0, 1] }), frameRate: 5, repeat: -1 });

    // Boss: sequência do impacto quando um feitiço acerta no Calan (frames 8, 9 e 10).
    this.anims.create({ key: 'feitico-impacto', frames: this.anims.generateFrameNumbers('boss', { frames: [8, 9, 10] }), frameRate: 12, repeat: 0 });
  }

  // Pequenas texturas desenhadas por código (bola de fogo, coração, baú).
  criarTexturas() {
    const g = this.add.graphics();

    // Bola de fogo 8x8.
    g.fillStyle(0xff6a00).fillCircle(4, 4, 4);
    g.fillStyle(0xffd34d).fillCircle(4, 4, 2);
    g.generateTexture('bola_fogo', 8, 8);
    g.clear();

    // Coração 9x8 (deixado pelos inimigos): vermelho com contorno escuro e um brilho.
    g.fillStyle(0x3a0d12).fillRect(1, 0, 3, 1).fillRect(5, 0, 3, 1).fillRect(0, 1, 9, 4)
      .fillRect(1, 5, 7, 1).fillRect(2, 6, 5, 1).fillRect(3, 7, 3, 1);
    g.fillStyle(0xe0414f).fillRect(1, 1, 3, 1).fillRect(5, 1, 3, 1).fillRect(1, 2, 7, 3)
      .fillRect(2, 5, 5, 1).fillRect(3, 6, 3, 1);
    g.fillStyle(0xffb3ba).fillRect(2, 2, 1, 1);
    g.generateTexture('coracao', 9, 8);
    g.clear();

    // Baú 16x14.
    g.fillStyle(0x2a1a0e).fillRect(0, 2, 16, 12);
    g.fillStyle(0x8a5a2b).fillRect(1, 3, 14, 10);
    g.fillStyle(0x6b4220).fillRect(1, 3, 14, 4);
    g.fillStyle(0xe0b33a).fillRect(0, 6, 16, 1).fillRect(7, 6, 2, 3);
    g.generateTexture('bau', 16, 14);

    g.destroy();
  }
}
