import { ECRA_LARGURA } from '../config.js';
import Partida from '../sistemas/Partida.js';
import Toque from '../sistemas/Toque.js';
import Sons from '../sistemas/Sons.js';
import { botao } from '../sistemas/Botao.js';

// Ecrã inicial: título, objetivo curto e três botões (Jogar, Como jogar e Opções).
// No PC também se usa o teclado: ENTER, C e O.
export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    new Sons(this).pararMusica();   // no menu não há música (ex.: ao sair de uma partida com ESC)
    const cx = ECRA_LARGURA / 2;
    this.add.text(cx, 130, 'Calan: Jungle Quest', { fontSize: '48px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(cx, 190, 'As ruínas mudam a cada entrada.', { fontSize: '20px', color: '#9fd8a8' }).setOrigin(0.5);
    this.add.text(cx, 260, ['Explora as ruínas, derrota os inimigos', 'e vence o guardião no fim.'],
      { fontSize: '22px', color: '#cfd8dc', align: 'center' }).setOrigin(0.5);

    botao(this, cx, 370, 'Jogar', () => this.jogar());
    botao(this, cx, 440, 'Como jogar', () => this.scene.start('Controlos'));
    botao(this, cx, 510, 'Opções', () => this.scene.start('Opcoes'));
    if (!Toque.ativo) {
      this.add.text(cx, 600, 'ENTER: jogar    C: como jogar    O: opções', { fontSize: '20px', color: '#8a8aa0' }).setOrigin(0.5);
    }

    const kb = this.input.keyboard;
    kb.once('keydown-ENTER', () => this.jogar());
    kb.once('keydown-C', () => this.scene.start('Controlos'));
    kb.once('keydown-O', () => this.scene.start('Opcoes'));
  }

  // Nova partida: gera o nível 1 a partir de uma semente nova.
  // No telemóvel, passa antes para ecrã inteiro.
  jogar() {
    if (Toque.ativo) ecraInteiro(this);
    Partida.comecar(this);
  }
}

// No telemóvel, joga em ecrã inteiro e na horizontal (se o navegador deixar;
// no iPhone o Safari não deixa, e o jogo continua normalmente).
export function ecraInteiro(scene) {
  if (!scene.scale.isFullscreen && scene.sys.game.device.fullscreen.available) {
    try { scene.scale.startFullscreen(); } catch (e) { /* sem ecrã inteiro */ }
  }
  if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
}
