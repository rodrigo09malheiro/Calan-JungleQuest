# Gera as músicas de fundo do jogo (chiptune original, em loop) em WAV.
# Uso: python ferramentas/gerar_musica.py assets/musica
#
# Cada música é escrita como uma pauta simples: listas de notas "Nome+oitava:tempos"
# (ex.: "E5:0.5" = mi da 5.ª oitava durante meio tempo; "-:2" = pausa de 2 tempos).
# Os acordes de cada compasso dão o baixo e os arpejos; a bateria é feita com ruído.
# As melodias foram compostas para este jogo.
import wave, struct, math, random, sys

SR = 22050          # amostras por segundo (como os efeitos sonoros)
random.seed(11)     # semente fixa: a música sai sempre igual

# ---------- Notas ----------
SEMITOM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

# Frequência (Hz) de uma nota com nome, ex.: 'A4' = 440, 'F#5', 'Bb3'.
def freq(nome):
    n = SEMITOM[nome[0]]
    resto = nome[1:]
    if resto[0] == '#': n += 1; resto = resto[1:]
    elif resto[0] == 'b': n -= 1; resto = resto[1:]
    midi = n + 12 * (int(resto) + 1)
    return 440 * 2 ** ((midi - 69) / 12)

# Lê uma pauta "E5:0.5 G5:1 -:2" para uma lista de (frequência ou None, tempos).
def pauta(texto):
    notas = []
    for parte in texto.split():
        nome, tempos = parte.split(':')
        notas.append((None if nome == '-' else freq(nome), float(tempos)))
    return notas

# Acordes: nome -> notas (a primeira é a fundamental, usada no baixo).
ACORDES = {
    'Am': ['A3', 'C4', 'E4'], 'C': ['C3', 'E3', 'G3'], 'D': ['D3', 'F#3', 'A3'],
    'Dm': ['D3', 'F3', 'A3'], 'E': ['E3', 'G#3', 'B3'], 'Em': ['E3', 'G3', 'B3'],
    'F': ['F3', 'A3', 'C4'], 'G': ['G3', 'B3', 'D4'], 'B': ['B2', 'D#3', 'F#3'],
}

# ---------- Instrumentos ----------
# Onda: quadrada (com "duty" = parte do ciclo em cima; 0.25 soa mais fina), triângulo ou seno.
def onda(tipo, fase, duty=0.5):
    f = fase % 1
    if tipo == 'quadrada': return 1 if f < duty else -1
    if tipo == 'triangulo': return 4 * abs(f - 0.5) - 1
    return math.sin(2 * math.pi * f)

# Uma nota com envelope: ataque rápido, desce um pouco e acaba suave (sem estalos).
def nota(f, dur, tipo, vol, duty=0.5, sustain=0.6):
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR
        env = min(1, t / 0.006)                                  # ataque de 6 ms
        env *= sustain + (1 - sustain) * math.exp(-t * 12)       # decai até ao sustain
        env *= min(1, (n - i) / (SR * 0.02))                     # 20 ms a desaparecer no fim
        out.append(onda(tipo, f * t, duty) * env * vol)
    return out

# Bateria feita com ruído e senos que descem de tom.
def bombo(vol):            # "kick": seno que desce de 150 Hz para 40 Hz
    n = int(SR * 0.15); fase = 0; out = []
    for i in range(n):
        p = i / n; fase += (150 - 110 * p) / SR
        out.append(math.sin(2 * math.pi * fase) * (1 - p) ** 2 * vol)
    return out

def tarola(vol):           # "snare": ruído curto
    n = int(SR * 0.12)
    return [(random.random() * 2 - 1) * (1 - i / n) ** 3 * vol for i in range(n)]

def prato(vol):            # "hi-hat": ruído muito curto
    n = int(SR * 0.04)
    return [(random.random() * 2 - 1) * (1 - i / n) ** 4 * vol for i in range(n)]

def gota(vol):             # pingo de água (cavernas): seno agudo que desce
    n = int(SR * 0.09); fase = 0; out = []
    for i in range(n):
        p = i / n; fase += (2400 - 1000 * p) / SR
        out.append(math.sin(2 * math.pi * fase) * (1 - p) ** 2 * vol)
    return out

# ---------- Mistura ----------
# Soma um som à faixa a partir do tempo 'inicio' (em segundos).
def misturar(faixa, som, inicio):
    a = int(inicio * SR)
    for i, s in enumerate(som):
        if a + i < len(faixa): faixa[a + i] += s

# Toca uma lista de notas em sequência a partir do início da faixa.
def tocar_pauta(faixa, notas, seg_tempo, tipo, vol, duty=0.5):
    t = 0
    for f, tempos in notas:
        if f: misturar(faixa, nota(f, tempos * seg_tempo, tipo, vol, duty), t)
        t += tempos * seg_tempo
    return t

def gravar(nome, faixa):
    pico = max(abs(s) for s in faixa)
    with wave.open(f'{sys.argv[1]}/{nome}.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(s / pico * 0.9 * 30000)) for s in faixa))
    print(nome, f'{len(faixa) / SR:.1f} s')

# Compõe uma música: melodia, acordes (um por compasso de 4 tempos), padrão de baixo,
# arpejo opcional e bateria. Cada padrão tem 8 colcheias por compasso.
def compor(nome, bpm, melodia, acordes, baixo, bateria, arpejo=None, extra=None):
    seg = 60 / bpm                                  # segundos por tempo
    total = len(acordes) * 4 * seg
    faixa = [0.0] * int(total * SR)
    # Confirma que a melodia tem exatamente o comprimento dos compassos (o loop fica certo).
    assert abs(sum(t for _, t in melodia) - len(acordes) * 4) < 1e-6, nome
    tocar_pauta(faixa, melodia, seg, 'quadrada', 0.22, duty=0.25)

    for c, acorde in enumerate(acordes):
        notas = [freq(n) for n in ACORDES[acorde]]
        inicio = c * 4 * seg
        for k in range(8):                          # 8 colcheias por compasso
            t = inicio + k * seg / 2
            # Baixo: índice da nota do acorde (0 = fundamental; +3 = uma oitava acima).
            if baixo[k] is not None:
                i = baixo[k]
                f = notas[i % 3] * (2 if i >= 3 else 1) / 2
                misturar(faixa, nota(f, seg / 2, 'triangulo', 0.45, sustain=0.8), t)
            if arpejo and arpejo[k] is not None:
                i = arpejo[k]
                f = notas[i % 3] * (2 if i >= 3 else 1) * 2
                misturar(faixa, nota(f, seg / 2, 'quadrada', 0.07), t)
            sons = {'K': bombo(0.6), 'S': tarola(0.25), 'H': prato(0.08), 'h': prato(0.04)}
            for letra in bateria[k]:
                misturar(faixa, sons[letra], t)
        if extra: extra(faixa, c, inicio, seg)
    gravar(nome, faixa)

# ---------- Nível 1: selva em ruínas (ré dórico, 120 bpm, aventura) ----------
compor('nivel1', 120,
    melodia=pauta('''
        D5:1 F5:0.5 A5:0.5 G5:1 F5:0.5 E5:0.5    E5:1.5 C5:0.5 E5:1 G5:1
        D5:1 B4:0.5 D5:0.5 G5:1.5 F5:0.5         E5:1 D5:1 A4:2
        D5:0.5 E5:0.5 F5:1 A5:1 C6:1             B5:0.5 A5:0.5 G5:1 E5:1 G5:1
        A5:1.5 G5:0.5 E5:1 C5:1                  D5:1 E5:1 -:2
        B4:0.5 D5:0.5 G5:1 F5:0.5 E5:0.5 D5:1    C5:0.5 E5:0.5 A5:1 G5:0.5 F5:0.5 E5:1
        F5:1 A5:1 D6:1.5 C6:0.5                  C6:1 G5:1 E5:2
        G5:1 A5:0.5 B5:0.5 D6:1 B5:1             C6:1.5 B5:0.5 A5:1 E5:1
        F5:1 E5:0.5 D5:0.5 A4:1 C5:1             D5:2 -:2'''),
    acordes=['Dm', 'C', 'G', 'Dm', 'Dm', 'C', 'Am', 'Am', 'G', 'Am', 'Dm', 'C', 'G', 'Am', 'Dm', 'Dm'],
    baixo=[0, 0, 2, 3, 0, 2, 3, 2],
    bateria=['KH', 'h', 'H', 'h', 'KH', 'h', 'SH', 'h'])

# ---------- Nível 2: cavernas e criptas (lá menor, 84 bpm, sombrio) ----------
def pingos(faixa, c, inicio, seg):
    # Pingos de água em alguns compassos, fora do tempo, para dar ambiente de gruta.
    if c in (1, 4, 6):
        misturar(faixa, gota(0.12), inicio + 2.5 * seg)

compor('nivel2', 84,
    melodia=pauta('''
        -:2 E5:2      C5:3 B4:1      A4:2 C5:1 D5:1     B4:3 G#4:1
        A4:2 E5:2     F5:1.5 E5:0.5 C5:2     D5:2 F5:1 E5:1     B4:2 G#4:2'''),
    acordes=['Am', 'Am', 'F', 'E', 'Am', 'Am', 'Dm', 'E'],
    baixo=[0, None, None, None, 0, None, None, None],
    arpejo=[0, 2, 3, 4, 3, 2, 1, 2],
    bateria=['K', '', '', '', 'h', '', '', ''],
    extra=pingos)

# ---------- Boss: guardião (mi menor, 152 bpm, rápido) ----------
compor('boss', 152,
    melodia=pauta('''
        E5:0.5 E5:0.5 G5:0.5 E5:0.5 B5:1 A5:1      G5:0.5 F#5:0.5 E5:1 D5:1 E5:1
        C5:0.5 E5:0.5 G5:1 C6:1 B5:1               A5:1.5 F#5:0.5 D5:1 F#5:1
        E5:0.5 E5:0.5 G5:0.5 E5:0.5 B5:1 D6:1      C6:0.5 B5:0.5 A5:0.5 G5:0.5 F#5:1 G5:1
        E5:1 G5:1 C6:1.5 B5:0.5                    B5:2 F#5:1 D#5:1
        A4:0.5 C5:0.5 E5:1 A5:1 G5:1               E5:0.5 D5:0.5 C5:1 B4:1 C5:1
        B4:0.5 E5:0.5 G5:1 B5:1 A5:1               G5:1.5 F#5:0.5 E5:2
        G5:0.5 G5:0.5 A5:0.5 G5:0.5 E5:1 C5:1      F#5:0.5 F#5:0.5 G5:0.5 F#5:0.5 D5:1 A5:1
        B5:1 A5:0.5 G5:0.5 F#5:1 D#5:1             F#5:1 D#5:1 B4:2'''),
    acordes=['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B', 'Am', 'Am', 'Em', 'Em', 'C', 'D', 'B', 'B'],
    baixo=[0, 0, 3, 0, 0, 3, 0, 3],
    bateria=['KH', 'H', 'SH', 'KH', 'KH', 'H', 'SH', 'H'])
