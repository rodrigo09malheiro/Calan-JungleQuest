import { ECRA_LARGURA } from '../config.js';
import Opcoes from '../sistemas/Opcoes.js';
import Sons from '../sistemas/Sons.js';
import Toque from '../sistemas/Toque.js';
import { botao } from '../sistemas/Botao.js';

// Opções de som: volume da música, volume dos efeitos e ligar/desligar todo o som.
//  - rato ou dedo: botões - e + (e o botão do som);
//  - teclado: CIMA/BAIXO escolhem a linha, ESQUERDA/DIREITA mudam o valor, M liga/desliga o som.
// As escolhas ficam guardadas (Opcoes.js) e valem para as próximas partidas.
const LINHAS = [
  { chave: 'musica', nome: 'Música', y: 230 },
  { chave: 'efeitos', nome: 'Efeitos', y: 320 },
  { chave: 'mudo', nome: 'Som', y: 410 },
];
const BARRA_X = 460;   // primeiro quadradinho da barra de volume (10 quadradinhos de 26 px)

export default class OpcoesScene extends Phaser.Scene {
  constructor() { super('Opcoes'); }

  create() {
    const cx = ECRA_LARGURA / 2;
    this.sons = new Sons(this);
    this.sons.tocarMusica('nivel1');   // ouve-se a música enquanto se ajusta o volume
    this.escolhida = 0;                // linha escolhida com o teclado

    this.add.text(cx, 100, 'Opções', { fontSize: '44px', color: '#ffffff' }).setOrigin(0.5);
    this.barras = this.add.graphics();
    this.rotulos = LINHAS.map((l) => this.add.text(200, l.y, l.nome, { fontSize: '28px' }).setOrigin(0, 0.5));

    // Botões: - e + nas linhas de volume; um botão que liga/desliga na linha do som.
    LINHAS.forEach((l, i) => {
      if (l.chave === 'mudo') {
        this.botaoSom = botao(this, BARRA_X + 130, l.y, '', () => this.mudar(i, 1), 260);
      } else {
        botao(this, BARRA_X - 40, l.y, '-', () => this.mudar(i, -1), 56);
        botao(this, BARRA_X + 300, l.y, '+', () => this.mudar(i, 1), 56);
      }
    });
    botao(this, cx, 560, 'Voltar', () => this.voltar());
    if (!Toque.ativo) {
      this.add.text(cx, 630, 'CIMA/BAIXO: escolher    ESQUERDA/DIREITA: mudar    M: som    ESC: voltar',
        { fontSize: '18px', color: '#8a8aa0' }).setOrigin(0.5);
    }

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => { this.escolhida = (this.escolhida + LINHAS.length - 1) % LINHAS.length; this.desenhar(); });
    kb.on('keydown-DOWN', () => { this.escolhida = (this.escolhida + 1) % LINHAS.length; this.desenhar(); });
    kb.on('keydown-LEFT', () => this.mudar(this.escolhida, -1));
    kb.on('keydown-RIGHT', () => this.mudar(this.escolhida, 1));
    kb.on('keydown-M', () => this.mudar(2, 1));
    kb.once('keydown-ESC', () => this.voltar());
    kb.once('keydown-ENTER', () => this.voltar());

    this.desenhar();
  }

  // Muda o valor da linha i: volume +1/-1 (entre 0 e 10), ou liga/desliga o som.
  mudar(i, delta) {
    this.escolhida = i;
    const o = Opcoes.valores;
    const chave = LINHAS[i].chave;
    if (chave === 'mudo') o.mudo = !o.mudo;
    else o[chave] = Phaser.Math.Clamp(o[chave] + delta, 0, 10);
    Opcoes.guardar();
    this.sons.aplicarOpcoes();
    if (chave === 'efeitos') this.sons.tocar('tesouro');   // para se ouvir o volume novo
    this.desenhar();
  }

  // Desenha as barras de volume (quadradinhos cheios = volume) e o estado do som.
  desenhar() {
    const o = Opcoes.valores;
    const g = this.barras.clear();
    LINHAS.forEach((l, i) => {
      this.rotulos[i].setColor(i === this.escolhida ? '#ffe08a' : '#ffffff');   // linha escolhida a amarelo
      if (l.chave === 'mudo') {
        this.botaoSom.texto.setText(o.mudo ? 'Desligado' : 'Ligado');
        return;
      }
      for (let k = 0; k < 10; k++) {
        g.fillStyle(k < o[l.chave] ? 0x9fd8a8 : 0x3a3a48);
        g.fillRect(BARRA_X + k * 26, l.y - 12, 22, 24);
      }
    });
  }

  voltar() {
    this.sons.pararMusica();
    this.scene.start('Menu');
  }
}
