// Funções de ecrã usadas pelas duas cenas de jogo: as salas (GameScene) e o boss (BossScene).
import { TILE, SCALE, SALA_LARGURA, SALA_ALTURA, HUD_ALTURA, ECRA_LARGURA } from '../config.js';

// Câmara: zoom inteiro (pixel art nítida), por baixo da faixa do HUD, centrada na sala
// e a aparecer com um fade de 'fade' ms.
export function prepararCamara(scene, fade) {
  const cam = scene.cameras.main;
  cam.setViewport(0, HUD_ALTURA, ECRA_LARGURA, SALA_ALTURA * TILE * SCALE);
  cam.setZoom(SCALE);
  cam.centerOn((SALA_LARGURA * TILE) / 2, (SALA_ALTURA * TILE) / 2);
  cam.fadeIn(fade);
}

// Texto pequeno que sobe e desaparece (ex.: "+100" quando um inimigo morre).
// duracao = ms a subir e a desaparecer (os textos mais compridos podem ficar mais tempo).
export function textoFlutuante(scene, x, y, texto, cor, duracao = 900) {
  const t = scene.add.text(x, y, texto, { fontFamily: 'monospace', fontSize: '8px', color: cor, stroke: '#000', strokeThickness: 2 })
    .setOrigin(0.5).setDepth(5000).setResolution(SCALE);   // resolução = zoom, para o texto ficar nítido
  scene.tweens.add({ targets: t, y: y - 12, alpha: 0, duration: duracao, delay: 300, onComplete: () => t.destroy() });
}
