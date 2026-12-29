"""Filme curto do voo da cabine, que toca sozinho na home (janela Comercial e faixa do voo).

Uso:  python scripts/voo-leve.py PASTA_DA_ENTRADA [--de 150] [--ate 563] [--capa 530] [--crf 29]
      python scripts/voo-leve.py PASTA_DA_ENTRADA --equipe PASTA_DA_EQUIPE --nome voo-abertura --largura 1600 --crf 28   (tela cheia da abertura)

Com --equipe, a cena dos tecnicos aplicando a pelicula entra depois que o drone para. Com --volta, o drone recua ate a vista
larga da cabine, e o filme fica na ordem do voo pilotado: voo, tecnicos, volta. Ele comeca meio segundo antes do fim da volta,
na vista larga (a capa), e dali passa para o comeco do voo.

Pega um trecho dos quadros da entrada (os mesmos do voo completo), sem pular nenhum, e grava
public/home/voo-leve.mp4 com a capa public/home/voo-leve.webp. Os ultimos quadros se misturam
aos primeiros, para a volta ao comeco nao dar tranco. O filme e uma roda: ele comeca no quadro
da capa (a cabine inteira, com o carro estacionado) e passa pela emenda no meio do caminho.
Precisa do ffmpeg.
"""
import argparse, subprocess
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parents[1]
SAIDA = RAIZ / 'public/home'
TAMANHO = [960, 540]
RITMO = 30         # os quadros sao de 24 por segundo: a 30, o voo anda um pouco mais depressa e sem repetir quadro
EMENDA = 16        # quadros em que o fim se mistura ao comeco


def abrir(arquivo):
    return np.asarray(Image.open(arquivo).convert('RGB').resize(TAMANHO, Image.LANCZOS), dtype=np.float32)


def main():
    leitor = argparse.ArgumentParser()
    leitor.add_argument('entrada', type=Path)
    leitor.add_argument('--de', type=int, default=150)
    leitor.add_argument('--ate', type=int, default=563)
    leitor.add_argument('--capa', type=int, default=530, help='quadro da entrada em que o filme comeca; e a imagem parada da home')
    leitor.add_argument('--crf', type=int, default=29)
    leitor.add_argument('--equipe', type=Path, help='pasta com os quadros da cena dos tecnicos, que entra depois do voo')
    leitor.add_argument('--cena', type=int, default=387, help='quadros da cena dos tecnicos que entram (com --volta, entram todos)')
    leitor.add_argument('--volta', type=Path, help='pasta com os quadros da volta do drone, que fecha o filme')
    leitor.add_argument('--nome', default='voo-leve', help='nome do filme e da capa em public/home')
    leitor.add_argument('--largura', type=int, default=960)
    pedido = leitor.parse_args()
    TAMANHO[:] = [pedido.largura, pedido.largura * 9 // 16]

    arquivos = sorted(pedido.entrada.glob('*.png'))[pedido.de:pedido.ate + 1]
    if pedido.equipe:
        # A cena dos tecnicos entra depois que o drone para, ate o quadro em que a camera comeca a voltar.
        arquivos += sorted(pedido.equipe.glob('*.png'))[:None if pedido.volta else pedido.cena]
    if pedido.volta:
        arquivos += sorted(pedido.volta.glob('*.png'))
    assert len(arquivos) > EMENDA * 4, 'trecho curto demais'
    comeco = [abrir(arquivo) for arquivo in arquivos[:EMENDA]]

    destino = SAIDA / f'{pedido.nome}.mp4'
    ffmpeg = subprocess.Popen([
        'ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % tuple(TAMANHO), '-r', str(RITMO), '-i', '-',
        '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(pedido.crf), '-pix_fmt', 'yuv420p', '-profile:v', 'main',
        '-g', str(RITMO * 2), '-movflags', '+faststart', '-threads', '2', str(destino),
    ], stdin=subprocess.PIPE)
    total = len(arquivos) - EMENDA

    def quadro_da_roda(numero):
        quadro = abrir(arquivos[EMENDA + numero])
        falta = total - numero
        if falta <= EMENDA:
            peso = (EMENDA - falta + 1) / (EMENDA + 1)
            quadro = quadro * (1 - peso) + comeco[EMENDA - falta] * peso
        return quadro.round().astype(np.uint8)

    # Com a volta, o filme abre na vista larga do fim e logo se mistura ao comeco do voo: a ordem fica voo, tecnicos, volta.
    partida = total - EMENDA - 12 if pedido.volta else (pedido.capa - pedido.de - EMENDA) % total
    for passo in range(total):
        ffmpeg.stdin.write(quadro_da_roda((partida + passo) % total).tobytes())
    ffmpeg.stdin.close()
    assert ffmpeg.wait() == 0, 'o ffmpeg falhou'

    # A capa e o primeiro quadro do filme: quando ele comeca, nada pula.
    Image.fromarray(quadro_da_roda(partida)).save(SAIDA / f'{pedido.nome}.webp', quality=84, method=6)
    print(f'{total} quadros, {total / RITMO:.1f} s, {destino.stat().st_size / 1024:.0f} KB')


if __name__ == '__main__':
    main()
