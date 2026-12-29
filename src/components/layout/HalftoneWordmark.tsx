'use client'

import { useEffect, useRef } from 'react'

/*
 * Nome em pontos de retícula, adaptado do Halftone Wordmark Footer (ProfitizeBuild).
 * No rodapé o canvas ocupa só a faixa do nome. Na abertura (`opening`) ele cobre a seção
 * inteira, para os pontos chegarem de toda a tela e montarem o nome dentro da faixa.
 */
const WARM = [230, 59, 46]
const FIELDS = 8
const AWAY = -1e5
const STEP = 1000 / 60
/* O que a placa de vídeo recebe de cada ponto: x, y, raio e o quanto ele está quente. */
const INKED = 4

const VERTEX = `
attribute vec4 dot;
uniform vec3 stage;
varying float heat, radius;
void main() {
  heat = dot.w;
  radius = dot.z * stage.z;
  gl_PointSize = ceil(radius * 2.0) + 2.0;
  gl_Position = vec4(dot.x / stage.x * 2.0 - 1.0, 1.0 - dot.y / stage.y * 2.0, 0.0, 1.0);
}`
const FRAGMENT = `
precision mediump float;
varying float heat, radius;
uniform vec3 ink, warm;
void main() {
  float away = length(gl_PointCoord - 0.5) * (ceil(radius * 2.0) + 2.0);
  float cover = clamp(radius - away + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(mix(ink, warm, heat), 1.0) * cover;
}`

/** `ink` é a cor dos pontos parados: a cor do texto do lugar onde o nome está. */
type Brush = (dots: Float32Array<ArrayBuffer>, width: number, height: number, dpr: number, ink: number[]) => void

/* Preto no papel, claro na página escura: a cor vem do CSS e muda com a página. */
const readInk = (element: Element) => (getComputedStyle(element).color.match(/[\d.]+/g) ?? [10, 10, 10]).slice(0, 3).map(Number)

/** Navegador sem WebGL: o nome aparece do mesmo jeito, desenhado pelo processador. */
function createPen(canvas: HTMLCanvasElement): Brush | null {
  const pen = canvas.getContext('2d')
  if (!pen) return null
  return (dots, width, height, dpr, tone) => {
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    pen.clearRect(0, 0, width, height)
    for (let i = 0; i < dots.length; i += INKED) {
      const heat = dots[i + 3]
      pen.fillStyle = `rgb(${tone.map((ink, c) => Math.round(ink + (WARM[c] - ink) * heat)).join()})`
      pen.beginPath()
      pen.arc(dots[i], dots[i + 1], dots[i + 2], 0, Math.PI * 2)
      pen.fill()
    }
  }
}

/** São milhares de pontos por quadro: desenhar um a um no processador travava a chegada do drone. */
function createBrush(canvas: HTMLCanvasElement): Brush | null {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false })
  if (!gl) return createPen(canvas)
  const program = gl.createProgram()
  if (!program || gl.isContextLost()) return null
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  const dot = gl.getAttribLocation(program, 'dot')
  gl.enableVertexAttribArray(dot)
  gl.vertexAttribPointer(dot, INKED, gl.FLOAT, false, 0, 0)
  const stage = gl.getUniformLocation(program, 'stage')
  const ink = gl.getUniformLocation(program, 'ink')
  gl.uniform3f(gl.getUniformLocation(program, 'warm'), WARM[0] / 255, WARM[1] / 255, WARM[2] / 255)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return (dots, width, height, dpr, tone) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform3f(stage, width, height, dpr)
    gl.uniform3f(ink, tone[0] / 255, tone[1] / 255, tone[2] / 255)
    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.POINTS, 0, dots.length / INKED)
  }
}

type Props = { word?: string; className?: string; opening?: boolean }

export default function HalftoneWordmark({ word = 'ameno', className = 'site-footer-wordmark', opening = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    let brush = createBrush(canvas)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Área do canvas: a faixa do nome no rodapé, a seção inteira na abertura.
    const stage = canvas.offsetParent instanceof HTMLElement ? canvas.offsetParent : root
    let stageWidth = 0
    let stageHeight = 0
    let left = 0
    let top = 0
    let width = 0
    let height = 0
    let dpr = 1
    let px = AWAY
    let py = AWAY
    let frame = 0
    let visible = false
    let alive = true
    let ready = false
    let last = 0
    let arriving = opening && !reduced
    let startedAt = 0
    let ring = { x: 0, y: 0, t: -1 }
    let tone = readInk(root)
    let dots = new Float32Array(0) // x, y, vx, vy, casa x, casa y, raio, espera
    let inked = new Float32Array(0)

    const layout = () => {
      const stageRect = stage.getBoundingClientRect()
      const rect = root.getBoundingClientRect()
      const settled = dots.length > 0
      stageWidth = Math.max(1, stage.clientWidth)
      stageHeight = Math.max(1, stage.clientHeight)
      left = rect.left - stageRect.left
      top = rect.top - stageRect.top
      width = root.clientWidth
      height = root.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(stageWidth * dpr)
      canvas.height = Math.round(stageHeight * dpr)
      dots = new Float32Array(0)
      if (!width || !height) return

      const mask = document.createElement('canvas')
      mask.width = width
      mask.height = height
      const m = mask.getContext('2d', { willReadFrequently: true })
      if (!m) return
      const family = getComputedStyle(root).fontFamily
      m.font = `700 100px ${family}`
      const probe = m.measureText(word)
      if (opening) {
        // Letras encostadas nas bordas da faixa, alinhadas com o título.
        const size = (width / (probe.actualBoundingBoxLeft + probe.actualBoundingBoxRight)) * 100
        m.font = `700 ${size}px ${family}`
        const box = m.measureText(word)
        m.fillText(word, box.actualBoundingBoxLeft, height - box.actualBoundingBoxDescent)
      } else {
        const size = ((width * 1.01) / probe.width) * 100
        m.font = `700 ${size}px ${family}`
        const box = m.measureText(word)
        m.fillText(word, (width - box.width) / 2, height + box.actualBoundingBoxAscent * 0.16)
      }
      const pixels = m.getImageData(0, 0, width, height).data

      const gap = width < 720 ? (opening ? 3 : 4) : opening ? 6 : 7
      const next: number[] = []
      for (let gy = 0; gy < Math.ceil(height / gap); gy++) {
        for (let gx = 0; gx < Math.ceil(width / gap); gx++) {
          let sum = 0
          for (let s = 0; s < 9; s++) {
            const x = Math.min(width - 1, Math.floor((gx + ((s % 3) + 0.5) / 3) * gap))
            const y = Math.min(height - 1, Math.floor((gy + (Math.floor(s / 3) + 0.5) / 3) * gap))
            sum += pixels[(y * width + x) * 4 + 3]
          }
          const coverage = sum / (9 * 255)
          if (coverage < 0.06) continue
          const hx = left + (gx + 0.5) * gap
          const hy = top + (gy + 0.5) * gap
          const radius = Math.sqrt(coverage) * gap * 0.46
          if (arriving && !settled) {
            const x = Math.random() * stageWidth
            const y = Math.random() * stageHeight
            const wait = 150 + ((gx * gap) / width) * 650 + Math.random() * 350
            next.push(x, y, (hy - y) * 0.03, (x - hx) * 0.03, hx, hy, radius, wait)
          } else {
            next.push(hx, hy, 0, 0, hx, hy, radius, 0)
          }
        }
      }
      if (settled) arriving = false
      dots = new Float32Array(next)
      inked = new Float32Array((next.length / FIELDS) * INKED)
    }

    const draw = (now: number) => {
      // Passo fixo: a mesma velocidade em telas de 60 e de 120 Hz.
      const steps = last ? Math.min(4, Math.round((now - last) / STEP)) : 1
      if (steps || !last) last = now
      if (arriving && !startedAt) startedAt = now
      const elapsed = now - startedAt
      const radius = Math.min(90, width * 0.16)
      const age = ring.t < 0 ? 1e9 : now - ring.t
      // Na chegada a mola é mais lenta e sem balanço; depois volta ao normal.
      const pull = arriving ? 0.012 : 0.05
      let moving = steps === 0

      for (let j = 0; j < dots.length; j += FIELDS) {
        const hx = dots[j + 4]
        const hy = dots[j + 5]
        const waiting = arriving && elapsed < dots[j + 7]
        if (waiting) moving = true
        if (!reduced && !waiting && steps) {
          let x = dots[j]
          let y = dots[j + 1]
          let vx = dots[j + 2]
          let vy = dots[j + 3]
          for (let s = 0; s < steps; s++) {
            if (age < 900) {
              const dx = hx - ring.x
              const dy = hy - ring.y
              const d = Math.hypot(dx, dy) + 0.001
              const force = Math.max(0, 1 - Math.abs(d - age * 0.9) / 26) * 3.2 * (1 - age / 900)
              vx += (dx / d) * force
              vy += (dy / d) * force
            }
            const dx = x - px
            const dy = y - py
            const d = Math.hypot(dx, dy) + 0.001
            if (d < radius) {
              const force = (1 - d / radius) * 2.6
              vx += (dx / d) * force
              vy += (dy / d) * force
            }
            vx = (vx + (hx - x) * pull) * 0.84
            vy = (vy + (hy - y) * pull) * 0.84
            x += vx
            y += vy
          }
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) {
            moving = true
          } else {
            x = hx
            y = hy
            vx = 0
            vy = 0
          }
          dots[j] = x
          dots[j + 1] = y
          dots[j + 2] = vx
          dots[j + 3] = vy
        }
        const heat = Math.min(1, Math.hypot(dots[j] - hx, dots[j + 1] - hy) / 28)
        const at = (j / FIELDS) * INKED
        inked[at] = dots[j]
        inked[at + 1] = dots[j + 1]
        inked[at + 2] = dots[j + 6] * (arriving ? 1 - heat * 0.45 : 1)
        inked[at + 3] = heat
      }
      brush?.(inked, stageWidth, stageHeight, dpr, tone)
      if (arriving && elapsed > 3200) arriving = false
      return moving || age < 900
    }

    const loop = (now: number) => {
      frame = 0
      if (visible && draw(now)) frame = requestAnimationFrame(loop)
      else last = 0
    }
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop)
    }
    const point = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const near = (p: { x: number; y: number }) =>
      p.x > left - 90 && p.x < left + width + 90 && p.y > top - 90 && p.y < top + height + 90
    const onMove = (event: PointerEvent) => {
      const p = point(event)
      if (!near(p)) {
        if (px !== AWAY) onLeave()
        return
      }
      px = p.x
      py = p.y
      wake()
    }
    const onLeave = () => {
      px = AWAY
      py = AWAY
      wake()
    }
    const onDown = (event: PointerEvent) => {
      const p = point(event)
      if (!near(p)) return
      ring = { ...p, t: performance.now() }
      wake()
    }

    if (!reduced) {
      stage.addEventListener('pointermove', onMove)
      stage.addEventListener('pointerleave', onLeave)
      stage.addEventListener('pointercancel', onLeave)
      stage.addEventListener('pointerdown', onDown)
    }
    const resize = new ResizeObserver(() => {
      if (!ready) return
      const same = root.clientWidth === width && root.clientHeight === height
      if (same && stage.clientWidth === stageWidth && stage.clientHeight === stageHeight) return
      layout()
      wake()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      // O rodapé é o mesmo em todas as páginas: a cor é lida de novo cada vez que o nome entra na tela.
      if (visible) tone = readInk(root)
      if (ready && visible && !dots.length) layout()
      wake()
    }, { rootMargin: '200px' })
    observer.observe(root)
    resize.observe(root)
    if (stage !== root) resize.observe(stage)
    document.fonts.ready.then(() => {
      if (!alive) return
      ready = true
      layout()
      wake()
    })

    // O navegador pode tomar a memória de vídeo de uma aba esquecida: na volta, monta de novo.
    const onLost = (event: Event) => {
      event.preventDefault()
      brush = null
    }
    const onRestored = () => {
      brush = createBrush(canvas)
      wake()
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      resize.disconnect()
      observer.disconnect()
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('pointercancel', onLeave)
      stage.removeEventListener('pointerdown', onDown)
    }
  }, [word, opening])

  return (
    <div ref={rootRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
