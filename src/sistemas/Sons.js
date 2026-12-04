// Efeitos sonoros e música de fundo. Os ficheiros são carregados na BootScene:
//  - efeitos: assets/sons/*.wav, gerados por ferramentas/gerar_sons.py;
//  - músicas: assets/musica/*.wav, compostas pelo script ferramentas/gerar_musica.py.
// Os volumes e o "sem som" vêm das opções do jogador (Opcoes.js, ecrã de Opções).
import Opcoes from './Opcoes.js';

export const LISTA_SONS = ['golpe', 'acerto', 'inimigo_morre', 'dano', 'porta', 'tesouro', 'fogo', 'nivel',
  'impacto', 'salto', 'vitoria'];
export const LISTA_MUSICAS = ['nivel1', 'nivel2', 'boss'];

export default class Sons {
  constructor(scene) {
    this.scene = scene;
  }

  tocar(nome) {
    this.scene.sound.play(nome, { volume: Opcoes.volumeEfeitos() });
  }

  // Música de fundo em loop, uma de cada vez. O gestor de som do Phaser é do jogo inteiro
  // (não de cada cena), por isso a música continua quando a GameScene reinicia ao mudar de sala.
  tocarMusica(nome) {
    const atual = this.scene.sound.get('musica_' + nome);
    if (atual && atual.isPlaying) return;   // já está a tocar: não recomeça do início
    this.pararMusica();
    this.scene.sound.play('musica_' + nome, { loop: true, volume: Opcoes.volumeMusica() });
  }

  // Pára e apaga qualquer música que esteja a tocar (menu, fim da partida).
  pararMusica() {
    for (const nome of LISTA_MUSICAS) this.scene.sound.removeByKey('musica_' + nome);
  }

  // Aplica as opções atuais: "sem som" e volume da música que estiver a tocar.
  aplicarOpcoes() {
    this.scene.sound.mute = Opcoes.valores.mudo;
    for (const nome of LISTA_MUSICAS) {
      const musica = this.scene.sound.get('musica_' + nome);
      if (musica) musica.setVolume(Opcoes.volumeMusica());
    }
  }

  // Liga/desliga todo o som (tecla M durante o jogo, ou no ecrã de Opções) e guarda a escolha.
  alternarMudo() {
    Opcoes.valores.mudo = !Opcoes.valores.mudo;
    Opcoes.guardar();
    this.aplicarOpcoes();
  }
}
