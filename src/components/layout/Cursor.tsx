'use client'
import { useEffect, useRef } from 'react'

/** O que se clica: em cima disto a mira ganha um anel. */
const CLICKABLE = 'a, button, label, input, select, textarea, summary, [role="button"]'

/* Mira de desenho técnico no lugar da seta. Ela inverte a cor do que está embaixo, então aparece
   tanto no papel quanto no preto. Só existe com mouse; no celular e com movimento reduzido não aparece. */
export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const coordsRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const cursor = cursorRef.current
    if (!cursor || window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return

    let rafId: number | null = null
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let isVisible = false

    const render = () => {
      const dx = targetX - currentX
      const dy = targetY - currentY
      currentX += dx * 0.4
      currentY += dy * 0.4

      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`

      if (coordsRef.current) {
        coordsRef.current.textContent = `${String(Math.round(targetX)).padStart(4, '0')} · ${String(Math.round(targetY)).padStart(4, '0')}`
      }

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        rafId = requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!isVisible) {
        isVisible = true
        currentX = targetX
        currentY = targetY
        cursor.classList.add('is-visible')
      }
      if (!rafId) {
        rafId = requestAnimationFrame(render)
      }
    }
    const onOver = (e: MouseEvent) => {
      cursor.dataset.over = String(e.target instanceof Element && e.target.closest(CLICKABLE) !== null)
    }
    // Fora da janela a mira some, para não ficar parada na borda.
    const onLeave = () => {
      isVisible = false
      cursor.classList.remove('is-visible')
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseover', onOver, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div ref={cursorRef} aria-hidden="true" className="cursor">
      <i className="cursor-mark" />
      <i className="cursor-ring" />
      <span ref={coordsRef} className="cursor-coords">0000 · 0000</span>
    </div>
  )
}
