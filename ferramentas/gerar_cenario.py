# Gera por código (pixel art) as paredes, os portões e as escadas das salas.
#
# ATENÇÃO: depois de gerado, o assets/cenario/tiles.png foi retocado à mão no Piskel
# (paredes do nível 1 só com árvores, rochas e plantas retocadas).
# Na versão final também foram tiradas as paredes vistas de frente (frames 24-31 e 40-47):
# todas as paredes passaram a ser vistas de cima. Correr este script outra vez
# apaga esses retoques; serve como registo de como os tiles foram criados.
# Corre DEPOIS do montar_tileset.py: abre assets/cenario/tiles.png e substitui estes frames
# (a ordem tem de bater com TILES em src/config.js):
#   16-23 muro_terra   nível 1, paredes vistas de cima: copas de árvores (6) e terra (2)
#   24-31 base_terra   nível 1, parede de cima vista de frente: troncos, copas e barreira de terra
#   32-39 muro_pedra   nível 2, paredes vistas de cima: tijolo azul-acinzentado
#   40-47 base_pedra   nível 2, parede de cima vista de frente: tijolo com musgo na base
#   57    porta_madeira nível 1, portão de tábuas
#   58    porta_pesada  nível 2, portão de madeira escura com cintas de ferro
# e cria assets/cenario/escada.png (32x32): escadaria de pedra a descer para o escuro.
# Atenção: o escada.png foi depois retocado à mão no Piskel; correr o script outra vez apaga esses retoques.
#
# Tudo usa um gerador com semente fixa: correr o script duas vezes dá as mesmas imagens.
#
# Uso: python ferramentas/gerar_cenario.py [pasta do cenário]
import random
import sys
from PIL import Image

PASTA = (sys.argv[1] if len(sys.argv) > 1 else 'assets/cenario').rstrip('/') + '/'
T = 16
rng = random.Random(2025)


def cor(h):
    """'#rrggbb' -> (r, g, b, 255)"""
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


# ---------- Paletas ----------
# Relva do chão do nível 1 (para a base das paredes se ligar ao chão).
RELVA = [cor('#22410d'), cor('#255603'), cor('#2a6202'), cor('#327404'), cor('#337903'), cor('#4f9a1a')]
# Copas das árvores (do mais escuro para o mais claro).
COPA = [cor('#0f2408'), cor('#1a3a0c'), cor('#22500a'), cor('#2e6a0e'), cor('#3f8616'), cor('#5aa524')]
# Terra e troncos.
TERRA = [cor('#2a1710'), cor('#3b2018'), cor('#47281f'), cor('#5a3221'), cor('#6e3d23'), cor('#7d4c2e'), cor('#8e5c38')]
TRONCO = [cor('#24150e'), cor('#3b2418'), cor('#563622'), cor('#6e4a2c')]
# Tijolo azul-acinzentado do nível 2 (cores tiradas do tile desenhado no Piskel, tilesv2).
JUNTA = cor('#202424')
TIJOLO = [cor('#2f3739'), cor('#384345'), cor('#445355'), cor('#526568')]
TIJOLO_LUZ = cor('#647a7e')
TIJOLO_SOMBRA = cor('#282e2e')
MUSGO = [cor('#22410d'), cor('#2a6202'), cor('#337604')]
# Madeira e ferro dos portões.
MADEIRA = [cor('#47281f'), cor('#6e3d23'), cor('#8e5c38'), cor('#a8703f')]
MADEIRA_ESCURA = [cor('#1c1210'), cor('#2e1e16'), cor('#3e2a1c'), cor('#523a26')]
FERRO = [cor('#1c2428'), cor('#3b535e'), cor('#5c8ea5'), cor('#8ac6e0')]
CONTORNO = cor('#141412')
# Pedra das escadas.
PEDRA = [cor('#141210'), cor('#2a2622'), cor('#433d36'), cor('#5c554b'), cor('#776e60'), cor('#958a78'), cor('#b0a690')]


def novo():
    return Image.new('RGBA', (T, T), (0, 0, 0, 0))


def ponto(img, x, y, c):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), c)


def circulo(img, cx, cy, r, c):
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                ponto(img, x, y, c)


def tufo(img, x, y_base, altura):
    """Erva a crescer para cima a partir de y_base."""
    for i in range(altura):
        ponto(img, x, y_base - i, RELVA[3] if i < altura - 1 else RELVA[5])


# ---------- Nível 1: paredes vistas de cima ----------
def copa_de_cima():
    """Copa de árvore vista de cima: tufos de folhas que se juntam numa mancha de floresta."""
    img = Image.new('RGBA', (T, T), COPA[1])
    # Sombra entre as copas (pontos escuros soltos).
    for _ in range(14):
        ponto(img, rng.randrange(T), rng.randrange(T), COPA[0])
    # Tufos de folhas: cada um tem sombra, cor média, luz em cima à esquerda e um brilho.
    for _ in range(rng.randint(3, 4)):
        cx, cy, r = rng.uniform(2, 13), rng.uniform(2, 13), rng.uniform(3.2, 5)
        circulo(img, cx + 0.8, cy + 0.8, r, COPA[0])
        circulo(img, cx, cy, r, COPA[2])
        circulo(img, cx - 0.8, cy - 0.8, r * 0.65, COPA[3])
        circulo(img, cx - 1.4, cy - 1.4, r * 0.3, COPA[4])
        ponto(img, round(cx - 1.5), round(cy - 1.8), COPA[5])
    return img


def terra_de_cima():
    """Terra batida vista de cima: torrões, pedrinhas e raízes."""
    img = Image.new('RGBA', (T, T), TERRA[3])
    for _ in range(40):
        ponto(img, rng.randrange(T), rng.randrange(T), rng.choice([TERRA[2], TERRA[4]]))
    for _ in range(rng.randint(3, 5)):   # torrões com luz em cima e sombra em baixo
        x, y = rng.randrange(1, 14), rng.randrange(1, 14)
        for dx in range(2):
            ponto(img, x + dx, y, TERRA[5])
            ponto(img, x + dx, y + 1, TERRA[4])
            ponto(img, x + dx, y + 2, TERRA[1])
        ponto(img, x, y - 1, TERRA[6])
    if rng.random() < 0.6:               # uma raiz a atravessar
        x, y = rng.randrange(T), 0
        while y < T:
            ponto(img, x, y, TRONCO[1])
            ponto(img, x + 1, y, TRONCO[2])
            y += 1
            x += rng.choice([-1, 0, 0, 1])
    return img


# ---------- Nível 1: parede de cima (vista de frente) ----------
def fundo_floresta(img):
    """Fundo escuro de floresta e copas no topo."""
    for y in range(T):
        for x in range(T):
            img.putpixel((x, y), COPA[0] if (x + y) % 5 else COPA[1])
    for _ in range(4):
        cx = rng.uniform(0, 15)
        circulo(img, cx, rng.uniform(1, 3), rng.uniform(3, 4.5), COPA[2])
        circulo(img, cx - 0.7, rng.uniform(0.5, 2), 2.2, COPA[3])
        ponto(img, round(cx - 1), 1, COPA[4])


def base_floresta(img):
    """Barreira de terra em baixo, com erva a encostar ao chão de relva."""
    for y in range(11, T):
        for x in range(T):
            img.putpixel((x, y), TERRA[2] if y < 13 else TERRA[1])
    for x in range(T):
        if rng.random() < 0.5:
            ponto(img, x, 11, TERRA[4])
    for x in range(T):                   # relva na base (liga ao chão)
        ponto(img, x, 15, RELVA[rng.choice([2, 3, 4])])
        if rng.random() < 0.55:
            tufo(img, x, 14, rng.randint(1, 3))


def tronco(img, x0, largura):
    for y in range(4, 13):
        for x in range(x0, x0 + largura):
            c = TRONCO[2]
            if x == x0:
                c = TRONCO[1]            # lado na sombra
            elif x == x0 + largura - 1:
                c = TRONCO[3]            # lado com luz
            elif rng.random() < 0.15:
                c = TRONCO[1]            # nós da casca
            ponto(img, x, y, c)
    # Raízes a abrir para os lados.
    ponto(img, x0 - 1, 12, TRONCO[1])
    ponto(img, x0 + largura, 12, TRONCO[2])
    ponto(img, x0 - 1, 11, TRONCO[0])


def arvores_de_frente():
    img = novo()
    fundo_floresta(img)
    base_floresta(img)
    if rng.random() < 0.5:
        tronco(img, rng.randint(4, 8), 4)
    else:
        tronco(img, rng.randint(1, 3), 3)
        tronco(img, rng.randint(9, 11), 3)
    # Copa por cima dos troncos.
    for _ in range(3):
        cx = rng.uniform(1, 14)
        circulo(img, cx, rng.uniform(2, 4), rng.uniform(2.5, 3.5), COPA[2])
        ponto(img, round(cx - 1), 2, COPA[4])
    return img


def barreira_de_terra():
    """Muro de terra visto de frente, com raízes penduradas e relva na base."""
    img = Image.new('RGBA', (T, T), TERRA[3])
    for y in range(T):
        for x in range(T):
            if rng.random() < 0.25:
                img.putpixel((x, y), TERRA[2] if y % 4 else TERRA[4])
    for x in range(T):                   # topo com relva por cima
        ponto(img, x, 0, RELVA[2])
        if rng.random() < 0.6:
            ponto(img, x, 1, RELVA[1])
    for _ in range(2):                   # raízes penduradas
        x = rng.randrange(1, 15)
        for y in range(1, rng.randint(6, 10)):
            ponto(img, x, y, TRONCO[1])
    for _ in range(3):                   # pedras na terra
        x, y = rng.randrange(1, 14), rng.randrange(3, 11)
        ponto(img, x, y, TERRA[6]); ponto(img, x + 1, y, TERRA[5]); ponto(img, x, y + 1, TERRA[1])
    for x in range(T):
        ponto(img, x, 13, TERRA[1])
        ponto(img, x, 14, TERRA[0])
        ponto(img, x, 15, RELVA[rng.choice([2, 3, 4])])
        if rng.random() < 0.6:
            tufo(img, x, 14, rng.randint(1, 3))
    return img


# ---------- Nível 2: tijolo azul-acinzentado ----------
def tijolos(img, altura, desvio):
    """Fiadas de tijolos 8x4 (3 de tijolo + 1 de junta), desencontradas fiada a fiada."""
    for linha in range(0, altura, 4):
        meio = (linha // 4 + desvio) % 2 == 1
        inicio = -4 if meio else 0
        for bx in range(inicio, T, 8):
            base = rng.choice(TIJOLO)
            for y in range(linha, min(linha + 3, altura)):
                for x in range(bx, bx + 7):
                    c = base
                    if y == linha:
                        c = TIJOLO_LUZ if base == TIJOLO[3] else TIJOLO[min(3, TIJOLO.index(base) + 1)]
                    elif y == linha + 2:
                        c = TIJOLO_SOMBRA
                    elif rng.random() < 0.08:
                        c = TIJOLO[max(0, TIJOLO.index(base) - 1)]
                    ponto(img, x, y, c)
            for y in range(linha, linha + 4):    # junta vertical
                ponto(img, bx + 7, y, JUNTA)
        for x in range(T):                        # junta horizontal
            ponto(img, x, linha + 3, JUNTA)


def tijolo_de_cima():
    img = Image.new('RGBA', (T, T), JUNTA)
    tijolos(img, T, rng.randint(0, 1))
    if rng.random() < 0.35:                       # fenda
        x, y = rng.randrange(2, 14), rng.randrange(2, 10)
        for i in range(4):
            ponto(img, x + rng.choice([0, 1]), y + i, JUNTA)
    if rng.random() < 0.3:                        # musgo entre os tijolos
        for _ in range(4):
            ponto(img, rng.randrange(T), rng.randrange(T), rng.choice(MUSGO))
    return img


def tijolo_de_frente():
    img = Image.new('RGBA', (T, T), JUNTA)
    tijolos(img, 12, 0)
    for x in range(T):                            # sombra e musgo na base (liga ao chão)
        ponto(img, x, 12, TIJOLO_SOMBRA)
        ponto(img, x, 13, JUNTA)
        ponto(img, x, 14, rng.choice(MUSGO[:2]))
        ponto(img, x, 15, rng.choice(MUSGO))
        if rng.random() < 0.45:
            ponto(img, x, 13, MUSGO[1])
            if rng.random() < 0.5:
                ponto(img, x, 12, MUSGO[2])
    return img


# ---------- Portões ----------
def portao_madeira():
    """Nível 1: tábuas claras na vertical, duas travessas e pregos."""
    img = Image.new('RGBA', (T, T), CONTORNO)
    for x in range(1, 15):
        tabua = (x - 1) // 4
        for y in range(1, 15):
            c = MADEIRA[2] if tabua % 2 == 0 else MADEIRA[1]
            if (x - 1) % 4 == 3:
                c = MADEIRA[0]                    # fenda entre tábuas
            elif y == 1:
                c = MADEIRA[3]                    # topo das tábuas
            elif rng.random() < 0.08:
                c = MADEIRA[1]                    # veios
            ponto(img, x, y, c)
    for y0 in (3, 10):                            # travessas
        for x in range(1, 15):
            ponto(img, x, y0, MADEIRA[3])
            ponto(img, x, y0 + 1, MADEIRA[1])
            ponto(img, x, y0 + 2, MADEIRA[0])
        for x in (2, 13):                         # pregos
            ponto(img, x, y0 + 1, FERRO[3])
    return img


def portao_pesado():
    """Nível 2: madeira escura e grossa, cintas de ferro com rebites e uma argola."""
    img = Image.new('RGBA', (T, T), CONTORNO)
    for x in range(1, 15):
        for y in range(1, 15):
            c = MADEIRA_ESCURA[2] if ((x - 1) // 5) % 2 == 0 else MADEIRA_ESCURA[3]
            if (x - 1) % 5 == 4:
                c = MADEIRA_ESCURA[0]
            elif rng.random() < 0.1:
                c = MADEIRA_ESCURA[1]
            ponto(img, x, y, c)
    for y0 in (2, 11):                            # cintas de ferro com rebites
        for x in range(1, 15):
            ponto(img, x, y0, FERRO[2])
            ponto(img, x, y0 + 1, FERRO[1])
            ponto(img, x, y0 + 2, FERRO[0])
        for x in (2, 6, 9, 13):
            ponto(img, x, y0 + 1, FERRO[3])
    # Argola de ferro ao centro.
    for x, y in [(7, 6), (8, 6), (6, 7), (9, 7), (6, 8), (9, 8), (7, 9), (8, 9)]:
        ponto(img, x, y, FERRO[2])
    ponto(img, 7, 6, FERRO[3])
    ponto(img, 7, 10, FERRO[0]); ponto(img, 8, 10, FERRO[0])
    return img


# ---------- Escadas ----------
def escada():
    """Escadaria de pedra vista de cima: degraus cada vez mais escuros até ao fundo."""
    L = 32
    img = Image.new('RGBA', (L, L), (0, 0, 0, 0))
    # Moldura de pedra (blocos com luz em cima e sombra em baixo).
    for y in range(L):
        for x in range(L):
            if x < 3 or x >= L - 3 or y < 3 or y >= L - 3:
                c = PEDRA[4] if (x // 6 + y // 6) % 2 else PEDRA[5]
                if (x % 6 == 0 and (y < 3 or y >= L - 3)) or (y % 6 == 0 and (x < 3 or x >= L - 3)):
                    c = PEDRA[2]                  # juntas entre blocos
                if y == 0 or x == 0:
                    c = PEDRA[6]
                if y == L - 1 or x == L - 1:
                    c = PEDRA[1]
                img.putpixel((x, y), c)
    # Degraus: o de baixo (mais perto) é o mais claro; cada um mais escuro e mais curto.
    degraus = [(25, 28, PEDRA[5]), (21, 25, PEDRA[4]), (17, 21, PEDRA[3]), (13, 17, PEDRA[2]),
               (9, 13, PEDRA[1]), (3, 9, PEDRA[0])]
    for i, (y0, y1, c) in enumerate(degraus):
        for y in range(y0, y1):
            for x in range(3, L - 3):
                cc = c
                if y == y0 and i < len(degraus) - 1:
                    cc = PEDRA[min(6, PEDRA.index(c) + 1)]   # aresta do degrau com luz
                elif y == y1 - 1 and i < len(degraus) - 1:
                    cc = PEDRA[max(0, PEDRA.index(c) - 1)]   # espelho do degrau na sombra
                img.putpixel((x, y), cc)
    # Paredes laterais do poço: sombra a escurecer para o fundo.
    for y in range(3, L - 3):
        for x in (3, 4, L - 5, L - 4):
            img.putpixel((x, y), PEDRA[0] if y < 17 else PEDRA[1])
    # Um pouco de musgo e uma fenda na moldura.
    for x, y in [(1, 9), (2, 10), (29, 22), (30, 21), (12, 30), (13, 29)]:
        img.putpixel((x, y), MUSGO[rng.randint(1, 2)])
    for x, y in [(20, 1), (21, 2), (21, 3)]:
        img.putpixel((x, y), PEDRA[1])
    return img


# ---------- Montagem ----------
folha = Image.open(PASTA + 'tiles.png').convert('RGBA')


def por(frame, img):
    x, y = (frame % 8) * T, (frame // 8) * T
    folha.paste((0, 0, 0, 0), (x, y, x + T, y + T))
    folha.alpha_composite(img, (x, y))


# Nível 1: 6 copas de árvores e 2 de terra (a floresta domina; a terra aparece em manchas).
for i, img in enumerate([copa_de_cima() for _ in range(6)] + [terra_de_cima() for _ in range(2)]):
    por(16 + i, img)
# Parede de cima: 5 com árvores e 3 de barreira de terra.
for i, img in enumerate([arvores_de_frente() for _ in range(5)] + [barreira_de_terra() for _ in range(3)]):
    por(24 + i, img)
# Nível 2.
for i in range(8):
    por(32 + i, tijolo_de_cima())
for i in range(8):
    por(40 + i, tijolo_de_frente())
por(57, portao_madeira())
por(58, portao_pesado())
folha.save(PASTA + 'tiles.png')
escada().save(PASTA + 'escada.png')
print('tiles.png e escada.png gerados')
