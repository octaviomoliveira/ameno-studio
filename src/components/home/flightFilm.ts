import { chooseOpener, download, settings, type Format, type Piece } from './filmFile'
import { createStage, type Drifts } from './flightStage'
import voo from './voo.json'

export const FIRST_STOP = voo.pausa
export const LAST_FRAME = voo.total - 1
/** Entre estes pontos do voo, os técnicos trabalham na Porsche. */
export const CREW = { from: voo.cena[0] / voo.passo, to: voo.cena[1] / voo.passo }
/** Trechos em que a câmera corre e a imagem é um borrão. As pontas são nítidas. */
export const BLURS = voo.borroes.map(([from, to]) => [from / voo.passo, to / voo.passo] as const)

/* Quadros abertos guardados na placa de vídeo: três grupos e uma folga para a troca. */
const SLOTS = voo.grupo * 3 + 4
/* Até quantos quadros de distância a imagem pode ser levada quando a rolagem rápida pula quadros. */
const REACH = 4
/* Guardar um quadro custa tempo da placa de vídeo: acima disto, em quadros por segundo, pula alguns. */
const BUSY = 80
/* Tempo, em ms, que a imagem leva para alcançar a posição pedida. */
const GLIDE = 90
/* Parado por este tempo, o voo pousa no quadro inteiro mais próximo. */
const REST = 140
/* Quanto tempo à frente, em ms, o voo mira na rolagem rápida: no mínimo e no máximo. */
const AIM = [50, 300]
/* Falhas seguidas, sem abrir nenhum quadro, até desistir. */
const PATIENCE = 3

const groupOf = (frame: number) => Math.floor(frame / voo.grupo)

/*
 * Toca o voo num canvas, para a frente e para trás, na posição que a rolagem pedir. O filme é um vídeo
 * em grupos curtos: para chegar a qualquer quadro basta abrir o grupo dele.
 * A posição é contínua: entre dois quadros, o mais próximo é levado até o ponto exato (flightStage.ts).
 * Aparece sempre uma imagem só, nítida, e o movimento lento não anda aos degraus.
 */
export function createFilm(canvas: HTMLCanvasElement, format: Format) {
  const { tamanho, malha } = voo.video[format]
  const abort = new AbortController()
  const groups = new Map<number, Piece[]>()
  /** Grupos que já dá para abrir, em ordem. Enquanto o filme baixa, faltam alguns no meio. */
  let usable: number[] = []
  const drifts: Drifts[] = []
  /** Quadro aberto -> gaveta dele na placa de vídeo. */
  const held = new Map<number, number>()
  let free: number[] = []
  /** Relógio de cada quadro entregue ao decodificador -> quadro do voo, ou -1 se só serve para abrir os outros. */
  const awaited = new Map<number, number>()
  /** Os mesmos relógios -> hora do pedido. */
  const askedAt = new Map<number, number>()
  /** Quanto um quadro demora para abrir, em ms. Num computador ocupado ou modesto, demora mais. */
  let delay = AIM[0]
  let stage: ReturnType<typeof createStage> = null
  let decoder: VideoDecoder | null = null
  let soft = false
  let stamp = 0
  let unflushed = false
  let failures = 0
  /** Quanto a máquina está sofrendo: 1 é nada. Cada tela atrasada faz o voo pular mais quadros. */
  let strain = 1
  let wanted: number[] = []

  let target = 0
  let position = 0
  /** Velocidade do voo, em quadros por segundo. */
  let speed = 0
  let asked = 0
  let painted = ''
  let clock = 0
  let ticking = 0
  let alive = true

  const setStage = () => {
    held.clear()
    free = Array.from({ length: SLOTS }, (_, slot) => slot)
    painted = ''
    stage = createStage(canvas, tamanho, malha)
    drifts.forEach((part) => stage?.follow(part))
  }

  const paint = () => {
    if (!stage || !held.size) return
    const at = position * voo.passo
    let best = -1
    for (const frame of held.keys()) if (best < 0 || Math.abs(frame - at) < Math.abs(best - at)) best = frame
    const away = Math.min(REACH, Math.max(-REACH, at - best))
    const key = `${best}:${away.toFixed(3)}`
    if (key === painted) return
    stage.draw(held.get(best)!, best, away)
    if (!painted) canvas.style.visibility = 'visible'
    painted = key
    const shown = String(Math.round(position))
    if (canvas.dataset.frame !== shown) canvas.dataset.frame = shown
  }

  const keep = (frame: number, image: VideoFrame) => {
    const at = position * voo.passo
    // Quem chegou tarde ainda serve se for o mais perto da posição: melhor um pouco atrás do que congelado.
    const late = !wanted.includes(groupOf(frame))
    if (late && [...held.keys()].some((other) => Math.abs(other - at) <= Math.abs(frame - at))) return
    let slot = held.get(frame) ?? free.pop()
    if (slot === undefined) {
      // Sem gaveta livre, sai o quadro mais longe entre os que não fazem falta agora.
      let far = -1
      for (const other of held.keys()) {
        if (!wanted.includes(groupOf(other)) && (far < 0 || Math.abs(other - at) > Math.abs(far - at))) far = other
      }
      if (far < 0) return
      slot = held.get(far)!
      held.delete(far)
    }
    stage?.put(slot, image)
    held.set(frame, slot)
  }

  const fail = () => {
    decoder = null
    awaited.clear()
    askedAt.clear()
    // Falhou duas vezes seguidas: troca quem abre os quadros.
    if (++failures === 2) soft = !soft
  }

  const open = () => {
    const own = new VideoDecoder({
      output(image) {
        const frame = awaited.get(image.timestamp)
        const since = askedAt.get(image.timestamp)
        awaited.delete(image.timestamp)
        askedAt.delete(image.timestamp)
        if (alive && decoder === own && frame !== undefined) {
          failures = 0
          // A placa de vídeo segura os últimos quadros de cada grupo: só no processador a espera diz algo.
          if (soft && since) delay += (performance.now() - since - delay) * 0.15
          if (frame >= 0) keep(frame, image)
          wake()
        }
        image.close()
      },
      error() {
        // O sistema também toma o decodificador de uma aba esquecida: o próximo pedido abre outro.
        if (decoder !== own) return
        fail()
        if (alive) wake()
      },
    })
    own.configure(settings(voo.video[format], soft))
    return own
  }

  /** Entrega um grupo ao decodificador, sem o que já está aberto. Guarda só um quadro a cada `stride`. */
  const feed = (group: number, stride: number) => {
    const pieces = groups.get(group)
    if (!pieces) return
    const coming = new Set(awaited.values())
    const missing = pieces.filter(({ frame }) => frame % stride === 0 && !held.has(frame) && !coming.has(frame))
    if (!missing.length) return
    const last = pieces.indexOf(missing[missing.length - 1])
    decoder ??= open()
    pieces.slice(0, last + 1).forEach((piece) => {
      const needed = missing.includes(piece)
      if (piece.kind === 2 && !needed) return
      // Relógio sempre para a frente, mesmo voando para trás.
      const timestamp = (stamp + piece.frame - group * voo.grupo) * 1000
      awaited.set(timestamp, needed ? piece.frame : -1)
      askedAt.set(timestamp, performance.now())
      decoder!.decode(new EncodedVideoChunk({ type: piece.kind ? 'delta' : 'key', timestamp, data: piece.data }))
    })
    stamp += voo.grupo
    unflushed = true
  }

  /** Pede tudo o que já foi entregue. O que não vier até aqui não vem mais: fica livre para ser pedido de novo. */
  const flush = () => {
    unflushed = false
    const sent = stamp * 1000
    decoder?.flush().then(() => {
      for (const timestamp of awaited.keys()) if (timestamp < sent) awaited.delete(timestamp)
      for (const timestamp of askedAt.keys()) if (timestamp < sent) askedAt.delete(timestamp)
    }, () => {})
  }

  /** Mantém abertos os quadros em volta da posição, com vantagem para o lado do movimento. */
  const plan = (resting = false) => {
    if (!alive || !stage || failures >= PATIENCE) return
    const rush = Math.abs(speed) * strain
    const stride = rush < BUSY ? 1 : rush < BUSY * 2 ? 2 : rush < BUSY * 4 ? 4 : voo.grupo
    const ahead = { 1: 2, 2: 3, 4: 5 }[stride] ?? 8
    // Correndo, mira à frente: quando o grupo abrir, a câmera já andou.
    const aim = Math.min(AIM[1], Math.max(AIM[0], delay)) / 1000
    const at = Math.min(LAST_FRAME * voo.passo, Math.max(0, position * voo.passo + (stride > 1 ? speed * aim : 0)))
    const way = speed < 0 ? -1 : 1
    const steps = rush < BUSY / 2 ? [0, 1, -1] : Array.from({ length: ahead + 1 }, (_, step) => step)
    const here = groupOf(at)
    let nearest = 0
    usable.forEach((group, i) => {
      if (Math.abs(group - here) < Math.abs(usable[nearest] - here)) nearest = i
    })
    wanted = steps.map((step) => usable[nearest + step * way]).filter((group) => group !== undefined)
    try {
      for (const group of wanted) {
        if (awaited.size > voo.grupo) return
        feed(group, stride)
        // Os últimos quadros de cada grupo só saem quando alguém pede. O processador entrega na hora.
        if (soft && unflushed) flush()
      }
      // Já a placa de vídeo prende a tela por um instante: só com o voo parado.
      if (resting && unflushed && awaited.size) flush()
    } catch {
      fail()
    }
  }

  const tick = (now: number) => {
    ticking = 0
    if (!alive) return
    const elapsed = Math.min(64, clock ? now - clock : 16)
    if (clock) strain = elapsed > 25 ? Math.min(3, strain * 1.15) : Math.max(1, strain * 0.995)
    clock = now
    // Parado, o voo pousa no quadro mais próximo, que é a imagem original do render.
    const goal = now - asked > REST ? Math.round(target * voo.passo) / voo.passo : target
    const before = position
    position += (goal - position) * (1 - Math.exp(-elapsed / GLIDE))
    const settled = Math.abs(goal - position) < 0.005
    if (settled) position = goal
    if (elapsed) speed += (((position - before) * voo.passo * 1000) / elapsed - speed) * (1 - Math.exp(-elapsed / 80))
    plan()
    paint()
    if (!settled || now - asked <= REST) ticking = requestAnimationFrame(tick)
    else {
      clock = 0
      speed = 0
      plan(true)
    }
  }
  function wake() {
    if (alive && !ticking) ticking = requestAnimationFrame(tick)
  }

  // Celular que ficou muito tempo em outra tela perde a memória de vídeo: monta tudo de novo na volta.
  const onLost = (event: Event) => {
    event.preventDefault()
    canvas.style.visibility = ''
    stage = null
  }
  const onRestored = () => {
    setStage()
    wake()
  }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  setStage()

  return {
    /**
     * Diz se o voo roda aqui e escolhe quem abre os quadros. Sem placa de vídeo para desenhar, ou em
     * navegador antigo, que não abre vídeo quadro a quadro, a cabine fica parada.
     */
    async canFly() {
      if (!stage || !('DecompressionStream' in window)) return false
      const opener = await chooseOpener(voo.video[format])
      soft = opener === true
      return opener !== undefined
    },
    /** Baixa como as regiões andam no trecho `part` (0: a chegada; 1: o resto). Sem isso, os quadros aparecem como são. */
    async loadDrifts(part: number) {
      const response = await fetch(`/home/voo/${voo.marca}-${format}-malha${part}.bin`, { signal: abort.signal })
      if (!response.ok || !response.body) return
      const data = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      if (!alive) return
      const [from, to] = voo.trechos[part]
      drifts.push({ from, count: to - from, data })
      stage?.follow(drifts[drifts.length - 1])
      painted = ''
      wake()
    },
    /** Baixa um pacote. Os quadros entram conforme chegam; `soon` avisa quando já dá para tocar sem alcançar o download. */
    async load(pack: number, soon?: () => void) {
      await download(`/home/voo/${voo.marca}-${format}${pack}.bin`, voo.video[format].pesos[pack], abort.signal, (fresh) => {
        for (const piece of fresh) {
          const at = groupOf(piece.frame)
          const group = groups.get(at) ?? []
          group.push(piece)
          groups.set(at, group)
          if (piece.kind === 0) usable = [...usable, at].sort((a, b) => a - b)
        }
        wake()
      }, 2000, soon)
    },
    /** Espera os primeiros quadros abrirem, para a chegada não começar aos trancos. */
    async warm() {
      const start = performance.now()
      while (alive && held.size < voo.grupo) {
        if (!stage || failures >= PATIENCE || performance.now() - start > 6000) throw new Error('o voo não abriu')
        plan()
        await new Promise(requestAnimationFrame)
      }
    },
    show(frame: number) {
      const next = Math.min(LAST_FRAME, Math.max(0, frame))
      if (next === target) return
      target = next
      asked = performance.now()
      wake()
    },
    resize(width: number, height: number) {
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      painted = ''
      paint()
    },
    destroy() {
      alive = false
      cancelAnimationFrame(ticking)
      abort.abort()
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      canvas.style.visibility = ''
      if (decoder && decoder.state !== 'closed') decoder.close()
      stage?.destroy()
    },
  }
}
