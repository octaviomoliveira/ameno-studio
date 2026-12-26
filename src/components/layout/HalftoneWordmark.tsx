'use client'

import { useEffect, useRef } from 'react'

/* Nome em pontos de retícula, adaptado do Halftone Wordmark Footer (ProfitizeBuild). */
const INK = [232, 232, 224]
const WARM = [230, 59, 46]
const FIELDS = 7
const AWAY = -1e5

export default function HalftoneWordmark({ word = 'ameno' }: { word?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let px = AWAY
    let py = AWAY
    let frame = 0
    let visible = false
    let alive = true
    let ring = { x: 0, y: 0, t: -1 }
    let dots = new Float32Array(0) // x, y, vx, vy, casa x, casa y, raio

    const layout = () => {
      width = Math.max(1, root.clientWidth)
      height = Math.max(1, root.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)

      const mask = document.createElement('canvas')
      mask.width = width
      mask.height = height
      const m = mask.getContext('2d', { willReadFrequently: true })
      if (!m) return
      const family = getComputedStyle(root).fontFamily
      m.font = `700 100px ${family}`
      const size = ((width * 1.01) / m.measureText(word).width) * 100
      m.font = `700 ${size}px ${family}`
      const box = m.measureText(word)
      m.fillText(word, (width - box.width) / 2, height + box.actualBoundingBoxAscent * 0.16)
      const pixels = m.getImageData(0, 0, width, height).data

      const gap = width < 720 ? 4 : 7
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
          const hx = (gx + 0.5) * gap
          const hy = (gy + 0.5) * gap
          next.push(hx, hy, 0, 0, hx, hy, Math.sqrt(coverage) * gap * 0.46)
        }
      }
      dots = new Float32Array(next)
    }

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const radius = Math.min(90, width * 0.16)
      const age = ring.t < 0 ? 1e9 : now - ring.t
      let moving = false

      for (let j = 0; j < dots.length; j += FIELDS) {
        const hx = dots[j + 4]
        const hy = dots[j + 5]
        if (!reduced) {
          let x = dots[j]
          let y = dots[j + 1]
          let vx = dots[j + 2]
          let vy = dots[j + 3]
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
          vx = (vx + (hx - x) * 0.05) * 0.84
          vy = (vy + (hy - y) * 0.05) * 0.84
          x += vx
          y += vy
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
        ctx.fillStyle = `rgb(${INK.map((c, i) => Math.round(c + (WARM[i] - c) * heat)).join(',')})`
        ctx.beginPath()
        ctx.arc(dots[j], dots[j + 1], dots[j + 6], 0, Math.PI * 2)
        ctx.fill()
      }
      return moving || age < 900
    }

    const loop = (now: number) => {
      frame = 0
      if (visible && draw(now)) frame = requestAnimationFrame(loop)
    }
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop)
    }
    const point = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const onMove = (event: PointerEvent) => {
      const p = point(event)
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
      ring = { ...point(event), t: performance.now() }
      wake()
    }

    if (!reduced) {
      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerleave', onLeave)
      root.addEventListener('pointercancel', onLeave)
      root.addEventListener('pointerdown', onDown)
    }
    const resize = new ResizeObserver(() => {
      if (root.clientWidth === width && root.clientHeight === height) return
      layout()
      wake()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !dots.length) layout()
      wake()
    }, { rootMargin: '200px' })
    observer.observe(root)
    resize.observe(root)
    document.fonts.ready.then(() => {
      if (!alive) return
      layout()
      wake()
    })

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointercancel', onLeave)
      root.removeEventListener('pointerdown', onDown)
    }
  }, [word])

  return (
    <div ref={rootRef} className="site-footer-wordmark" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
