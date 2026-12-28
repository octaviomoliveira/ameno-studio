"""Prepara a cena dos tecnicos, que toca sozinha quando o drone para em cima da vaga.

Uso:  python scripts/empacotar-equipe.py PASTA [--crf 22]

A pasta tem os quadros em ordem (png, jpg ou webp), do primeiro passo dos tecnicos ate o drone ja
voltando. O primeiro quadro e o do voo parado; de RECUO em diante a volta do voo corre por baixo, no
mesmo ritmo, e os ultimos quadros sao iguais aos dela: e assim que a cena devolve a tela ao voo.
Gera em public/home/equipe o filme do computador (d) e o do celular (m, recortado em pe seguindo as
maos) e atualiza src/components/home/equipe.json.

A cena toca sempre do comeco ao fim, entao os grupos sao longos. O pacote e igual aos do voo.
Precisa do ffmpeg.
"""
import argparse, base64, hashlib, importlib.util, json, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

molde = importlib.util.spec_from_file_location('voo', Path(__file__).with_name('empacotar-voo.py'))
voo = importlib.util.module_from_spec(molde)
molde.loader.exec_module(voo)
voo.GRUPO = 96     # a cena nao anda para tras: um quadro que abre sozinho a cada 4 s basta

SAIDA = voo.RAIZ / 'public/home/equipe'
CENA = voo.RAIZ / 'src/components/home/equipe.json'
PARADO = 563       # quadro do voo em que o drone esta parado
VOLTA = 594        # quadro do voo em que ele comeca a voltar
RECUO = 387        # quadro da cena que corre junto com o VOLTA
ENTRADA = 22       # no celular os tecnicos entram pelas bordas, fora do recorte: a cena comeca aqui

# Centro do recorte do celular na cena: os dois tecnicos, a mao com a espatula, a mao com a lamina.
MAOS = {62: .50, 150: .50, 192: .42, 230: .42, 311: .50, 342: .42, RECUO: .41}
JUNTO = 48         # quadros depois do RECUO em que a imagem ja e so a do voo


def seguir_maos(quadros):
    """Centro do recorte em cada quadro da cena. Comeca e termina no mesmo lugar do recorte do voo."""
    do_voo = voo.seguir_assunto(json.loads(voo.VOO.read_text(encoding='utf8'))['total'])
    pontos = {0: do_voo[PARADO], ENTRADA: do_voo[PARADO], **MAOS, RECUO + JUNTO: do_voo[VOLTA + JUNTO]}
    marcas = np.array(list(pontos))
    eixo = []
    for quadro in range(RECUO + JUNTO):
        i = np.searchsorted(marcas, quadro, 'right') - 1
        caminho = (quadro - marcas[i]) / (marcas[i + 1] - marcas[i])
        antes, depois = pontos[marcas[i]], pontos[marcas[i + 1]]
        eixo.append(antes + (depois - antes) * (1 - np.cos(np.pi * caminho)) / 2)
    return [*eixo, *do_voo[VOLTA + JUNTO:VOLTA + quadros - RECUO]]


def main():
    p = argparse.ArgumentParser()
    p.add_argument('pasta', type=Path)
    p.add_argument('--crf', type=float, default=22)
    a = p.parse_args()
    nomes = sorted(f for f in a.pasta.iterdir() if f.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'))
    assert len(nomes) > RECUO + JUNTO, f'poucos quadros em {a.pasta}'

    corte = round(1080 * voo.PROPORCAO)
    esquerda = voo.recorte(seguir_maos(len(nomes)), corte)
    larguras = {'d': 1920, 'm': corte}
    comeco = {'d': 0, 'm': ENTRADA}

    def preparar(i):
        imagem = voo.abrir(nomes[i])
        return imagem.tobytes(), imagem.crop((esquerda[i], 0, esquerda[i] + corte, 1080)).tobytes()

    with tempfile.TemporaryDirectory() as pasta:
        filmes = {f: Path(pasta) / f'{f}.mp4' for f in larguras}
        filas = {f: voo.codificador(larguras[f], a.crf, filmes[f]) for f in larguras}
        with ThreadPoolExecutor(8) as leitura:
            for k in range(0, len(nomes), 32):
                numeros = range(k, min(len(nomes), k + 32))
                for i, par in zip(numeros, leitura.map(preparar, numeros)):
                    for f, quadro in zip(larguras, par):
                        if i >= comeco[f]:
                            filas[f].stdin.write(quadro)
        for fila in filas.values():
            fila.stdin.close()
            assert fila.wait() == 0, 'o ffmpeg falhou'
        partes = {f: voo.desmontar(filmes[f]) for f in larguras}

    pacotes = {f: voo.empacotar(quadros) for f, (_, quadros) in partes.items()}
    # O nome muda junto com o conteudo: ninguem recebe a cena antiga guardada no navegador.
    marca = hashlib.sha1(b''.join(pacotes.values())).hexdigest()[:8]
    SAIDA.mkdir(parents=True, exist_ok=True)
    video = {}
    for f, (config, quadros) in partes.items():
        (SAIDA / f'{marca}-{f}.bin').write_bytes(pacotes[f])
        video[f] = {'codec': f'avc1.{config[1:4].hex()}', 'config': base64.b64encode(config).decode(),
                    'tamanho': [larguras[f], 1080], 'peso': len(pacotes[f]),
                    'total': len(quadros), 'recuo': RECUO - comeco[f]}
        print(f, len(quadros), 'quadros,', f'{len(pacotes[f]) / 1e6:.1f} MB')
    CENA.write_text(json.dumps({'marca': marca, 'video': video}) + '\n', encoding='utf8')
    for velho in SAIDA.glob('*.bin'):
        if not velho.name.startswith(marca):
            velho.unlink()
    print('ok', marca)


if __name__ == '__main__':
    main()
