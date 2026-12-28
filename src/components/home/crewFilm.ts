import equipe from './equipe.json'
import { chooseOpener, download, settings, type Format, type Piece } from './filmFile'
import { createStage } from './flightStage'

/* Quadros abertos na placa de vídeo, à espera da vez. */
const SLOTS = 16
/* Quadros por milissegundo: a cena anda sempre no tempo dela. */
const PACE = 24 / 1000
/* Dá para começar quando falta menos que isto de download, em ms. A cena dura 18 s. */
const EARLY = 8000
/* Se um quadro não vem por este tempo, em ms, a cena desiste. */
const PATIENCE = 4000
/* Quantas vezes mais rápido a cena anda, no máximo, quando a pessoa rola. */
const RUSH = 3
/* Nos últimos quadros a cena volta ao ritmo normal, para o voo assumir sem tranco. */
const CALM = 36

type Listener = { frame(frame: number): void; fail(): void }

/*
 * A cena dos técnicos: toca do começo ao fim, num canvas por cima do voo. Abre e desenha os quadros do
 * mesmo jeito que o voo, para a cor e a nitidez baterem ponto a ponto quando um passa para o outro.
 */
export function createCrew(canvas: HTMLCanvasElement, format: Format) {
  const video = equipe.video[format]
  const last = video.total - 1
  const abort = new AbortController()
  const pieces: Piece[] = []
  /** Quadros que já estão na placa de vídeo, cada um na gaveta `quadro % SLOTS`. */
  const opened = new Set<number>()
  let stage: ReturnType<typeof createStage> = null
  let decoder: VideoDecoder | null = null
  let soft = false
  let listener: Listener | null = null
  let sent = 0
  let shown = -1
  let time = 0
  let clock = 0
  let waited = 0
  let ticking = 0
  /** Pressa de quem rola, de 0 a 1. Some sozinha em meio segundo. */
  let push = 0
  let speed = 1

  const halt = () => {
    cancelAnimationFrame(ticking)
    if (decoder && decoder.state !== 'closed') decoder.close()
    decoder = null
    listener = null
    opened.clear()
  }
  const fail = () => {
    const told = listener
    halt()
    told?.fail()
  }

  const open = () => {
    const own = new VideoDecoder({
      output(image) {
        if (decoder === own) {
          const frame = Math.round(image.timestamp / 1000)
          stage?.put(frame % SLOTS, image)
          opened.add(frame)
        }
        image.close()
      },
      error() {
        if (decoder === own) fail()
      },
    })
    own.configure(settings(video, soft))
    return own
  }

  /** Mantém o decodificador adiantado, sem escrever na gaveta de um quadro que ainda vai aparecer. */
  const feed = () => {
    decoder ??= open()
    while (sent < pieces.length && pieces[sent].frame < shown + SLOTS) {
      const { frame, kind, data } = pieces[sent++]
      decoder.decode(new EncodedVideoChunk({ type: kind ? 'delta' : 'key', timestamp: frame * 1000, data }))
      if (sent === video.total) decoder.flush().catch(() => {})
    }
  }

  const tick = (now: number) => {
    const elapsed = clock ? Math.min(64, now - clock) : 0
    clock = now
    try {
      feed()
    } catch {
      return fail()
    }
    push *= Math.exp(-elapsed / 500)
    const wanted = shown > last - CALM ? 1 : 1 + (RUSH - 1) * push
    speed += (wanted - speed) * (1 - Math.exp(-elapsed / 150))
    const step = elapsed * PACE * speed
    const due = Math.min(last, Math.floor(time + step))
    let frame = due
    while (frame > shown && !opened.has(frame)) frame--
    // Quadro atrasado: a cena espera por ele em vez de pular.
    time = frame < due ? Math.max(time, frame + 0.99) : time + step
    waited = frame < due ? waited + elapsed : 0
    if (!stage || waited > PATIENCE) return fail()
    if (frame > shown) {
      stage.draw(frame % SLOTS, frame, 0)
      shown = frame
      opened.forEach((old) => { if (old < frame) opened.delete(old) })
      canvas.dataset.frame = String(frame)
      listener?.frame(frame)
    }
    if (listener && shown < last) ticking = requestAnimationFrame(tick)
  }

  const onLost = (event: Event) => {
    event.preventDefault()
    stage = null
  }
  canvas.addEventListener('webglcontextlost', onLost)

  return {
    last,
    /** Daqui em diante a volta do voo corre por baixo, no mesmo ritmo. */
    pullBack: video.recuo,
    /** Baixa a cena. Termina quando já dá para tocar sem alcançar o download. */
    async load() {
      const opener = await chooseOpener(video)
      stage = createStage(canvas, video.tamanho, [1, 1, 0])
      if (opener === undefined || !stage) throw new Error('a cena não abre aqui')
      soft = opener
      await new Promise<void>((resolve, reject) => {
        const url = `/home/equipe/${equipe.marca}-${format}.bin`
        download(url, video.peso, abort.signal, (fresh) => { pieces.push(...fresh) }, EARLY, resolve).then(resolve, reject)
      })
    },
    /** Toca do começo. `to.frame` recebe cada quadro mostrado; o último fica na tela. */
    play(to: Listener) {
      halt()
      listener = to
      sent = time = clock = waited = push = 0
      speed = 1
      shown = -1
      stage ??= createStage(canvas, video.tamanho, [1, 1, 0])
      ticking = requestAnimationFrame(tick)
    },
    /** Quem rola apressa a cena. */
    hurry(amount: number) { push = Math.min(1, push + amount) },
    stop: halt,
    resize(width: number, height: number) {
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      if (listener && shown >= 0) stage?.draw(shown % SLOTS, shown, 0)
    },
    destroy() {
      halt()
      abort.abort()
      canvas.removeEventListener('webglcontextlost', onLost)
      stage?.destroy()
    },
  }
}
