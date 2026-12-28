"""Prepara o voo da cabine para a abertura do site.

Uso:  python scripts/empacotar-voo.py PASTA_DA_ENTRADA PASTA_DA_VOLTA [--crf 22] [--malhas ARQUIVO.npy]

Cada pasta tem os quadros em ordem (png, jpg ou webp). Entre a entrada e a volta o drone fica
parado por um instante, e o ultimo quadro de uma se dissolve no primeiro da outra.
Gera em public/home/voo o filme do computador (d) e o do celular (m, recortado em pe seguindo o
assunto da cena) e atualiza src/components/home/voo.json.

O filme e H.264 em grupos curtos que abrem sozinhos, para a rolagem chegar rapido a qualquer quadro
nos dois sentidos. Dentro do grupo, um quadro sim, um nao pode ser pulado na rolagem muito rapida.
Pacotes: 0, a chegada; 1, um quadro a cada 16 do resto, para quem rola rapido antes de tudo baixar;
2, o comeco da rolagem; 3, o que falta.
Cada um tem 4 bytes com o tamanho do indice, o indice em JSON ([quadro, tipo, bytes]) e os quadros.
Os -malha0.bin (chegada) e -malha1.bin (resto) dizem como cada regiao da imagem anda de um quadro para
o outro. Calcular isso e o que mais demora: com --malhas, o resultado fica guardado para a proxima vez.
Precisa do ffmpeg.
"""
import argparse, base64, hashlib, json, struct, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

from malha_do_voo import gravar, malhas

RAIZ = Path(__file__).resolve().parents[1]
SAIDA = RAIZ / 'public/home/voo'
VOO = RAIZ / 'src/components/home/voo.json'
PASSO = 2          # quadros do render por posicao do voo, que e a medida usada na pagina
PARADO = 30        # quadros parados entre a entrada e a volta
PAUSA = 48         # posicao onde a chegada automatica para e a rolagem assume
GRUPO = 8          # quadros por grupo do filme
CHEGADA = 104      # quadros do pacote da chegada: ate a pausa, com folga
COMECO = 264       # ate aqui, a rolagem ja encontra tudo baixado
PROPORCAO = 0.6    # largura / altura do recorte do celular

# Onde esta o assunto da cena: quadro do render -> posicao horizontal (0 a 1).
FOCO = {0: .66, 60: .70, 96: .76, 130: .80, 150: .80, 180: .78, 224: .50, 280: .48, 336: .48,
        392: .46, 448: .70, 504: .58, 560: .57, 600: .58, 700: .71, 835: .69}


def abrir(arquivo):
    imagem = Image.open(arquivo).convert('RGB')
    return imagem if imagem.size == (1920, 1080) else imagem.resize((1920, 1080), Image.LANCZOS)


def codificador(largura, crf, destino):
    """Recebe os quadros crus e grava um mp4 que serve so de passagem."""
    ajustes = ('open-gop=0:scenecut=0:b-adapt=0:b-pyramid=none:aq-mode=3:ipratio=1.1:pbratio=1.1')
    return subprocess.Popen([
        'ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{largura}x1080', '-r', '24', '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slower', '-profile:v', 'high', '-crf', str(crf), '-bf', '1', '-refs', '3',
        '-g', str(GRUPO), '-keyint_min', str(GRUPO), '-x264-params', ajustes, '-bsf:v', 'filter_units=remove_types=6',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', str(destino)],
        stdin=subprocess.PIPE)


def desmontar(mp4):
    """Do mp4: o ajuste do decodificador e os quadros na ordem de abrir, como (quadro, tipo, dados)."""
    dados = mp4.read_bytes()
    lugar = dados.index(b'avcC')
    config = dados[lugar + 4:lugar - 4 + struct.unpack('>I', dados[lugar - 4:lugar])[0]]
    saida = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'packet=pts,pos,size,flags', '-of', 'json', str(mp4)],
                           capture_output=True, text=True, check=True).stdout
    pacotes = json.loads(saida)['packets']
    ordem = {pts: n for n, pts in enumerate(sorted(int(p['pts']) for p in pacotes))}
    quadros = []
    for p in pacotes:
        inicio, tamanho = int(p['pos']), int(p['size'])
        dado = dados[inicio:inicio + tamanho]
        # O primeiro byte depois do tamanho diz se outro quadro depende deste.
        tipo = 0 if 'K' in p['flags'] else 1 if dado[4] >> 5 & 3 else 2
        quadros.append((ordem[int(p['pts'])], tipo, dado))
    assert all((quadro % GRUPO == 0) == (tipo == 0) for quadro, tipo, _ in quadros), 'grupos fora do lugar'
    return config, quadros


def empacotar(quadros):
    """Um pacote: 4 bytes com o tamanho do indice, o indice em JSON e os quadros."""
    cabeca = json.dumps([[q, tipo, len(dado)] for q, tipo, dado in quadros], separators=(',', ':')).encode()
    return struct.pack('<I', len(cabeca)) + cabeca + b''.join(dado for _, _, dado in quadros)


def seguir_assunto(total):
    """Centro do recorte do celular em cada quadro do voo: segue o assunto da cena, sem trancos."""
    eixo = np.interp(np.arange(total) * PASSO, list(FOCO), list(FOCO.values()))
    janela = np.hanning(25)
    eixo = np.convolve(np.pad(eixo, 12, 'edge'), janela / janela.sum(), 'valid')
    return np.interp(np.arange((total - 1) * PASSO + 1) / PASSO, np.arange(total), eixo)


def recorte(eixo, corte):
    """Onde o recorte comeca em cada quadro, sem sair da imagem."""
    return [round(min(max(x * 1920 - corte / 2, 0), 1920 - corte)) for x in eixo]


def main():
    p = argparse.ArgumentParser()
    p.add_argument('pastas', type=Path, nargs='+')
    p.add_argument('--crf', type=float, default=22)
    p.add_argument('--malhas', type=Path)
    a = p.parse_args()

    # Cada quadro e (arquivo, arquivo seguinte, quanto do seguinte aparece).
    filme, tomadas = [], []
    for pasta in a.pastas:
        nomes = sorted(f for f in pasta.iterdir() if f.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'))
        assert len(nomes) > 100, f'poucos quadros em {pasta}'
        if filme:
            filme += [(filme[-1][0], nomes[0], (n + 1) / (PARADO + 1)) for n in range(PARADO)]
        filme += [(nome, None, 0) for nome in nomes]
        tomadas.append(nomes)
    total = (len(filme) + 1) // PASSO
    filme = filme[:(total - 1) * PASSO + 1]

    if a.malhas and a.malhas.exists():
        andar = np.load(a.malhas)
    else:
        andar = []
        with ProcessPoolExecutor(12) as fila:
            for nomes in tomadas:
                parte = malhas(nomes, fila)
                andar += [np.zeros_like(parte[0])] * (PARADO + 1 if andar else 0) + list(parte)
        andar = np.array(andar, np.float32)
        if a.malhas:
            np.save(a.malhas, andar)
    andar = andar[:len(filme) - 1]
    assert len(andar) == len(filme) - 1, 'as malhas nao sao deste filme'

    corte = round(1080 * PROPORCAO)
    esquerda = recorte(seguir_assunto(total), corte)

    def preparar(i):
        arquivo, seguinte, quanto = filme[i]
        imagem = abrir(arquivo)
        if seguinte:
            imagem = Image.blend(imagem, abrir(seguinte), quanto)
        return imagem.tobytes(), imagem.crop((esquerda[i], 0, esquerda[i] + corte, 1080)).tobytes()

    SAIDA.mkdir(parents=True, exist_ok=True)
    larguras = {'d': 1920, 'm': corte}
    with tempfile.TemporaryDirectory() as pasta:
        filmes = {f: Path(pasta) / f'{f}.mp4' for f in larguras}
        filas = [codificador(larguras[f], a.crf, filmes[f]) for f in larguras]
        with ThreadPoolExecutor(8) as leitura:
            for k in range(0, len(filme), 32):
                for par in leitura.map(preparar, range(k, min(len(filme), k + 32))):
                    for fila, quadro in zip(filas, par):
                        fila.stdin.write(quadro)
        for fila in filas:
            fila.stdin.close()
            assert fila.wait() == 0, 'o ffmpeg falhou'
        partes = {f: desmontar(filmes[f]) for f in larguras}

    pacotes = {}
    for f, (_, quadros) in partes.items():
        assert len(quadros) == len(filme)
        for n, regra in enumerate((
            lambda q, tipo: q < CHEGADA,
            lambda q, tipo: q >= CHEGADA and q % (GRUPO * 2) == 0,
            lambda q, tipo: CHEGADA <= q < COMECO and q % (GRUPO * 2),
            lambda q, tipo: q >= COMECO and q % (GRUPO * 2),
        )):
            grupo = [x for x in quadros if regra(x[0], x[1])]
            pacotes[f, n] = empacotar(grupo)

    # O nome muda junto com o conteudo: ninguem recebe metade do voo antigo guardado no navegador.
    marca = hashlib.sha1(andar.tobytes() + b''.join(pacotes.values())).hexdigest()[:8]
    for (f, n), pacote in pacotes.items():
        (SAIDA / f'{marca}-{f}{n}.bin').write_bytes(pacote)
    video = {}
    for f, (config, _) in partes.items():
        pesos = [len(pacote) for (outro, _), pacote in pacotes.items() if outro == f]
        trechos = {SAIDA / f'{marca}-{f}-malha0.bin': (0, CHEGADA), SAIDA / f'{marca}-{f}-malha1.bin': (CHEGADA, len(andar))}
        malha = gravar(trechos, andar, larguras[f], esquerda if f == 'm' else None)
        video[f] = {'codec': f'avc1.{config[1:4].hex()}', 'config': base64.b64encode(config).decode(),
                    'tamanho': [larguras[f], 1080], 'pesos': pesos, 'malha': malha}
        print(f, f'{sum(pesos) / 1e6:.1f} MB', [round(x / 1e6, 1) for x in pesos], 'malhas', [t.stat().st_size // 1000 for t in trechos], 'KB')

    inicio = abrir(filme[0][0])
    inicio.save(SAIDA / 'inicio-d.webp', quality=80, method=6)
    inicio.crop((esquerda[0], 0, esquerda[0] + corte, 1080)).save(SAIDA / 'inicio-m.webp', quality=80, method=6)
    VOO.write_text(json.dumps({'marca': marca, 'total': total, 'pausa': PAUSA, 'passo': PASSO, 'grupo': GRUPO,
                               'trechos': [[0, CHEGADA], [CHEGADA, len(andar)]], 'video': video}) + '\n', encoding='utf8')
    for velho in [*SAIDA.glob('*.bin'), *SAIDA.glob('*.json')]:
        if not velho.name.startswith(marca):
            velho.unlink()
    print('ok', marca, total)


if __name__ == '__main__':
    main()
