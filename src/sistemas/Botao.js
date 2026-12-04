// Botão para os menus: retângulo com texto, funciona com o rato e com o dedo.
// Só fica ativo passados 300 ms, para o clique ou o dedo do ecrã anterior não o carregar sem querer.
// Devolve o fundo e o texto (o texto pode mudar depois, ex.: "Ligado"/"Desligado").
export function botao(scene, x, y, texto, acao, largura = 250, altura = 56) {
  const fundo = scene.add.rectangle(x, y, largura, altura, 0x2a2a3a).setStrokeStyle(2, 0xffffff, 0.8);
  const txt = scene.add.text(x, y, texto, { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
  scene.time.delayedCall(300, () => {
    fundo.setInteractive({ useHandCursor: true });
    fundo.on('pointerover', () => fundo.setFillStyle(0x3d3d55));   // realça com o rato por cima
    fundo.on('pointerout', () => fundo.setFillStyle(0x2a2a3a));
    fundo.on('pointerup', acao);
  });
  return { fundo, texto: txt };
}
