"""Descobre como cada regiao da imagem anda de um quadro para o seguinte.

O drone passa colado na parede: ela corre pela tela enquanto o fundo quase nao anda, e uma correcao
unica para a imagem toda faz a camera tremer. Aqui a imagem vira uma malha e cada ponto dela
tem o seu deslocamento. O site usa isso para mostrar o caminho entre dois quadros sem misturar imagens.
"""
import gzip

import cv2
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as sl

cv2.setNumThreads(1)
W, H = 1920, 1080
GX, GY = 40, 24      # celulas da malha
FIRMEZA = 0.02       # quanto a malha resiste a dobrar
LEMBRANCA = 0.1      # peso do palpite dos quadros vizinhos, em pontos por no da malha


NOS = np.stack(np.meshgrid(np.linspace(0, W, GX + 1), np.linspace(0, H, GY + 1)), -1).reshape(-1, 2)


def _regras():
    linhas, colunas, valores, n = [], [], [], 0
    ponto = lambda x, y: y * (GX + 1) + x
    def regra(itens):
        nonlocal n
        for i, v in itens:
            linhas.append(n); colunas.append(i); valores.append(v)
        n += 1
    for y in range(GY + 1):
        for x in range(GX + 1):
            if 0 < x < GX:
                regra([(ponto(x - 1, y), 1), (ponto(x, y), -2), (ponto(x + 1, y), 1)])
            if 0 < y < GY:
                regra([(ponto(x, y - 1), 1), (ponto(x, y), -2), (ponto(x, y + 1), 1)])
            if x < GX and y < GY:
                regra([(ponto(x, y), 1), (ponto(x + 1, y), -1), (ponto(x, y + 1), -1), (ponto(x + 1, y + 1), 1)])
    r = sp.csr_matrix((valores, (linhas, colunas)), (n, (GX + 1) * (GY + 1)))
    return r.T @ r


REGRAS = _regras()


def na_malha(p):
    """Matriz que le a malha nos pontos p."""
    u = np.clip(p[:, 0] / W * GX, 0, GX - 1e-6)
    v = np.clip(p[:, 1] / H * GY, 0, GY - 1e-6)
    i, j = u.astype(int), v.astype(int)
    a, b, k, m = u - i, v - j, j * (GX + 1) + i, np.arange(len(p))
    return sp.csr_matrix((np.r_[(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b],
                          (np.r_[m, m, m, m], np.r_[k, k + 1, k + GX + 1, k + GX + 2])), (len(p), REGRAS.shape[0]))


def ajustar(p, d, vista, palpite=None):
    """Malha que melhor explica os deslocamentos d nos pontos p; quem discorda ou mal se ve pesa menos.
    Onde faltam pontos, vale o palpite dos quadros vizinhos."""
    base, peso = na_malha(p), vista
    for _ in range(12):
        lado = LEMBRANCA if palpite is not None else 1e-6
        conta = base.T @ sp.diags(peso) @ base + FIRMEZA * vista.sum() / REGRAS.shape[0] * REGRAS + lado * sp.eye(REGRAS.shape[0])
        malha = sl.splu(conta.tocsc()).solve(np.asarray(base.T @ (peso[:, None] * d)) + (lado * palpite if palpite is not None else 0))
        sobra = np.hypot(*(d - base @ malha).T)
        peso = vista / (1 + (sobra / max(1.5, np.median(sobra) * 2)) ** 2)
    return malha


def ao_contrario(ida):
    """A mesma malha vista do outro quadro: em cada no, o caminho de volta."""
    volta = -ida
    for _ in range(8):
        volta = -(na_malha(NOS + volta) @ ida)
    return volta


def seguir(a, b, palpite):
    """Pontos de a encontrados em b, conferidos na volta. Com palpite, so procura perto dele."""
    cantos = []
    for y in range(0, H, 90):
        for x in range(0, W, 96):
            achados = cv2.goodFeaturesToTrack(a[y:y + 90, x:x + 96], 10, .01, 8)
            if achados is not None:
                cantos += [(c[0][0] + x, c[0][1] + y) for c in achados]
    p = np.float32(cantos).reshape(-1, 1, 2)
    modo = dict(winSize=(41, 41), maxLevel=5, criteria=(3, 40, .01), flags=0)
    chute = None
    if palpite is not None:
        modo.update(maxLevel=1, flags=cv2.OPTFLOW_USE_INITIAL_FLOW)
        chute = (p[:, 0] + na_malha(p[:, 0]) @ palpite).astype(np.float32).reshape(-1, 1, 2)
    q, foi, _ = cv2.calcOpticalFlowPyrLK(a, b, p, None if chute is None else chute.copy(), **modo)
    r, voltou, _ = cv2.calcOpticalFlowPyrLK(b, a, q, None if chute is None else p.copy(), **modo)
    ok = (foi[:, 0] == 1) & (voltou[:, 0] == 1) & (np.hypot(*(r - p)[:, 0].T) < .6)
    if chute is not None:
        ok &= np.hypot(*(q - chute)[:, 0].T) < 8
    return p[ok, 0].astype(float), q[ok, 0].astype(float)


def contraste(imagem, p):
    """Quanto cada ponto chama a atencao: luminarias e bordas valem 1, brilhos fracos no vidro quase nada."""
    imagem = imagem.astype(np.float32)
    media = cv2.blur(imagem, (17, 17))
    desvio = np.sqrt(np.maximum(cv2.blur(imagem * imagem, (17, 17)) - media * media, 0))
    x, y = np.clip(p.round().astype(int), 0, (W - 1, H - 1)).T
    return np.clip(desvio[y, x] / 30, .1, 1)


def completar(p, q, vista):
    """Onde nao ha pontos (parede correndo rapido), usa o plano dos vizinhos: parede, teto, piso ou fundo."""
    dono, planos = -np.ones(len(p), int), []
    for _ in range(5):
        livres = np.where(dono < 0)[0]
        if len(livres) < 60:
            break
        plano, dentro = cv2.findHomography(p[livres], q[livres], cv2.USAC_MAGSAC, 2.0, maxIters=4000, confidence=.999)
        if plano is None or dentro.sum() < 40:
            break
        dono[livres[dentro[:, 0] == 1]] = len(planos)
        planos.append(plano)
    p, q, vista, dono = p[dono >= 0], q[dono >= 0], vista[dono >= 0], dono[dono >= 0]
    novos = []
    for y in range(0, H + 1, 45):
        for x in range(0, W + 1, 48):
            longe = np.hypot(p[:, 0] - x, p[:, 1] - y)
            if (longe < 60).sum() >= 2:
                continue
            votos = np.bincount(dono[np.argsort(longe)[:9]])
            if votos.max() >= 7:
                u, v, w = planos[votos.argmax()] @ (x, y, 1)
                if np.hypot(u / w - x, v / w - y) < 220:
                    novos.append((x, y, u / w, v / w))
    if novos:
        novos = np.array(novos)
        p, q, vista = np.r_[p, novos[:, :2]], np.r_[q, novos[:, 2:]], np.r_[vista, np.full(len(novos), .1)]
    return p, q, vista


def _ler(arquivo):
    imagem = cv2.imdecode(np.fromfile(str(arquivo), np.uint8), cv2.IMREAD_GRAYSCALE)
    return imagem, cv2.createCLAHE(3, (8, 5)).apply(imagem)


def par(trabalho):
    """Malhas de ida (a para b) e de volta (b para a), em pixels."""
    a, b, palpite = trabalho
    (cena, a), (_, b) = _ler(a), _ler(b)
    for tentativa in (palpite,) if palpite is not None else (None, 'refinar'):
        p, q = seguir(a, b, ida if isinstance(tentativa, str) else tentativa)
        p, q, vista = completar(p, q, contraste(cena, p))
        ida = ajustar(p, q - p, vista, palpite)
    return ida, ajustar(q, p - q, vista, None if palpite is None else ao_contrario(palpite))


def malhas(arquivos, fila):
    """Ida e volta de cada par de quadros seguidos, em pixels: [pares, 2, nos, 2]."""
    pares = list(zip(arquivos, arquivos[1:]))
    primeira = np.array([ida for ida, _ in fila.map(par, [(a, b, None) for a, b in pares])])
    # A camera anda macio: a mediana dos vizinhos no tempo corrige quem se perdeu em linhas repetidas.
    borda = np.pad(primeira, ((3, 3), (0, 0), (0, 0)), 'edge')
    palpites = [np.median(borda[k:k + 7], axis=0) for k in range(len(pares))]
    return np.array(list(fila.map(par, [(a, b, g) for (a, b), g in zip(pares, palpites)])))


def gravar(destinos, malhas, largura=W, esquerda=None):
    """Guarda as malhas para o site, no recorte que comeca em `esquerda` (um valor por quadro).
    `destinos` diz em que arquivo vai cada trecho: {arquivo: (da passagem, ate antes da passagem)}.
    Devolve as colunas, as linhas e o maior passo, em telas. Cada passo vira um byte com sinal, com
    mais detalhe perto do zero: byte = raiz(passo / maior) * 127."""
    colunas = round(GX * largura / W)
    esquerda = np.zeros(len(malhas) + 1) if esquerda is None else np.asarray(esquerda, float)
    nos = np.stack(np.meshgrid(np.linspace(0, largura, colunas + 1), np.linspace(0, H, GY + 1)), -1).reshape(-1, 2)
    passos = np.zeros((len(malhas), 2, len(nos), 2))
    for k, (ida, volta) in enumerate(malhas):
        for lado, malha, aqui, la in ((0, ida, esquerda[k], esquerda[k + 1]), (1, volta, esquerda[k + 1], esquerda[k])):
            passos[k, lado] = na_malha(nos + (aqui, 0)) @ malha + (aqui - la, 0)
    passos /= (largura, H)
    maior = float(np.ceil(np.abs(passos).max() * 1000) / 1000)
    dados = np.round(np.sign(passos) * np.sqrt(np.abs(passos) / maior) * 127).astype(np.int8)
    for destino, (de, ate) in destinos.items():
        destino.write_bytes(gzip.compress(np.moveaxis(dados[de:ate], 3, 2).tobytes(), 9, mtime=0))
    return [colunas, GY, maior]
