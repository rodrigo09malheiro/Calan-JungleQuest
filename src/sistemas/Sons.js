// Efeitos sonoros e música de fundo. Os ficheiros são carregados na BootScene:
//  - efeitos: assets/sons/*.wav, gerados por ferramentas/gerar_sons.py;
//  - músicas: assets/musica/*.wav, compostas pelo script ferramentas/gerar_musica.py.
export const LISTA_SONS = ['golpe', 'acerto', 'inimigo_morre', 'dano', 'porta', 'tesouro', 'fogo', 'nivel',
  'impacto', 'salto', 'vitoria'];
export const LISTA_MUSICAS = ['nivel1', 'nivel2', 'boss'];

const VOLUME_EFEITOS = 0.5;
const VOLUME_MUSICA = 0.25;   // mais baixa que os efeitos, para não os tapar

export default class Sons {
  constructor(scene) {
    this.scene = scene;
  }

  tocar(nome) {
    this.scene.sound.play(nome, { volume: VOLUME_EFEITOS });
  }

  // Música de fundo em loop, uma de cada vez. O gestor de som do Phaser é do jogo inteiro
  // (não de cada cena), por isso a música continua quando a GameScene reinicia ao mudar de sala.
  tocarMusica(nome) {
    const atual = this.scene.sound.get('musica_' + nome);
    if (atual && atual.isPlaying) return;   // já está a tocar: não recomeça do início
    this.pararMusica();
    this.scene.sound.play('musica_' + nome, { loop: true, volume: VOLUME_MUSICA });
  }

  // Pára e apaga qualquer música que esteja a tocar (menu, fim da partida).
  pararMusica() {
    for (const nome of LISTA_MUSICAS) this.scene.sound.removeByKey('musica_' + nome);
  }
}
