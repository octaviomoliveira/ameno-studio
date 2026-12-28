import { useEffect, type RefObject } from 'react'

/* Chama `update` no máximo uma vez por quadro enquanto a página rola. */
export function useScrollFrame<T extends HTMLElement>(ref: RefObject<T | null>, update: (element: T) => void) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    let frame = 0
    const run = () => {
      frame = 0
      update(element)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(run)
    }

    run()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [ref, update])
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
