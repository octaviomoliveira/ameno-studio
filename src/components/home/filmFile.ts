/* O que o voo e a cena dos técnicos têm em comum: como o filme vem guardado e quem abre os quadros. */

export type Format = 'd' | 'm'
type Video = { codec: string; config: string; tamanho: number[] }
/** Um quadro ainda fechado. Tipo 0 abre sozinho; 1 depende dos anteriores do grupo; 2 pode ser pulado. */
export type Piece = { frame: number; kind: number; data: Uint8Array }

/** `soft`: quem abre os quadros é o processador, e não a placa de vídeo. */
export function settings({ codec, config, tamanho: [codedWidth, codedHeight] }: Video, soft: boolean): VideoDecoderConfig {
  const description = Uint8Array.from(atob(config), (letter) => letter.charCodeAt(0))
  return { codec, codedWidth, codedHeight, description, optimizeForLatency: !soft, hardwareAcceleration: soft ? 'prefer-software' : 'no-preference' }
}

/**
 * Escolhe quem abre os quadros e devolve o `soft` de `settings`, ou nada se este navegador não abre. No
 * Windows, abrir pela placa de vídeo prende a tela a cada vez que a rolagem começa; pelo processador, não.
 */
export async function chooseOpener(video: Video) {
  if (!('VideoDecoder' in window)) return undefined
  const opens = (soft: boolean) =>
    VideoDecoder.isConfigSupported(settings(video, soft)).then(({ supported }) => supported === true, () => false)
  if (navigator.userAgent.includes('Windows') && (await opens(true))) return true
  return (await opens(false)) ? false : undefined
}

/**
 * Baixa um pacote e entrega os quadros conforme chegam. `soon` é chamado uma vez, quando falta menos de
 * `within` milissegundos de download.
 */
export async function download(url: string, size: number, signal: AbortSignal, receive: (fresh: Piece[]) => void, within = 0, soon?: () => void) {
  const response = await fetch(url, { signal })
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`)
  const bytes = new Uint8Array(size)
  const reader = response.body.getReader()
  const start = performance.now()
  let index: [number, number, number][] | null = null
  let got = 0
  let next = 0
  let offset = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (signal.aborted || done) break
    bytes.set(value, got)
    got += value.length
    if (!index && got >= 4) {
      offset = 4 + new DataView(bytes.buffer).getUint32(0, true)
      if (got >= offset) index = JSON.parse(new TextDecoder().decode(bytes.subarray(4, offset)))
    }
    const fresh: Piece[] = []
    while (index && next < index.length && offset + index[next][2] <= got) {
      const [frame, kind, length] = index[next++]
      fresh.push({ frame, kind, data: bytes.subarray(offset, offset + length) })
      offset += length
    }
    receive(fresh)
    if (soon && ((performance.now() - start) / got) * (size - got) < within) {
      soon()
      soon = undefined
    }
  }
}
