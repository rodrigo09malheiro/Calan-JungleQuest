import { ECRA_LARGURA, ECRA_ALTURA, HUD_ALTURA, VIDA_CALAN, NIVEIS } from '../config.js';
import Toque from '../sistemas/Toque.js';
import Sons from '../sistemas/Sons.js';
import Opcoes from '../sistemas/Opcoes.js';
import { botao } from '../sistemas/Botao.js';

// HUD: faixa no topo com vida, pontuação, nível, semente e minimapa
// (na luta com o boss, o minimapa dá lugar à barra de vida do guardião).
// Corre em paralelo com a GameScene/BossScene, sem zoom, e lê o estado da Partida a cada frame.
export default class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  create() {
    this.add.rectangle(0, 0, ECRA_LARGURA, HUD_ALTURA, 0x101018).setOrigin(0);
    this.add.rectangle(0, HUD_ALTURA - 2, ECRA_LARGURA, 2, 0x3a3a50).setOrigin(0);

    const estilo = { fontFamily: 'monospace', fontSize: '20px', color: '#ffffff' };
    this.txtNivel = this.add.text(16, 10, '', estilo);
    this.txtPontos = this.add.text(16, 40, '', { ...estilo, color: '#ffe08a' });
    this.txtSemente = this.add.text(560, 50, '', { ...estilo, fontSize: '14px', color: '#8a8aa0' });

    this.coracoes = this.add.graphics();
    this.vidaAnterior = null;      // para saber quando o Calan acabou de perder um coração
    this.coracaoPerdidoAte = 0;    // até quando o coração perdido fica a branco

    // Ícone da espada: escuro enquanto não for encontrada, normal depois de a apanhar.
    this.iconeEspada = this.add.image(572, 24, 'efeitos_calan', 0).setScale(2);
    this.minimapa = this.add.graphics();

    // Barra de vida do guardião (só aparece na BossScene).
    this.barraBoss = this.add.graphics();
    this.txtBoss = this.add.text(640, 8, 'Vida do guardião', { ...estilo, fontSize: '16px', color: '#dcc8c8' }).setVisible(false);
    this.vidaMostrada = null;   // valor que a barra mostra; desce aos poucos até à vida real

    // Mensagem no centro do ecrã, numa caixa (ex.: nome do nível, variante do boss).
    this.caixaMensagem = this.add.graphics();
    // Duas linhas com cores diferentes: título a branco, pormenor a amarelo.
    const estiloMsg = { fontFamily: 'monospace', fontSize: '28px', color: '#ffffff', align: 'center' };
    this.txtMensagem = this.add.text(ECRA_LARGURA / 2, 300, '', estiloMsg).setOrigin(0.5);
    this.txtMensagem2 = this.add.text(ECRA_LARGURA / 2, 342, '', { ...estiloMsg, color: '#ffe08a' }).setOrigin(0.5);

    // Tecla M: liga/desliga o som durante o jogo (o HUD está aberto nas salas e no boss).
    // Com o som desligado aparece um aviso por baixo dos corações.
    const sons = new Sons(this);
    this.input.keyboard.on('keydown-M', () => sons.alternarMudo());
    this.txtMudo = this.add.text(380, 46, 'Som desligado (M)', { ...estilo, fontSize: '14px', color: '#8a8aa0' });

    // Tecla P: pausa. O HUD é a única cena que continua a correr, por isso é ele que pausa
    // a cena de jogo (salas ou boss) e mostra o ecrã de pausa por cima de tudo,
    // com dois botões: Continuar e Menu (no PC também P e ESC).
    const cx = ECRA_LARGURA / 2;
    const continuar = botao(this, cx - 140, 420, 'Continuar', () => { if (this.emPausa()) this.alternarPausa(); });
    const menu = botao(this, cx + 140, 420, 'Menu', () => { if (this.emPausa()) this.sairParaMenu(); });
    this.ecraPausa = this.add.container(0, 0, [
      this.add.rectangle(0, HUD_ALTURA, ECRA_LARGURA, ECRA_ALTURA - HUD_ALTURA, 0x000000, 0.6).setOrigin(0),
      this.add.text(cx, 330, 'Pausa', { ...estilo, fontSize: '48px' }).setOrigin(0.5),
      continuar.fundo, continuar.texto, menu.fundo, menu.texto,
      this.add.text(cx, 490, Toque.ativo ? '' : 'P: continuar    ESC: menu', { ...estilo, fontSize: '18px', color: '#8a8aa0' }).setOrigin(0.5),
    ]).setVisible(false);
    this.input.keyboard.on('keydown-P', () => this.alternarPausa());
    // ESC volta ao menu, com ou sem pausa (o HUD está aberto nas salas e no boss, por isso
    // trata ele desta tecla em vez de cada cena de jogo).
    this.input.keyboard.on('keydown-ESC', () => this.sairParaMenu());

    // Telemóvel/tablet: abre os comandos táteis por cima de tudo e fecha-os com o HUD.
    if (Toque.ativo) {
      this.scene.launch('Toque');
      this.events.once('shutdown', () => this.scene.stop('Toque'));
    }
  }

  // Nome da cena de jogo aberta: 'Boss' na luta com o guardião, 'Game' nas salas.
  cenaDeJogo() {
    return this.scene.isActive('Boss') || this.scene.isPaused('Boss') ? 'Boss' : 'Game';
  }

  // true se a cena de jogo estiver em pausa (os botões da pausa só funcionam nesse caso).
  emPausa() {
    return this.scene.isPaused(this.cenaDeJogo());
  }

  // Sai da partida (ESC, botão Menu da pausa ou botão MENU tátil): fecha a cena de jogo
  // e abre o menu (o scene.start do HUD fecha também o HUD, e este fecha os comandos táteis).
  sairParaMenu() {
    this.sound.stopAll();   // pára a música e os efeitos (mesmo que estejam em pausa)
    this.scene.stop(this.cenaDeJogo());
    this.scene.start('Menu');
  }

  // Pausa ou continua a cena de jogo que estiver aberta. scene.pause() pára o update,
  // a física, os temporizadores e as animações dessa cena; o som também fica em pausa.
  alternarPausa() {
    const jogo = this.cenaDeJogo();
    if (this.scene.isPaused(jogo)) {
      this.scene.resume(jogo);
      this.sound.resumeAll();
      this.ecraPausa.setVisible(false);
    } else {
      this.scene.pause(jogo);
      this.sound.pauseAll();
      this.ecraPausa.setVisible(true);
    }
  }

  // Em cada frame: lê a Partida e atualiza textos, corações, minimapa ou barra do boss.
  update() {
    const p = this.registry.get('partida');
    if (!p) return;

    this.txtPontos.setText(`Pontos: ${p.pontuacao}`);
    this.txtSemente.setText(`seed ${p.semente}`);
    this.txtMudo.setVisible(Opcoes.valores.mudo);
    this.desenharCoracoes(p.vida);
    this.iconeEspada.setTint(p.temEspada ? 0xffffff : 0x303040).setAlpha(p.temEspada ? 1 : 0.7);

    if (p.boss) {
      // Luta com o boss: título com a variante e barra de vida no lugar do minimapa.
      this.txtNivel.setText(`Boss final · Guardião ${p.boss.nome}`);
      this.minimapa.clear();
      this.desenharBarraBoss(p.boss);
    } else {
      this.txtNivel.setText(`Nível ${p.nivel + 1}/${NIVEIS.length} · ${p.cfg.nome}`);
      this.desenharMinimapa(p);
    }

    // Em pausa não mostra mensagens (ficavam por baixo do texto "Pausa").
    this.desenharMensagem(this.ecraPausa.visible ? null : p.mensagem);
  }

  // Mensagem de uma ou duas linhas, numa caixa escura com contorno.
  // A 1.ª linha fica a branco e a 2.ª a amarelo (ex.: a variante do boss).
  // m.y (opcional) muda a altura no ecrã, para a caixa não tapar o que está a acontecer.
  desenharMensagem(m) {
    const g = this.caixaMensagem.clear();
    if (!m || Date.now() >= m.ate) {
      this.txtMensagem.setText('');
      this.txtMensagem2.setText('');
      return;
    }
    const linhas = m.linhas || [m.texto];
    const yCentro = m.y || 300;
    this.txtMensagem.setText(linhas[0]).setY(yCentro);
    this.txtMensagem2.setText(linhas[1] || '').setY(yCentro + 42);
    // Caixa à medida das duas linhas, com margem.
    const largura = Math.max(this.txtMensagem.width, this.txtMensagem2.width) + 48;
    const altura = linhas.length > 1 ? 104 : 64;
    const x = ECRA_LARGURA / 2 - largura / 2, y = yCentro - 32;
    g.fillStyle(0x000000, 0.75).fillRect(x, y, largura, altura);
    g.lineStyle(2, 0xffffff).strokeRect(x, y, largura, altura);
  }

  // Barra de vida do guardião. A parte "perdida" fica a branco um instante,
  // porque a barra desce aos poucos até ao valor real (dá a sensação de impacto).
  desenharBarraBoss(boss) {
    this.txtBoss.setVisible(true);
    if (this.vidaMostrada === null) this.vidaMostrada = boss.vidaMax;
    this.vidaMostrada += (boss.vida - this.vidaMostrada) * 0.08;
    const x = 640, y = 32, w = 300, h = 18;
    const g = this.barraBoss.clear();
    g.lineStyle(2, 0xc8c8c8).strokeRect(x, y, w, h);
    g.fillStyle(0xffffff).fillRect(x + 3, y + 3, (w - 6) * (this.vidaMostrada / boss.vidaMax), h - 6);
    g.fillStyle(0xc8323c).fillRect(x + 3, y + 3, (w - 6) * (boss.vida / boss.vidaMax), h - 6);
  }

  // Corações como quadrados de pixel art: cheios (vermelho) ou vazios (cinzento).
  // Avisos: o coração que se acabou de perder fica branco um instante,
  // e quando só resta 1 coração ele pisca, para o jogador ter cuidado.
  desenharCoracoes(vida) {
    const agora = this.time.now;
    if (this.vidaAnterior !== null && vida < this.vidaAnterior) this.coracaoPerdidoAte = agora + 400;
    this.vidaAnterior = vida;
    const piscaAgora = Math.floor(agora / 250) % 2 === 1;   // alterna a cada 250 ms

    const g = this.coracoes.clear();
    for (let i = 0; i < VIDA_CALAN; i++) {
      const x = 380 + i * 28, y = 14;
      let cor = i < vida ? 0xe0414f : 0x3a3a48;
      if (i === vida && agora < this.coracaoPerdidoAte) cor = 0xffffff;   // o que acabou de perder
      if (vida === 1 && i === 0 && piscaAgora) cor = 0x7a1f28;            // último coração a piscar
      g.fillStyle(cor);
      // Forma de coração com retângulos (2 bossas em cima, ponta em baixo).
      g.fillRect(x + 2, y, 8, 6).fillRect(x + 12, y, 8, 6);
      g.fillRect(x, y + 4, 22, 8);
      g.fillRect(x + 3, y + 12, 16, 4).fillRect(x + 7, y + 16, 8, 4);
    }
  }

  // Minimapa: salas visitadas a cheio, salas vizinhas ainda por visitar só com contorno.
  desenharMinimapa(p) {
    const g = this.minimapa.clear();
    const salas = p.mapa.salas;
    const minX = Math.min(...salas.map((s) => s.gx));
    const minY = Math.min(...salas.map((s) => s.gy));
    const maxX = Math.max(...salas.map((s) => s.gx));
    const W = 18, H = 11, ESP = 4;
    const ox = ECRA_LARGURA - 16 - (maxX - minX + 1) * (W + ESP);
    const oy = 6;

    const conhecida = (s) => s.visitada || Object.values(s.vizinhos).some((id) => id !== null && salas[id].visitada);
    const cor = { inicio: 0x6fa8dc, saida: 0xd9c48a, tesouro: 0xe0b33a, normal: 0x7f8c8d };

    for (const s of salas) {
      if (!conhecida(s)) continue;
      const x = ox + (s.gx - minX) * (W + ESP);
      const y = oy + (s.gy - minY) * (H + ESP);
      // Ligações (portas) para a direita e para baixo.
      g.fillStyle(0x555566);
      if (s.vizinhos.dir !== null) g.fillRect(x + W, y + H / 2 - 1, ESP, 2);
      if (s.vizinhos.baixo !== null) g.fillRect(x + W / 2 - 1, y + H, 2, ESP);

      if (s.visitada) {
        g.fillStyle(s.id === p.salaAtual ? 0xffffff : cor[s.tipo]).fillRect(x, y, W, H);
        if (!s.limpa) g.fillStyle(0xe0414f).fillRect(x + W / 2 - 2, y + H / 2 - 2, 4, 4);   // ainda tem inimigos
        const bauPorAbrir = (s.tipo === 'tesouro' || s.bauExtra) && !s.tesouroApanhado;
        if (s.limpa && bauPorAbrir) g.fillStyle(0xffd34d).fillRect(x + W / 2 - 2, y + H / 2 - 2, 4, 4);   // baú por abrir
      } else {
        g.lineStyle(1, 0x7f8c8d).strokeRect(x + 0.5, y + 0.5, W - 1, H - 1);
      }
    }
  }
}
