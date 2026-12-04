// Opções de som, guardadas no localStorage do navegador (ficam para a próxima vez que se abre o jogo).
// Os volumes vão de 0 (sem som) a 10; mudo = true silencia tudo, música e efeitos.
const CHAVE = 'calan-jungle-quest-opcoes';
const PADRAO = { musica: 5, efeitos: 7, mudo: false };

export default class Opcoes {
  // Valores atuais: os guardados, ou os de origem se ainda não houver nada guardado.
  static valores = Opcoes.ler();

  static ler() {
    try {
      return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE)) };
    } catch {
      return { ...PADRAO };   // dados estragados ou localStorage indisponível
    }
  }

  static guardar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(Opcoes.valores)); } catch { /* sem localStorage */ }
  }

  // Volume real (0 a 1) usado pelo Phaser. A música fica mais baixa que os efeitos.
  static volumeMusica() { return Opcoes.valores.musica / 10 * 0.5; }
  static volumeEfeitos() { return Opcoes.valores.efeitos / 10 * 0.7; }
}
