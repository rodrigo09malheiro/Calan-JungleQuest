import { INIMIGOS } from '../config.js';
import Opcoes from '../sistemas/Opcoes.js';

// Classe base dos inimigos: vida, dano recebido, recuo e morte.
// As subclasses (Slime, Olho) só tratam do comportamento em pensar().
// nivel = configuração do nível (NIVEIS em config.js): muda a velocidade e a vida.
export default class Inimigo extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, textura, tipo, nivel) {
    super(scene, x, y, textura, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);   // origem nos pés, como o Calan

    this.tipo = tipo;
    // Vida base x nível (mais vida no nível 2) x dificuldade escolhida nas Opções.
    this.vida = Math.ceil(INIMIGOS[tipo].vida * nivel.vidaInimigos * Opcoes.dificuldade().vida);
    this.vidaMax = this.vida;
    this.pontos = INIMIGOS[tipo].pontos;
    this.multVel = nivel.velocidade;
    this.atordoadoAte = 0;   // durante o recuo não se mexe por conta própria
    this.recuando = false;   // true enquanto está a ser empurrado por um golpe
    this.morto = false;

    // Barra de vida por cima da cabeça: um quadradinho por cada ponto de vida.
    // alturaBarra = distância dos pés à barra; cada subclasse acerta-a ao seu desenho.
    this.alturaBarra = 20;
    this.barra = scene.add.graphics();
  }

  // Chamado pela cena em cada frame.
  update(time, calan) {
    if (this.morto) return;
    this.setDepth(this.y);
    this.desenharBarra();
    if (time < this.atordoadoAte) return;
    if (this.recuando) { this.recuando = false; this.setVelocity(0, 0); }   // fim do recuo
    this.pensar(time, calan);
  }

  // Desenha os quadradinhos da vida (vermelho = vida que tem, escuro = vida perdida).
  // Só aparece depois do primeiro golpe, para não encher o ecrã de barras.
  desenharBarra() {
    const g = this.barra.clear();
    if (this.vida === this.vidaMax) return;
    const lado = 3, espaco = 1;
    const largura = this.vidaMax * (lado + espaco) - espaco;
    const x = Math.round(this.x - largura / 2), y = Math.round(this.y - this.alturaBarra);
    g.setDepth(this.y + 1);
    g.fillStyle(0x000000).fillRect(x - 1, y - 1, largura + 2, lado + 2);   // contorno preto
    for (let i = 0; i < this.vidaMax; i++) {
      g.fillStyle(i < this.vida ? 0xe0414f : 0x3a3a48);
      g.fillRect(x + i * (lado + espaco), y, lado, lado);
    }
  }

  pensar() {}   // comportamento: definido em cada subclasse

  // Vetor do inimigo até ao Calan, com a distância.
  ate(calan) {
    const dx = calan.x - this.x, dy = calan.y - this.y;
    return { dx, dy, dist: Math.hypot(dx, dy) };
  }

  // Recebe dano vindo do ponto (origemX, origemY), normalmente o Calan.
  levarDano(dano, origemX, origemY) {
    if (this.morto) return;
    this.vida -= dano;
    this.scene.sons.tocar('acerto');

    // Fica branco um instante (o vermelho é a cor do dano no Calan) e é empurrado para trás.
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(120, () => { if (!this.morto) this.clearTint(); });
    const v = new Phaser.Math.Vector2(this.x - origemX, this.y - origemY).normalize().scale(150);
    this.setVelocity(v.x, v.y);
    this.atordoadoAte = this.scene.time.now + 200;
    this.recuando = true;

    if (this.vida <= 0) this.morrer();
  }

  // Desliga o corpo físico (já não magoa nem é atingido), avisa a cena
  // (pontos, sala limpa) e remove o sprite depois da animação.
  morrer() {
    this.morto = true;
    this.body.enable = false;
    this.barra.destroy();
    this.anims.stop();
    this.scene.events.emit('inimigo-morto', this);
    // Pequena animação de desaparecer.
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleX: 1.4, scaleY: 0.4, duration: 220,
      onComplete: () => this.destroy(),
    });
  }
}
