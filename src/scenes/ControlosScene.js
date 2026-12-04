import { ECRA_LARGURA } from '../config.js';
import Toque from '../sistemas/Toque.js';
import { botao } from '../sistemas/Botao.js';

// Ecrã "Como jogar": o objetivo do jogo e o que faz cada tecla (ou cada comando tátil no telemóvel).
const OBJETIVO = [
  'Derrota todos os inimigos de uma sala para abrir as portas.',
  'Procura a espada: está escondida num baú do nível 1.',
  'Apanha corações e abre baús para ganhar vida e pontos.',
  'Encontra as escadas para descer ao nível seguinte.',
  'No fim, vence o guardião: a forma como jogaste decide como ele é.',
];

// Cada linha: [tecla, o que faz]. Uma linha só com texto é um título de secção.
const TECLAS_PC = [
  ['Nas salas'],
  ['Setas ou WASD', 'andar'],
  ['ESPAÇO ou J', 'atacar'],
  ['Na luta com o guardião'],
  ['Setas ou A / D', 'andar'],
  ['CIMA ou W', 'saltar (segurar = mais alto)'],
  ['ESPAÇO ou J', 'atacar'],
  ['Durante o jogo'],
  ['P', 'pausa (com opção de voltar ao menu)'],
  ['M', 'ligar / desligar o som'],
  ['ESC', 'voltar ao menu'],
];
const TECLAS_TOQUE = [
  ['Comandos táteis'],
  ['Joystick (lado esquerdo)', 'andar'],
  ['Botão ATACAR', 'atacar'],
  ['Botão SALTAR', 'saltar, só no guardião'],
  ['Botão PAUSA', 'pausa (continuar ou menu)'],
  ['Botão MENU (2 toques)', 'voltar ao menu'],
  ['Som e volumes'],
  ['Menu > Opções', 'música, efeitos e som'],
];

export default class ControlosScene extends Phaser.Scene {
  constructor() { super('Controlos'); }

  create() {
    const cx = ECRA_LARGURA / 2;
    this.add.text(cx, 50, 'Como jogar', { fontSize: '40px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(cx, 150, OBJETIVO, { fontSize: '19px', color: '#cfd8dc', align: 'center', lineSpacing: 6 }).setOrigin(0.5);

    // Tabela das teclas: a tecla à esquerda (amarelo) e o que faz à direita.
    let y = 265;
    for (const [tecla, acao] of Toque.ativo ? TECLAS_TOQUE : TECLAS_PC) {
      if (!acao) {
        this.add.text(cx, y, tecla, { fontSize: '20px', color: '#9fd8a8' }).setOrigin(0.5);   // título da secção
      } else {
        this.add.text(cx - 20, y, tecla, { fontSize: '20px', color: '#ffe08a' }).setOrigin(1, 0.5);
        this.add.text(cx + 20, y, acao, { fontSize: '20px', color: '#ffffff' }).setOrigin(0, 0.5);
      }
      y += 30;
    }

    botao(this, cx, 640, 'Voltar', () => this.scene.start('Menu'));
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('Menu'));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Menu'));
  }
}
